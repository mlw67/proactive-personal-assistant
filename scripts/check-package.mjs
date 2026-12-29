/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (rel) => readFile(path.join(root, rel), 'utf8')
const exists = async (rel) => { try { await stat(path.join(root, rel)); return true } catch { return false } }

const pkg = JSON.parse(await read('package.json'))
const { PLUGIN_VERSION } = await import('../lib/constants.js')
assert.equal(pkg.name, 'dsh-proactive-personal-assistant')
assert.equal(PLUGIN_VERSION, pkg.version, 'Host window metadata and manifest versions must match')
assert.equal(pkg.type, 'module')
assert.equal(pkg.license, 'MPL-2.0')
assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
assert.equal(pkg.dsh.client.platform, 'web')
assert.equal(pkg.exports['.'], './index.js')
assert.equal(pkg.exports['./client'], './client.js')
assert.equal(pkg.exports['./icon'], './icon.svg')
assert.equal(pkg.engines.dsh, '^0.4.0-rc.1')
assert.equal(pkg.peerDependencies['@deepseek-ai/dsh-storage-domain'], '^0.4.0-rc.1')
assert.equal(pkg.peerDependencies['@deepseek-ai/dsh-tools'], '^0.4.0-rc.1')
assert.equal(pkg.peerDependencies['@deepseek-ai/schemastery'], '~3.21.0')
for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'README.en.md', 'LICENSE']) {
  assert.equal(await exists(file), true, `missing ${file}`)
}
const licenseText = await read('LICENSE')
assert.match(licenseText, /^Mozilla Public License Version 2\.0/)
assert.match(licenseText, /Exhibit A - Source Code Form License Notice/)
assert.match(licenseText, /Exhibit B - "Incompatible With Secondary Licenses" Notice/)
for (const sourceFile of ['client.js', 'index.js', 'lib/engine.js', 'lib/plugin.js', 'lib/schema.js', 'lib/tools.js', 'lib/briefs.js', 'lib/mascot-control.js', 'lib/task-draft.js', 'lib/threads.js', 'lib/artifacts.js', 'lib/updater.js', 'lib/workspace-dir.js', 'mascot/mascot.py', 'scripts/build_mascot_assets.py', 'scripts/lituan_pixel.py']) {
  const sourceText = await read(sourceFile)
  assert.ok(sourceText.includes('Mozilla Public'), `${sourceFile} must carry the MPL source-form notice`)
  assert.ok(sourceText.includes('https://mozilla.org/MPL/2.0/'), `${sourceFile} must include the MPL notice URL`)
}
const pluginSource = await read('lib/plugin.js')
assert.match(pluginSource, /firstWorkspaceDirectory\(ctx\.workspaceRegistry\)/, 'plugin must resolve workspace directories through DSH 0.4 environments')
assert.doesNotMatch(pluginSource, /workspace\.path/, 'DSH 0.4 removed Workspace.path')
assert.match(await read('README.md'), /MPL-2\.0/)
assert.match(await read('README.en.md'), /MPL-2\.0/)
for (const folder of ['lib', 'locale', 'docs', 'mascot', 'tests']) {
  assert.equal(await exists(folder), true, `missing ${folder}/`)
}
for (const file of ['lib/plugin.js', 'lib/engine.js', 'lib/tools.js', 'lib/schema.js', 'docs/DETAIL.md', 'docs/DETAIL.en.md', 'docs/preview.svg', 'mascot/mascot.py', 'mascot/start.cmd']) {
  assert.ok(pkg.files.some((entry) => file === entry || file.startsWith(entry + '/') || entry === 'lib' && file.startsWith('lib/')), `package files must cover ${file}`)
}

const patch = await read('cordis.patch.yml')
assert.match(patch, /id:\s*personal-agent/)
assert.match(patch, new RegExp(`name:\\s*['"]?${pkg.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"]?`))
assert.doesNotMatch(patch, /[A-Z]:[\\/]|研究|飞书|时序|乌萨奇/i, 'the shipped patch must not contain machine paths or concrete task content')

const client = await read('client.js')
assert.match(client, new RegExp(`id:\\s*'${pkg.name}'`))
assert.match(client, new RegExp(`const VERSION = '${pkg.version.replace(/\./g, '\\.')}'`))
assert.match(await read('lib/schema.js'), /mascotTheme: z\.enum\(MASCOT_THEMES\)\.optional\(\),/, 'new settings must remain optional for older ledgers')
assert.match(client, /sidebar\.panellist/)
assert.match(client, /personal-agent\/state/)
assert.match(client, /personal-agent\/actions/)
assert.doesNotMatch(client, /__COMPONENTS__/)
assert.match(client, /plugins\.detail\.actions/)
assert.match(client, /action:\s*'plugin_update_check'/)
assert.match(client, /action:\s*'plugin_update_apply'/)
const guideTools = await read('lib/tools.js')
const guides = guideTools.match(/name:\s*'pa_[^']+'/g) || []
assert.equal(guides.length, 7, 'exactly seven model tools belong to the scoped assistant session')
assert.doesNotMatch(client, /dangerouslySetInnerHTML[^}]+notice|innerHTML\s*=/)

for (const [locale, title] of [['zh', '主动式Personal agent 助理'], ['en', 'Proactive personal agent assistant']]) {
  const meta = JSON.parse(await read(`locale/${locale}.json`)).meta
  assert.equal(meta.title, title)
  assert.ok(meta.description.length > 100 && !meta.description.includes('template'), `description for ${locale} must explain the real capability`)
  assert.equal(meta.detail, locale === 'zh' ? 'docs/DETAIL.md' : 'docs/DETAIL.en.md')
  const detail = await read(meta.detail)
  const lines = detail.trim().split(/\r?\n/).filter(Boolean)
  assert.equal(lines.length, 1, 'detail document is exactly one image line')
  assert.match(lines[0], /^!\[[^\]]+\]\(preview\.svg\)$/, 'detail doc must point to the packaged feature image')
}

const icon = await read('icon.svg')
assert.ok(Buffer.byteLength(icon) <= 256 * 1024)
assert.match(icon, /<svg[^>]*width="36"[^>]*height="36"[^>]*viewBox="0 0 36 36"/)
assert.doesNotMatch(icon, /<script|<style|<image|<foreignObject|\son\w+\s*=|<text\b/)
const preview = await read('docs/preview.svg')
assert.ok(Buffer.byteLength(preview) <= 1024 * 1024)
assert.match(preview, /width="640" height="300" viewBox="0 0 640 300"/)
assert.doesNotMatch(preview, /<script|<style|<image|<foreignObject|\son\w+\s*=|<text\b|href="https?:/)

const states = ['idle', 'thinking', 'alert', 'happy']
const themes = ['sprout', 'datawhale', 'lituan']
for (const theme of themes) {
  for (const state of states) {
    const files = (await readdir(path.join(root, 'mascot', 'assets', theme, state))).filter((name) => /^frame-\d\d\.png$/.test(name))
    assert.equal(files.length, 8, `${theme}/${state} must ship 8 animation frames`)
    assert.equal(await exists(`mascot/assets/${theme}/${state}/frame-00.png`), true)
  }
  assert.equal(await exists(`mascot/assets/${theme}/icon.png`), true)
}
const mascot = await read('mascot/mascot.py')
assert.doesNotMatch(mascot, /^\s*(from|import)\s+PIL\b/m, 'the installed mascot must not require Pillow')
assert.match(mascot, /personal-agent\/mascot@1/)
assert.match(mascot, /datawhale/)
assert.match(mascot, /lituan/)
assert.equal(await exists('docs/mascot-preview-datawhale.png'), true)
assert.equal(await exists('docs/mascot-preview-lituan.png'), true)
const lituanIcon = await readFile(path.join(root, 'mascot/assets/lituan/icon.png'))
assert.ok(client.includes(`const LITUAN_ICON_DATA = 'data:image/png;base64,${lituanIcon.toString('base64')}'`), 'settings pixel-art icon must match mascot/assets/lituan/icon.png')
const lituanBuilder = await read('scripts/lituan_pixel.py')
assert.ok(lituanBuilder.includes('Image.Resampling.NEAREST'), 'Lituan frames must stay crisp nearest-neighbour pixel art')
assert.match(await read('scripts/build_mascot_assets.py'), /from lituan_pixel import draw_lituan/, 'Lituan must be generated by the pixel-art module')
assert.doesNotMatch(await read('scripts/build_mascot_assets.py'), /def draw_lituan\(/, 'the old smooth-vector Lituan must not return')

// The shipped runtime and user-facing docs must not carry any domain seed.
const shippedText = []
for (const rel of ['lib/constants.js', 'lib/time.js', 'lib/schema.js', 'lib/engine.js', 'lib/tools.js', 'lib/plugin.js', 'client.js', 'cordis.patch.yml', 'README.md', 'README.en.md', 'docs/ARCHITECTURE.md', 'docs/AUTONOMY-PROTOCOL.md', 'docs/DEVELOPMENT.md', 'docs/VERIFICATION.md', 'mascot/README.md']) {
  if (await exists(rel)) shippedText.push([rel, await read(rel)])
}
const forbidden = ['研究总控', '时序预测', '项目看板', 'IDEA 仓库', '飞书', 'Feishu', '乌萨奇', 'Usagi']
for (const [rel, text] of shippedText) {
  for (const term of forbidden) assert.equal(text.includes(term), false, `${rel} must stay free of the original concrete task material: ${term}`)
}
for (const file of ['README.md', 'README.en.md']) {
  const text = await read(file)
  assert.ok(text.length > 1500, `${file} must be a complete guide`)
  for (const required of ['Personal Agent', 'mascot', 'Plugins']) assert.ok(text.includes(required), `${file} must mention ${required}`)
}

let total = 0
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '__pycache__') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) await walk(full)
    else total += (await stat(full)).size
  }
}
await walk(root)
console.log(`package check passed: ${pkg.name}@${pkg.version}, ${(total / 1024).toFixed(1)} KiB source+assets, ${guides.length} scoped tools, ${themes.length} themes / ${states.length * 8 * themes.length} mascot frames`)
