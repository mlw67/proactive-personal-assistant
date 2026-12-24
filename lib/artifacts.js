/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// Read-only previews and safe text edits for files the assistant recorded as
// task artifacts. XLSX previews use a small built-in ZIP/XML reader so viewing
// a generated workbook never requires a browser library, a network call, or an
// office suite. Binary artifacts are never rewritten by the browser.

import { readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'

export const ARTIFACT_TEXT_PREVIEW_LIMIT = 400_000
export const ARTIFACT_TEXT_EDIT_LIMIT = 1_000_000
export const ARTIFACT_IMAGE_LIMIT = 8_000_000
export const ARTIFACT_PDF_LIMIT = 20_000_000
export const ARTIFACT_XLSX_LIMIT = 20_000_000
export const XLSX_MAX_ROWS = 200
export const XLSX_MAX_COLS = 30

const TEXT_EXTENSIONS = new Set([
  '.md', '.markdown', '.txt', '.text', '.json', '.csv', '.tsv', '.log',
  '.yaml', '.yml', '.xml', '.html', '.htm', '.css', '.js', '.mjs', '.cjs',
  '.ts', '.tsx', '.jsx', '.py', '.ps1', '.sh', '.sql', '.toml', '.ini',
  '.svg', '.tex', '.rst',
])
const IMAGE_MIME = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.bmp': 'image/bmp',
  '.avif': 'image/avif',
}

export function artifactName(filePath) {
  return String(filePath || '').split(/[\\/]/).filter(Boolean).pop() || 'artifact'
}

export function artifactKind(filePath) {
  const ext = path.extname(String(filePath || '')).toLowerCase()
  if (ext === '.md' || ext === '.markdown') return 'markdown'
  if (ext === '.xlsx' || ext === '.xlsm') return 'xlsx'
  if (ext === '.pdf') return 'pdf'
  if (IMAGE_MIME[ext]) return 'image'
  if (TEXT_EXTENSIONS.has(ext)) return 'text'
  return 'other'
}

export function resolveArtifactPath(rawPath, workspaceDir) {
  let value = String(rawPath ?? '').trim()
  if (!value) return null
  if (value === '~') value = os.homedir()
  else if (value.startsWith('~/') || value.startsWith('~\\')) value = path.join(os.homedir(), value.slice(2))
  return path.resolve(workspaceDir || process.cwd(), value)
}

function finiteNumber(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

/** Read-only preview metadata/content. Paths must come from a recorded run. */
export async function previewArtifact(filePath) {
  let st
  try {
    st = await stat(filePath)
  } catch {
    return { ok: false, code: 'ARTIFACT_MISSING', message: '产物文件不存在或已经被移动' }
  }
  if (!st.isFile()) return { ok: false, code: 'ARTIFACT_NOT_FILE', message: '这个产物路径不是文件' }
  const kind = artifactKind(filePath)
  const base = { ok: true, kind, size: st.size, mtimeMs: st.mtimeMs, editable: false }
  if (kind === 'image') {
    if (st.size > ARTIFACT_IMAGE_LIMIT) return { ...base, preview: 'too-large' }
    try {
      const buf = await readFile(filePath)
      return { ...base, preview: 'image', dataUrl: `data:${IMAGE_MIME[path.extname(filePath).toLowerCase()]};base64,${buf.toString('base64')}` }
    } catch {
      return { ok: false, code: 'ARTIFACT_UNREADABLE', message: '读取产物失败' }
    }
  }
  if (kind === 'pdf') {
    if (st.size > ARTIFACT_PDF_LIMIT) return { ...base, preview: 'too-large' }
    try {
      const buf = await readFile(filePath)
      return { ...base, preview: 'pdf', dataUrl: `data:application/pdf;base64,${buf.toString('base64')}` }
    } catch {
      return { ok: false, code: 'ARTIFACT_UNREADABLE', message: '读取产物失败' }
    }
  }
  if (kind === 'xlsx') {
    if (st.size > ARTIFACT_XLSX_LIMIT) return { ...base, preview: 'too-large' }
    try {
      const buf = await readFile(filePath)
      const sheets = parseXlsx(buf)
      return { ...base, preview: 'xlsx', sheets }
    } catch (error) {
      return { ...base, preview: 'error', previewError: String(error && error.message ? error.message : error).slice(0, 240) }
    }
  }
  if (kind === 'other') return { ...base, preview: 'other' }
  try {
    const buf = await readFile(filePath)
    if (buf.includes(0)) return { ...base, kind: 'other', preview: 'other' }
    const truncated = buf.length > ARTIFACT_TEXT_PREVIEW_LIMIT
    let text = (truncated ? buf.subarray(0, ARTIFACT_TEXT_PREVIEW_LIMIT) : buf).toString('utf8')
    if (text.charCodeAt(0) === 0xfeff) text = text.slice(1)
    return {
      ...base, preview: 'text', text, truncated,
      editable: !truncated && buf.length <= ARTIFACT_TEXT_EDIT_LIMIT,
    }
  } catch {
    return { ok: false, code: 'ARTIFACT_UNREADABLE', message: '读取产物失败' }
  }
}

/**
 * Save UTF-8 text back to a recorded text artifact. The optimistic mtime/size
 * guard refuses to overwrite a file that changed after the preview was loaded.
 */
export async function saveArtifactText(filePath, content, expected = {}) {
  if (typeof content !== 'string') return { ok: false, code: 'INVALID_CONTENT', message: '修改内容必须是文本' }
  const kind = artifactKind(filePath)
  if (!['markdown', 'text'].includes(kind)) {
    return { ok: false, code: 'ARTIFACT_NOT_EDITABLE', message: '这个文件类型不能在面板里直接编辑，请让助理修改' }
  }
  let current
  try { current = await stat(filePath) } catch {
    return { ok: false, code: 'ARTIFACT_MISSING', message: '产物文件不存在或已经被移动' }
  }
  if (!current.isFile()) return { ok: false, code: 'ARTIFACT_NOT_FILE', message: '这个产物路径不是文件' }
  const expMtime = finiteNumber(expected.expectedMtimeMs)
  const expSize = finiteNumber(expected.expectedSize)
  if ((expMtime !== null && Math.abs(current.mtimeMs - expMtime) > 2) || (expSize !== null && current.size !== expSize)) {
    return { ok: false, code: 'ARTIFACT_CONFLICT', message: '文件已在别处被修改，请重新打开预览后再保存' }
  }
  const buf = Buffer.from(content, 'utf8')
  if (buf.length > ARTIFACT_TEXT_EDIT_LIMIT) return { ok: false, code: 'CONTENT_TOO_LARGE', message: '文件太大，面板内只适合编辑 1 MB 以内的文本' }
  const temp = `${filePath}.pa-edit-${process.pid}-${Date.now()}.tmp`
  try {
    await writeFile(temp, buf)
    try { await rename(temp, filePath) } catch {
      // Windows may refuse a rename while a reader has the file open.
      await writeFile(filePath, buf)
      try { await unlink(temp) } catch {}
    }
  } catch (error) {
    try { await unlink(temp) } catch {}
    return { ok: false, code: 'ARTIFACT_SAVE_FAILED', message: String(error && error.message ? error.message : error).slice(0, 300) }
  }
  const next = await stat(filePath)
  return { ok: true, size: next.size, mtimeMs: next.mtimeMs }
}

// ---------- Minimal XLSX reader ----------

function decodeXml(value) {
  return String(value ?? '').replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (all, entity) => {
    const key = String(entity).toLowerCase()
    if (key === 'amp') return '&'
    if (key === 'lt') return '<'
    if (key === 'gt') return '>'
    if (key === 'quot') return '"'
    if (key === 'apos') return "'"
    const code = key.startsWith('#x') ? Number.parseInt(key.slice(2), 16) : Number.parseInt(key.slice(1), 10)
    try { return Number.isFinite(code) ? String.fromCodePoint(code) : all } catch { return all }
  })
}

function attr(tag, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = String(tag || '').match(new RegExp(`(?:^|\\s)${escaped}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`))
  return match ? decodeXml(match[1] ?? match[2] ?? '') : ''
}

function zipEntries(buf) {
  let end = -1
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 65535); i -= 1) {
    if (buf.readUInt32LE(i) === 0x06054b50) { end = i; break }
  }
  if (end < 0) throw new Error('不是有效的 XLSX/ZIP 文件')
  const count = buf.readUInt16LE(end + 10)
  let offset = buf.readUInt32LE(end + 16)
  const entries = new Map()
  for (let i = 0; i < count; i += 1) {
    if (offset + 46 > buf.length || buf.readUInt32LE(offset) !== 0x02014b50) throw new Error('XLSX 目录损坏')
    const method = buf.readUInt16LE(offset + 10)
    const compressedSize = buf.readUInt32LE(offset + 20)
    const uncompressedSize = buf.readUInt32LE(offset + 24)
    const nameLength = buf.readUInt16LE(offset + 28)
    const extraLength = buf.readUInt16LE(offset + 30)
    const commentLength = buf.readUInt16LE(offset + 32)
    const localOffset = buf.readUInt32LE(offset + 42)
    const name = buf.toString('utf8', offset + 46, offset + 46 + nameLength)
    entries.set(name, { method, compressedSize, uncompressedSize, localOffset })
    offset += 46 + nameLength + extraLength + commentLength
  }
  return entries
}

function zipRead(buf, entries, name) {
  const entry = entries.get(name)
  if (!entry) return null
  if (entry.uncompressedSize > 32_000_000) throw new Error('XLSX 内部文件过大')
  const offset = entry.localOffset
  if (offset + 30 > buf.length || buf.readUInt32LE(offset) !== 0x04034b50) throw new Error('XLSX 条目损坏')
  const nameLength = buf.readUInt16LE(offset + 26)
  const extraLength = buf.readUInt16LE(offset + 28)
  const start = offset + 30 + nameLength + extraLength
  const data = buf.subarray(start, start + entry.compressedSize)
  if (entry.method === 0) return Buffer.from(data)
  if (entry.method === 8) return zlib.inflateRawSync(data, { maxOutputLength: 32_000_000 })
  throw new Error('XLSX 使用了不支持的压缩方式')
}

function readXmlEntry(buf, entries, name) {
  const value = zipRead(buf, entries, name)
  return value ? value.toString('utf8') : null
}

function richText(xml) {
  const clean = String(xml || '').replace(/<rPh\b[^>]*>[\s\S]*?<\/rPh>/g, '')
  let text = ''
  for (const match of clean.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)) text += decodeXml(match[1])
  return text
}

function sharedStrings(xml) {
  const out = []
  if (!xml) return out
  for (const match of xml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)) out.push(richText(match[1]))
  return out
}

function dateStyles(xml) {
  if (!xml) return []
  const custom = new Map()
  for (const match of xml.matchAll(/<numFmt\b[^>]*\/?>/g)) {
    const id = Number(attr(match[0], 'numFmtId'))
    if (Number.isFinite(id)) custom.set(id, attr(match[0], 'formatCode'))
  }
  const block = xml.match(/<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/)
  if (!block) return []
  const out = []
  for (const match of block[1].matchAll(/<xf\b[^>]*\/?>/g)) {
    const id = Number(attr(match[0], 'numFmtId') || 0)
    let isDate = (id >= 14 && id <= 22) || (id >= 27 && id <= 36) || (id >= 45 && id <= 47) || (id >= 50 && id <= 58)
    if (!isDate && custom.has(id)) {
      const code = String(custom.get(id) || '').replace(/"[^"]*"/g, '')
      isDate = /[ymdhs]/i.test(code)
    }
    out.push(isDate)
  }
  return out
}

function formatExcelDate(serial) {
  if (!Number.isFinite(serial)) return ''
  const date = new Date(Date.UTC(1899, 11, 30) + Math.round(serial * 86400000))
  if (!Number.isFinite(date.getTime())) return String(serial)
  const text = date.toISOString().slice(0, 10)
  if (serial >= 1) return text
  return date.toISOString().slice(11, 16)
}

function columnNumber(letters) {
  let n = 0
  for (let i = 0; i < letters.length; i += 1) n = n * 26 + letters.charCodeAt(i) - 64
  return n
}

function sheetRows(xml, shared, dateStyleList) {
  const rows = []
  let totalRows = 0
  let totalCols = 0
  for (const rowMatch of xml.matchAll(/<row\b[^>]*\/>|<row\b[^>]*>[\s\S]*?<\/row>/g)) {
    const token = rowMatch[0]
    const openEnd = token.indexOf('>')
    const openTag = token.slice(0, openEnd + 1)
    if (token.endsWith('/>')) continue
    const rowAttr = openTag.slice(4, -1)
    const rowNumber = Number(attr(rowAttr, 'r')) - 1
    const ri = Number.isFinite(rowNumber) && rowNumber >= 0 ? rowNumber : rows.length
    totalRows = Math.max(totalRows, ri + 1)
    if (ri >= XLSX_MAX_ROWS) continue
    const row = rows[ri] || (rows[ri] = [])
    let nextCol = 0
    const rowXml = token.slice(openEnd + 1, token.lastIndexOf('</row>'))
    for (const cellMatch of rowXml.matchAll(/<c\b[^>]*\/>|<c\b[^>]*>[\s\S]*?<\/c>/g)) {
      const cellToken = cellMatch[0]
      const cellOpenEnd = cellToken.indexOf('>')
      const cellOpen = cellToken.slice(0, cellOpenEnd + 1)
      const cellAttr = cellOpen.slice(2, cellOpen.endsWith('/>') ? -2 : -1)
      const ref = attr(cellAttr, 'r')
      let col = nextCol
      if (ref) {
        const letters = ref.match(/^([A-Z]+)/i)
        if (letters) col = columnNumber(letters[1].toUpperCase()) - 1
      }
      nextCol = col + 1
      totalCols = Math.max(totalCols, col + 1)
      if (col < 0 || col >= XLSX_MAX_COLS) continue
      const type = attr(cellAttr, 't')
      const style = Number(attr(cellAttr, 's') || -1)
      const body = cellToken.endsWith('/>') ? '' : cellToken.slice(cellOpenEnd + 1, cellToken.lastIndexOf('</c>'))
      let value = ''
      if (type === 'inlineStr') {
        const inline = body.match(/<is\b[^>]*>([\s\S]*?)<\/is>/)
        value = inline ? richText(inline[1]) : richText(body)
      } else {
        const valueMatch = body.match(/<v\b[^>]*>([\s\S]*?)<\/v>/)
        if (valueMatch) {
          const raw = decodeXml(valueMatch[1])
          if (type === 's') value = shared[Number(raw)] ?? ''
          else if (type === 'b') value = raw === '1' ? 'TRUE' : 'FALSE'
          else if (type === 'str' || type === 'e') value = raw
          else if (type === 'n' || type === '') value = raw !== '' && Number.isFinite(Number(raw)) && dateStyleList[style] ? formatExcelDate(Number(raw)) : raw
          else value = raw
        }
      }
      row[col] = value
    }
  }
  const out = []
  for (const row of rows) {
    if (!row) { out.push([]); continue }
    const clean = Array.from(row, (value) => value == null ? '' : String(value))
    while (clean.length && clean[clean.length - 1] === '') clean.pop()
    out.push(clean)
  }
  while (out.length && out[out.length - 1].length === 0) out.pop()
  return { rows: out, totalRows, totalCols, truncated: totalRows > XLSX_MAX_ROWS || totalCols > XLSX_MAX_COLS }
}

/** Pure in-memory XLSX reader: sheet names + strings/first 200×30 rows. */
export function parseXlsx(buffer) {
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer)
  const entries = zipEntries(buf)
  const workbook = readXmlEntry(buf, entries, 'xl/workbook.xml')
  if (!workbook) throw new Error('找不到 XLSX 工作簿')
  const relationships = readXmlEntry(buf, entries, 'xl/_rels/workbook.xml.rels') || ''
  const targets = new Map()
  for (const match of relationships.matchAll(/<Relationship\b[^>]*\/?>/g)) {
    const id = attr(match[0], 'Id')
    const target = attr(match[0], 'Target')
    if (id && target) targets.set(id, target)
  }
  const shared = sharedStrings(readXmlEntry(buf, entries, 'xl/sharedStrings.xml'))
  const dates = dateStyles(readXmlEntry(buf, entries, 'xl/styles.xml'))
  const sheets = []
  for (const match of workbook.matchAll(/<sheet\b[^>]*\/?>/g)) {
    const tag = match[0]
    const name = attr(tag, 'name') || `Sheet${sheets.length + 1}`
    const relationId = attr(tag, 'r:id')
    let target = targets.get(relationId) || ''
    if (!target) continue
    target = target.replace(/\\/g, '/').replace(/^\/+/, '')
    const entryName = target.startsWith('xl/') ? target : path.posix.normalize(path.posix.join('xl', target))
    const xml = readXmlEntry(buf, entries, entryName)
    if (!xml) continue
    sheets.push({ name, ...sheetRows(xml, shared, dates) })
    if (sheets.length >= 8) break
  }
  if (!sheets.length) throw new Error('XLSX 中没有可预览的工作表')
  return sheets
}
