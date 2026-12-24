/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  artifactKind, artifactName, parseXlsx, previewArtifact, resolveArtifactPath, saveArtifactText,
} from '../lib/artifacts.js'

const fixture = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'artifact-sample.xlsx')
const fixturePdf = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'artifact-sample.pdf')

test('XLSX preview reads multiple sheets, dates, booleans and multiline cells', async () => {
  const preview = await previewArtifact(fixture)
  assert.equal(preview.ok, true)
  assert.equal(preview.kind, 'xlsx')
  assert.equal(preview.preview, 'xlsx')
  assert.equal(preview.editable, false)
  assert.deepEqual(preview.sheets.map((sheet) => sheet.name), ['计划与重点', '风险'])
  assert.deepEqual(preview.sheets[0].rows[0], ['名称', '结果', '截止日', '完成', '备注'])
  assert.deepEqual(preview.sheets[0].rows[1], ['试点方案', '清晰可读', '2026-12-30', 'TRUE', '第一行\n第二行'])
  assert.equal(preview.sheets[1].rows[2][0], '数据缺失')
  assert.equal(parseXlsx(await readFile(fixture)).length, 2)
})

test('PDF preview is read-only and returns an embeddable application/pdf data URL', async () => {
  const preview = await previewArtifact(fixturePdf)
  assert.equal(preview.ok, true)
  assert.equal(preview.kind, 'pdf')
  assert.equal(preview.preview, 'pdf')
  assert.equal(preview.editable, false)
  assert.match(preview.dataUrl, /^data:application\/pdf;base64,/)
  const decoded = Buffer.from(preview.dataUrl.split(',')[1], 'base64')
  assert.equal(decoded.subarray(0, 5).toString(), '%PDF-')
})

test('text preview supports inline edits with an optimistic conflict guard', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'pa-artifact-'))
  try {
    const file = path.join(dir, 'report.md')
    await writeFile(file, '# 初稿\n\n- 第一点\n', 'utf8')
    const first = await previewArtifact(file)
    assert.equal(first.kind, 'markdown')
    assert.equal(first.preview, 'text')
    assert.equal(first.editable, true)
    assert.match(first.text, /# 初稿/)
    const conflict = await saveArtifactText(file, 'new', { expectedMtimeMs: first.mtimeMs - 10000, expectedSize: first.size })
    assert.equal(conflict.code, 'ARTIFACT_CONFLICT')
    const saved = await saveArtifactText(file, '# 修订\n\n- 已更新\n', { expectedMtimeMs: first.mtimeMs, expectedSize: first.size })
    assert.equal(saved.ok, true)
    assert.equal(await readFile(file, 'utf8'), '# 修订\n\n- 已更新\n')
    assert.equal(saved.size, Buffer.byteLength('# 修订\n\n- 已更新\n', 'utf8'))
    const again = await previewArtifact(file)
    assert.match(again.text, /已更新/)
    const pdf = path.join(dir, 'report.pdf')
    await writeFile(pdf, '%PDF')
    assert.equal((await saveArtifactText(pdf, 'x')).code, 'ARTIFACT_NOT_EDITABLE')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('artifact type, missing-file and path helpers are deterministic', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'pa-artifact-'))
  try {
    assert.equal(artifactKind('a.MD'), 'markdown')
    assert.equal(artifactKind('a.xlsx'), 'xlsx')
    assert.equal(artifactKind('a.png'), 'image')
    assert.equal(artifactKind('a.pdf'), 'pdf')
    assert.equal(artifactKind('a.docx'), 'other')
    assert.equal(artifactName('C:\\out\\report.md'), 'report.md')
    assert.equal(resolveArtifactPath('out/report.md', dir), path.join(dir, 'out', 'report.md'))
    assert.equal((await previewArtifact(path.join(dir, 'missing.csv'))).code, 'ARTIFACT_MISSING')
    const file = path.join(dir, 'x.txt')
    await writeFile(file, 'a\0b')
    const binaryPreview = await previewArtifact(file)
    assert.equal(binaryPreview.preview, 'other')
    assert.equal(binaryPreview.editable, false)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
