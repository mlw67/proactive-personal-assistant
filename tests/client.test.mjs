/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('browser entry registers as the package id and contributes sidebar and main slots', async () => {
  const loaded = []
  globalThis.window = { __ModuleLoader__: { load(entry) { loaded.push(entry) } } }
  const fakeReact = Object.fromEntries(
    ['useState', 'useEffect', 'useMemo', 'useRef', 'useCallback', 'createElement', 'Fragment']
      .map((key) => [key, function () {}]),
  )
  try {
    await import('../client.js')
    assert.equal(loaded.length, 1)
    assert.equal(loaded[0].id, 'dsh-proactive-personal-assistant')
    const module = loaded[0].factory(function (request) {
      assert.equal(request, 'react')
      return fakeReact
    })
    assert.deepEqual(module.inject, ['slots', 'locale'])

    const localeRegistrations = []
    const slotInjections = []
    const registered = []
    const ctx = {
      effect(fn) { fn(); return function () {} },
      locale: {
        register(ns, dictionaries) { localeRegistrations.push({ ns, dictionaries }) },
        bind() { return function (key) { return key } },
      },
      slots: {
        inject(name, factory) { slotInjections.push({ name, factory }) },
        register(options, component) {
          const result = { options, component }
          registered.push(result)
          return result
        },
      },
    }
    module.apply(ctx)
    assert.equal(localeRegistrations.length, 1)
    assert.equal(localeRegistrations[0].ns, 'personalAgent')
    const dictionaries = localeRegistrations[0].dictionaries
    assert.deepEqual(Object.keys(dictionaries).sort(), ['en', 'zh'])
    assert.equal(dictionaries.zh['brand.title'], '主动式Personal agent 助理')
    assert.equal(dictionaries.en['brand.title'], 'Proactive personal agent assistant')
    assert.deepEqual(slotInjections.map((row) => row.name), ['sidebar.panellist', 'main', 'plugins.detail.actions'])

    // A slot factory itself must only register on the collapsing declaration.
    const sidebarSlot = slotInjections[0].factory()
    assert.ok(sidebarSlot)
    assert.equal(sidebarSlot.options.id, 'personal-agent')
    assert.equal(sidebarSlot.options.label(), 'panel.label')
    assert.equal(slotInjections[1].factory().options.key, 'personal-agent')
    const updateSlot = slotInjections[2].factory()
    assert.equal(updateSlot.options.name, 'plugins.detail.actions')
    assert.equal(updateSlot.options.id, 'personal-agent-update')
    assert.equal(typeof updateSlot.component, 'function')
    assert.equal(registered.length, 3)

    // Every static copy key referenced by the UI must exist in both languages.
    const source = await readFile(new URL('../client.js', import.meta.url), 'utf8')
    const requiredKeys = new Set()
    const pattern = /(?:tx|translated|fmt)\(t,\s*'([A-Za-z0-9_.]+)'/g
    let match
    while ((match = pattern.exec(source))) requiredKeys.add(match[1])
    // These literals are prefixes completed at runtime; the concrete keys are
    // enumerated explicitly below (and all other dynamic families too).
    for (const key of [...requiredKeys]) if (key.endsWith('.') || key === 'overview.step') requiredKeys.delete(key)
    for (const p of ['p0', 'p1', 'p2', 'p3']) requiredKeys.add('priority.' + p)
    for (const s of ['inbox', 'next', 'doing', 'review', 'done', 'paused']) requiredKeys.add('status.' + s)
    for (const s of ['off', 'queued', 'running', 'waiting', 'review', 'paused']) requiredKeys.add('autonomy.' + s)
    for (const s of ['reminder', 'tip', 'overdue', 'due_soon', 'review', 'next_missing', 'stale', 'digest', 'system']) requiredKeys.add('noticeKind.' + s)
    for (const s of ['assistant', 'user', 'rule']) requiredKeys.add('source.' + s)
    for (const s of ['queued', 'waiting', 'review', 'paused']) requiredKeys.add('event.outcome.' + s)
    for (const s of ['overdue', 'due_today', 'p0', 'p1', 'doing', 'no_next_action']) requiredKeys.add('brief.why.' + s)
    for (const s of ['task', 'notice']) requiredKeys.add('context.' + s)
    for (const s of ['important_urgent', 'important_not_urgent', 'urgent_not_important', 'not_important_not_urgent']) {
      requiredKeys.add('brief.quadrant.' + s)
      requiredKeys.add('brief.quadrant.hint.' + s)
    }
    for (const s of ['task_created', 'task_updated', 'task_deleted', 'autonomy_enabled', 'autonomy_resumed', 'autonomy_stopped', 'round_started', 'round_completed', 'round_expired', 'round_wake_failed', 'autonomy_budget_exhausted', 'decision_requested', 'decision_resolved', 'notice_created', 'notice_read', 'notice_snoozed', 'notice_due', 'notices_read_all', 'mode_changed', 'settings_updated', 'artifact_saved']) requiredKeys.add('event.' + s)
    const missing = { zh: [], en: [] }
    for (const key of requiredKeys) {
      for (const locale of ['zh', 'en']) if (typeof dictionaries[locale][key] !== 'string') missing[locale].push(key)
    }
    assert.deepEqual(missing, { zh: [], en: [] })
  } finally {
    delete globalThis.window
  }
})

test('client keeps the two JSON locale dictionaries as fallback assets too', async () => {
  const zh = JSON.parse(await readFile(new URL('../locale/zh.json', import.meta.url), 'utf8'))
  const en = JSON.parse(await readFile(new URL('../locale/en.json', import.meta.url), 'utf8'))
  assert.equal(zh.meta.title, '主动式Personal agent 助理')
  assert.equal(en.meta.title, 'Proactive personal agent assistant')
  assert.equal(typeof zh.meta.description, 'string')
  assert.equal(typeof en.meta.description, 'string')
})

test('markdown renderer builds safe formatting, lists, tables and color emphasis without HTML injection', async () => {
  const loaded = []
  globalThis.window = { __ModuleLoader__: { load(entry) { loaded.push(entry) } } }
  const fakeReact = {
    Fragment: 'Fragment',
    createElement(type, props, ...children) { return { type, props: props || {}, children: children.flat() } },
  }
  try {
    await import('../client.js?markdown-test')
    const module = loaded[0].factory(function () { return fakeReact })
    const exp = module.__testExports
    assert.ok(exp && exp.parseMarkdown)
    const blocks = exp.parseMarkdown('# 标题\n\n- 第一点\n- **第二点**\n\n| A | B |\n| --- | --- |\n| 1 | 2 |')
    assert.deepEqual(blocks.map((block) => block.type), ['heading', 'list', 'table'])
    assert.equal(blocks[0].level, 1)
    assert.equal(blocks[1].items.length, 2)
    assert.deepEqual(blocks[2].rows[0], ['1', '2'])

    const tree = exp.renderMarkdownBlocks(exp.parseMarkdown('**关键**、==高亮==、!!风险!!、++建议++、~~旧~~、`code`、[文档](https://example.com)'))
    const flat = []
    const walk = (node) => {
      if (Array.isArray(node)) node.forEach(walk)
      else if (node && typeof node === 'object') { flat.push(node); if (node.children) walk(node.children) }
    }
    walk(tree)
    const types = flat.map((node) => node.type)
    for (const tag of ['strong', 'mark', 'del', 'code', 'a']) assert.ok(types.includes(tag), tag + ' should be rendered')
    assert.equal(flat.find((node) => node.type === 'strong' && node.props.className === 'pa-md-danger').children.join(''), '风险')
    assert.equal(flat.find((node) => node.type === 'strong' && node.props.className === 'pa-md-good').children.join(''), '建议')
    assert.equal(flat.find((node) => node.type === 'a').props.href, 'https://example.com')
    const nested = []
    const nestedWalk = (node) => {
      if (Array.isArray(node)) node.forEach(nestedWalk)
      else if (node && typeof node === 'object') { nested.push(node); if (node.children) nestedWalk(node.children) }
    }
    nestedWalk(exp.renderMarkdownBlocks(exp.parseMarkdown('++建议：用 `pa_snapshot` 确认最新状态++')))
    assert.ok(nested.some((node) => node.type === 'code' && node.children.join('') === 'pa_snapshot'))

    const unsafe = []
    const unsafeTree = exp.renderMarkdownBlocks(exp.parseMarkdown('[bad](javascript:alert(1)) <img src=x onerror=alert(1)>'))
    const collect = (node) => {
      if (Array.isArray(node)) node.forEach(collect)
      else if (node && typeof node === 'object') { unsafe.push(node); if (node.children) collect(node.children) }
    }
    collect(unsafeTree)
    assert.equal(unsafe.some((node) => node.type === 'img' || node.type === 'script' || node.type === 'a'), false)
    assert.ok(JSON.stringify(unsafeTree).includes('javascript:alert(1)'))
  } finally {
    delete globalThis.window
  }
})
