/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// Prebuilt browser entry for DeepSeek Harness. No build step is required to
// install this bundle: the file is readable source using the Host's React.
window.__ModuleLoader__.load({
  id: 'dsh-proactive-personal-assistant',
  factory(require) {
    const React = require('react')
    const { useState, useEffect, useMemo, useRef, useCallback } = React
    const h = React.createElement
    const Fragment = React.Fragment

    const NS = 'personalAgent'
    const PANEL_ID = 'personal-agent'
    const STATE_ROUTE = 'personal-agent/state'
    const ACTION_ROUTE = 'personal-agent/actions'
    const VERSION = '1.3.5'
    const PLUGIN_PACKAGE = 'dsh-proactive-personal-assistant'
    const LITUAN_ICON_DATA = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIQAAACKCAYAAABrTuLXAAAER0lEQVR42u2dP2gUQRTGJ2qhndcEUdRCG4WkiHpYqJVBEBE1ZVIIprFSsRBMbTpJrLWwiOWhWAiSLtp4xhQRYmOjQhAF09qEs7vMyT72vb2Z29m9369alr3LHHz5vn3z1zkAAAAAAAAAAAAAAIB0GUmtQWeOn+tYnv/49f0I7Q/HLv4nAEGAyJ7UbPbt1GXTZy+1XKds+616+3EIQBBQoSrjz4P5rm02Jk91728tfzLa75uBvb1LMVGV9uMQgCCgBpERihj22081kUL7cQhAEIAgAEEAggA3NGMZjRv7wn9pq4JtHmD7cQhAEFDRyFDx63D2/dEfmbfbL6a6183p4kPMfmeU/52h2unTnG4xlgFEBhAZgWNCekZhy0PdThwCEATULDI09puCLVelnTgEIAhAEIAgAEEAggAEAQgCEAQgCEAQgCAAQQCCAMfwdw2xbhvohEmw7YW7OAQQGUBkVIvmvcXcZ1TrKczxofi7FYwVHAIQBFQ0MmaPjXav168+zLbld4+K/4Hva4U/qokhKVZSjhIcAhAEVCgypJgYfz3fvX7WCLSL4ZGJ4FGiiRU/SmJUQDgEIAhw9d3J9tbGSicrJtqrd3Zs9vSTuPERuSpJeZMQHAIQBFQoMvwhaT8OolcZBy7sXP9cKSUy2GMKiAwgMmzb/QnjEbNbI+VUEyVVHCnEBw4BCAISiQxxV1hpTCFlIkdGWfGBQwCCAFezSbZ+h5KPpnMpiqcLM6Dai66MdSX9xAoOAQgCSqwyzOdNKCqO5vm53Gf6mnxrrCz8KiD22pCe5YSfl7KfGZspHB84BCAIGHCV0fmw0LHYKRRk/eXO9fj1zChpjs2YjpfCIQBBwAAiw68mVDGxvDv7/uRabvXhVxB+xXHx7JXsz+4/GuZH+t/j2XXvCYCt/PaIv327cMXhn/wqVR84BCAIKDEyNJ1OYnxI9miMkp4OqFDRoMF7q+/tgFJ81vzbt21LBb2OKRwCiAwoMTLMYxNWjG/a1pjw7fS/DhzTfVWU+B1HMX67c4pzz1s4BBAZMNQzpoQ3fLdXiI+/3+LGhKKdm8/zh+MPTpzEIYDIACIjYkwI0aB6GxfioK+YkOLg5lxufGyubZQeHzgEIAgIGBn+rJvmtMvtpJI6SVLbji81/Pi49viLcQfdFg4BRAakVmVI8QFuICvBNdWTdSgchwAEAQPomLIuGdNUKMOMX1m8un/CZXVwaYb4WcoHRAbUYCzD2sE1zDFhnQnGhiFAZICr7+bnzjqJVzMUnhjSkLc1JvznQ+0rhUMAgoAaRIbT7NGUcHyEiolDt5+y+TkQGeCYZKs+O0PairBntXUC8eHHhFQRpBYTOAQgCKjZuoyeKFn9nXmOtr/PUux1FpqZSNbxCClicAhAEODomCpacZjtXbFZel8RFqhtnP0NRAYQGVGPE3IRJgBXvW04BCAIAAAAAAAAAAAAqBH/AHoSnZXyjF0UAAAAAElFTkSuQmCC'
    const XLSX_PREVIEW_ROWS = 200
    const XLSX_PREVIEW_COLS = 30

    const STYLES = `
.pa-page {
  --pa-accent: var(--dsw-alias-state-business-primary);
  --pa-good: var(--dsw-alias-state-success-primary);
  --pa-warn: var(--dsw-alias-state-warn-primary);
  --pa-bad: var(--dsw-alias-state-error-primary);
  --pa-card: var(--dsw-alias-bg-layer-1);
  --pa-base: var(--dsw-alias-bg-base);
  --pa-soft: var(--dsw-alias-bg-module-platform);
  --pa-border: var(--dsw-alias-border-l2);
  --pa-border-strong: var(--dsw-alias-border-l3);
  --pa-text: var(--dsw-alias-label-primary);
  --pa-text-2: var(--dsw-alias-label-secondary);
  --pa-text-3: var(--dsw-alias-label-tertiary);
  --pa-hover: var(--dsw-alias-interactive-bg-hover);
  --pa-fg: var(--dsw-alias-label-primary-foreground);
  display:flex; width:100%; height:100%; min-width:0; min-height:0; overflow:hidden;
  color:var(--pa-text); background:var(--pa-base); font-size:14px; line-height:1.6;
}
.pa-page *, .pa-page *::before, .pa-page *::after { box-sizing:border-box; }
.pa-scroll { flex:1; min-height:0; overflow:auto; scrollbar-gutter:stable; --dsh-scrollbar-width:9px; --dsh-scrollbar-thumb-border:2px; }
.pa-content { width:100%; max-width:1120px; margin:0 auto; padding:26px clamp(18px,3.6vw,42px) 56px; display:flex; flex-direction:column; min-height:100%; }
.pa-header { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:16px 22px; margin-bottom:22px; }
.pa-brand { display:flex; align-items:center; gap:13px; min-width:0; }
.pa-brand-glyph { flex:0 0 auto; display:inline-flex; filter:drop-shadow(0 5px 12px color-mix(in srgb, var(--pa-good) 24%, transparent)); }
.pa-brand-text { min-width:0; }
.pa-eyebrow { display:block; margin:0 0 2px; color:var(--pa-text-3); font-size:10px; line-height:15px; font-weight:650; letter-spacing:.16em; text-transform:uppercase; }
.pa-title { margin:0; font-size:clamp(19px,2.1vw,23px); line-height:1.3; font-weight:650; letter-spacing:-.015em; overflow-wrap:anywhere; }
.pa-tagline { margin:4px 0 0; color:var(--pa-text-2); font-size:13px; line-height:1.5; }
.pa-header-side { display:flex; flex-direction:column; align-items:flex-end; gap:8px; min-width:0; }
.pa-header-meta { display:flex; flex-wrap:wrap; align-items:center; justify-content:flex-end; gap:8px; color:var(--pa-text-3); font-size:12px; line-height:20px; }
.pa-header-actions { display:flex; flex-wrap:wrap; align-items:center; justify-content:flex-end; gap:7px; }
.pa-status-dot { display:inline-block; width:7px; height:7px; border-radius:50%; background:var(--pa-good); box-shadow:0 0 0 3px color-mix(in srgb, var(--pa-good) 16%, transparent); }
.pa-mode-pill { display:inline-flex; align-items:center; gap:7px; height:24px; padding:0 9px; border-radius:999px; color:var(--pa-text-2); background:var(--pa-soft); font-size:12px; line-height:24px; white-space:nowrap; font-weight:500; }
.pa-mode-pill[data-mode="active"] { color:var(--pa-good); background:color-mix(in srgb, var(--pa-good) 11%, transparent); }
.pa-mode-pill[data-mode="paused"] .pa-status-dot { background:var(--pa-warn); box-shadow:0 0 0 3px color-mix(in srgb, var(--pa-warn) 16%, transparent); }
.pa-mode-pill[data-mode="paused"] { color:var(--pa-warn); background:color-mix(in srgb, var(--pa-warn) 12%, transparent); }
.pa-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; height:34px; padding:0 12px; border:0.5px solid var(--pa-border); border-radius:10px; background:var(--pa-card); color:var(--pa-text); font:inherit; font-size:13px; font-weight:500; line-height:1; cursor:pointer; white-space:nowrap; transition:background .16s ease, border-color .16s ease, transform .16s ease, color .16s ease; }
.pa-btn:hover:not(:disabled) { background:var(--pa-hover); border-color:var(--pa-border-strong); }
.pa-btn:active:not(:disabled) { transform:translateY(1px); }
.pa-btn:disabled { opacity:.48; cursor:not-allowed; }
.pa-btn:focus-visible, .pa-task-toggle:focus-visible, .pa-icon-btn:focus-visible, .pa-tab:focus-visible, .pa-stat:focus-visible, .pa-option:focus-visible, .pa-link:focus-visible, .pa-chip-btn:focus-visible { outline:2px solid var(--pa-accent); outline-offset:2px; }
.pa-btn-primary { color:var(--pa-fg); background:var(--pa-accent); border-color:var(--pa-accent); }
.pa-btn-primary:hover:not(:disabled) { background:color-mix(in srgb, var(--pa-accent) 88%, var(--pa-text)); border-color:var(--pa-accent); }
.pa-btn-soft { color:var(--pa-accent); background:color-mix(in srgb, var(--pa-accent) 10%, transparent); border-color:color-mix(in srgb, var(--pa-accent) 24%, transparent); }
.pa-btn-soft:hover:not(:disabled) { background:color-mix(in srgb, var(--pa-accent) 16%, transparent); border-color:color-mix(in srgb, var(--pa-accent) 36%, transparent); }
.pa-btn-danger { color:var(--pa-bad); }
.pa-btn-danger:hover:not(:disabled) { background:color-mix(in srgb, var(--pa-bad) 10%, transparent); border-color:color-mix(in srgb, var(--pa-bad) 30%, transparent); }
.pa-btn-quiet { background:transparent; border-color:transparent; color:var(--pa-text-2); }
.pa-btn-quiet:hover:not(:disabled) { background:var(--pa-hover); border-color:transparent; color:var(--pa-text); }
.pa-btn-sm { height:29px; padding:0 9px; border-radius:8px; font-size:12px; gap:5px; }
.pa-btn-lg { height:38px; padding:0 15px; border-radius:11px; }
.pa-icon-btn { width:34px; height:34px; padding:0; }
.pa-spin { animation:pa-spin 1.05s linear infinite; }
@keyframes pa-spin { to { transform:rotate(360deg); } }
.pa-banner { display:flex; align-items:flex-start; gap:9px; margin:0 0 16px; padding:10px 12px; border:0.5px solid var(--pa-border); border-radius:12px; background:var(--pa-card); color:var(--pa-text-2); font-size:13px; line-height:1.55; }
.pa-banner[data-tone="error"] { color:var(--pa-bad); border-color:color-mix(in srgb, var(--pa-bad) 26%, var(--pa-border)); background:color-mix(in srgb, var(--pa-bad) 7%, var(--pa-card)); }
.pa-banner[data-tone="info"] { color:var(--pa-accent); border-color:color-mix(in srgb, var(--pa-accent) 24%, var(--pa-border)); background:color-mix(in srgb, var(--pa-accent) 7%, var(--pa-card)); }
.pa-banner-text { flex:1; min-width:0; overflow-wrap:anywhere; }
.pa-banner-close { flex:none; padding:2px; margin:-2px -3px 0 4px; border:0; background:transparent; color:inherit; border-radius:6px; cursor:pointer; display:inline-flex; }
.pa-tabs { display:flex; gap:3px; overflow-x:auto; margin-bottom:22px; border-bottom:0.5px solid var(--pa-border); padding-bottom:0; scrollbar-width:none; }
.pa-tabs::-webkit-scrollbar { display:none; }
.pa-tab { position:relative; flex:0 0 auto; display:inline-flex; align-items:center; gap:6px; height:38px; padding:0 12px 8px; border:0; background:transparent; color:var(--pa-text-2); font:inherit; font-size:13px; font-weight:500; cursor:pointer; border-radius:8px 8px 0 0; }
.pa-tab:hover { color:var(--pa-text); background:color-mix(in srgb, var(--pa-hover) 55%, transparent); }
.pa-tab[aria-selected="true"] { color:var(--pa-text); font-weight:600; }
.pa-tab[aria-selected="true"]::after { content:""; position:absolute; left:11px; right:11px; bottom:-1px; height:2px; border-radius:2px 2px 0 0; background:var(--pa-accent); }
.pa-tab-count { display:inline-flex; align-items:center; justify-content:center; min-width:19px; height:18px; padding:0 5px; border-radius:999px; background:var(--pa-soft); color:var(--pa-text-2); font-size:11px; line-height:18px; font-variant-numeric:tabular-nums; }
.pa-tab-count[data-tone="hot"] { background:color-mix(in srgb, var(--pa-bad) 14%, transparent); color:var(--pa-bad); }
.pa-tab-count[data-tone="accent"] { background:color-mix(in srgb, var(--pa-accent) 13%, transparent); color:var(--pa-accent); }
.pa-panel { display:flex; flex-direction:column; gap:18px; min-width:0; }
.pa-panel-head { display:flex; flex-wrap:wrap; align-items:flex-end; justify-content:space-between; gap:12px 18px; }
.pa-panel-title { margin:0; font-size:19px; line-height:1.4; font-weight:650; letter-spacing:-.01em; }
.pa-panel-sub { margin:5px 0 0; max-width:680px; color:var(--pa-text-2); font-size:13px; line-height:1.65; }
.pa-panel-actions { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
.pa-empty { display:flex; flex-direction:column; align-items:center; text-align:center; gap:10px; padding:44px 24px; border:0.5px dashed var(--pa-border-strong); border-radius:18px; background:color-mix(in srgb, var(--pa-card) 76%, transparent); }
.pa-empty.compact { padding:28px 20px; border-radius:15px; }
.pa-empty-title { margin:4px 0 0; font-size:17px; line-height:1.45; font-weight:650; color:var(--pa-text); }
.pa-empty-body { margin:0; max-width:470px; color:var(--pa-text-2); font-size:13px; line-height:1.7; }
.pa-empty-actions { display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin-top:7px; }

/* Overview */
.pa-hero-empty { position:relative; overflow:hidden; display:flex; flex-direction:column; align-items:center; text-align:center; padding:42px 26px 34px; border:0.5px solid color-mix(in srgb, var(--pa-good) 24%, var(--pa-border)); border-radius:22px; background:radial-gradient(circle at 15% 15%, color-mix(in srgb, var(--pa-good) 16%, transparent), transparent 38%), radial-gradient(circle at 90% 85%, color-mix(in srgb, var(--pa-accent) 11%, transparent), transparent 42%), var(--pa-card); }
.pa-hero-empty::before { content:""; position:absolute; width:260px; height:260px; right:-100px; top:-120px; border-radius:50%; border:1px dashed color-mix(in srgb, var(--pa-good) 36%, transparent); pointer-events:none; }
.pa-hero-empty .pa-brand-glyph { margin-bottom:2px; }
.pa-hero-empty h2 { margin:6px 0 0; max-width:520px; font-size:clamp(22px,2.6vw,29px); line-height:1.38; font-weight:650; letter-spacing:-.02em; }
.pa-hero-empty p { margin:10px 0 0; max-width:520px; color:var(--pa-text-2); font-size:14px; line-height:1.75; }
.pa-hero-empty .pa-empty-actions { margin-top:18px; }
.pa-hero-steps { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; width:100%; max-width:790px; margin-top:28px; text-align:left; }
.pa-hero-step { min-width:0; padding:13px 14px; border:0.5px solid var(--pa-border); border-radius:13px; background:color-mix(in srgb, var(--pa-base) 62%, transparent); }
.pa-step-head { display:flex; align-items:center; gap:7px; margin-bottom:4px; color:var(--pa-text); font-size:13px; line-height:1.45; font-weight:600; }
.pa-step-num { display:inline-flex; align-items:center; justify-content:center; width:20px; height:20px; flex:0 0 auto; border-radius:7px; background:color-mix(in srgb, var(--pa-good) 14%, transparent); color:var(--pa-good); font-size:11px; font-weight:650; }
.pa-hero-step p { margin:0; color:var(--pa-text-2); font-size:12px; line-height:1.65; }
.pa-focus { position:relative; overflow:hidden; display:flex; align-items:stretch; justify-content:space-between; gap:16px; padding:clamp(20px,3vw,30px); border:0.5px solid color-mix(in srgb, var(--pa-good) 25%, var(--pa-border)); border-radius:20px; background:radial-gradient(circle at 90% 20%, color-mix(in srgb, var(--pa-good) 20%, transparent), transparent 40%), linear-gradient(130deg, color-mix(in srgb, var(--pa-accent) 7%, var(--pa-card)), var(--pa-card) 62%, color-mix(in srgb, var(--pa-good) 8%, var(--pa-card))); min-width:0; }
.pa-focus-copy { flex:1 1 auto; min-width:0; }
.pa-focus-kicker { color:var(--pa-good); }
.pa-focus-title { display:flex; flex-wrap:wrap; align-items:center; gap:8px 10px; margin:5px 0 0; font-size:clamp(21px,2.5vw,28px); line-height:1.4; font-weight:650; letter-spacing:-.02em; overflow-wrap:anywhere; }
.pa-focus-next { margin:11px 0 0; max-width:700px; color:var(--pa-text-2); font-size:14px; line-height:1.75; overflow-wrap:anywhere; }
.pa-focus-next[data-empty="true"] { color:var(--pa-warn); }
.pa-meta-row { display:flex; flex-wrap:wrap; align-items:center; gap:6px 8px; margin-top:12px; }
.pa-focus-actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:18px; }
.pa-focus-art { position:relative; flex:0 0 168px; display:flex; align-items:center; justify-content:center; min-height:160px; }
.pa-focus-art::before, .pa-focus-art::after { content:""; position:absolute; border-radius:50%; pointer-events:none; }
.pa-focus-art::before { width:158px; height:158px; border:1px dashed color-mix(in srgb, var(--pa-good) 42%, transparent); animation:pa-orbit 34s linear infinite; }
.pa-focus-art::after { width:112px; height:112px; border:0.5px solid color-mix(in srgb, var(--pa-accent) 24%, transparent); }
.pa-focus-art > * { position:relative; z-index:1; }
.pa-float { animation:pa-float 4.4s ease-in-out infinite; }
@keyframes pa-float { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-5px); } }
@keyframes pa-orbit { to { transform:rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .pa-float, .pa-focus-art::before, .pa-spin, .pa-pulse { animation:none !important; } }
.pa-stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; }
.pa-stat { display:flex; flex-direction:column; align-items:flex-start; gap:4px; min-width:0; padding:13px 14px; border:0.5px solid var(--pa-border); border-radius:14px; background:var(--pa-card); color:inherit; font:inherit; text-align:left; cursor:pointer; transition:border-color .16s ease, background .16s ease, transform .16s ease; }
.pa-stat:hover { border-color:var(--pa-border-strong); background:color-mix(in srgb, var(--pa-card) 82%, var(--pa-hover)); transform:translateY(-1px); }
.pa-stat-label { display:flex; align-items:center; gap:5px; color:var(--pa-text-2); font-size:12px; line-height:18px; white-space:nowrap; }
.pa-stat-value { color:var(--pa-text); font-size:25px; line-height:1.25; font-weight:650; letter-spacing:-.02em; font-variant-numeric:tabular-nums; }
.pa-stat-hint { color:var(--pa-text-3); font-size:11px; line-height:17px; }
.pa-stat[data-tone="bad"] .pa-stat-value { color:var(--pa-bad); }
.pa-stat[data-tone="warn"] .pa-stat-value { color:var(--pa-warn); }
.pa-stat[data-tone="accent"] .pa-stat-value { color:var(--pa-accent); }
.pa-stat[data-tone="good"] .pa-stat-value { color:var(--pa-good); }
.pa-two-col { display:grid; grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr); gap:14px; align-items:start; }
.pa-card { min-width:0; border:0.5px solid var(--pa-border); border-radius:16px; background:var(--pa-card); overflow:hidden; }
.pa-card-pad { padding:16px 17px; }
.pa-card-head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px; }
.pa-card-title { display:flex; align-items:center; gap:7px; margin:0; color:var(--pa-text); font-size:14px; line-height:1.5; font-weight:600; }
.pa-link { display:inline-flex; align-items:center; gap:3px; border:0; padding:0; background:transparent; color:var(--pa-accent); font:inherit; font-size:12px; font-weight:500; cursor:pointer; border-radius:4px; }
.pa-link:hover { text-decoration:underline; text-underline-offset:3px; }
.pa-queue { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; }
.pa-queue-item { display:flex; gap:10px; width:100%; padding:11px 0; border:0; border-top:0.5px solid var(--pa-border); background:transparent; color:inherit; font:inherit; text-align:left; cursor:pointer; }
.pa-queue-item:first-child { border-top:0; padding-top:3px; }
.pa-queue-item:hover .pa-queue-title { color:var(--pa-accent); }
.pa-queue-main { flex:1; min-width:0; }
.pa-queue-title { display:block; color:var(--pa-text); font-size:13px; line-height:1.55; font-weight:500; overflow-wrap:anywhere; transition:color .14s ease; }
.pa-queue-next { display:block; margin-top:2px; color:var(--pa-text-2); font-size:12px; line-height:1.55; overflow-wrap:anywhere; }
.pa-queue-next[data-empty="true"] { color:var(--pa-warn); }
.pa-queue-side { flex:none; display:flex; flex-direction:column; align-items:flex-end; gap:4px; padding-top:1px; }
.pa-timeline { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:0; }
.pa-timeline-item { position:relative; display:flex; gap:10px; padding:0 0 13px 0; font-size:12px; line-height:1.6; }
.pa-timeline-item:last-child { padding-bottom:0; }
.pa-timeline-dot { position:relative; flex:0 0 8px; width:8px; height:8px; margin-top:5px; border-radius:50%; background:color-mix(in srgb, var(--pa-accent) 70%, var(--pa-border)); box-shadow:0 0 0 3px color-mix(in srgb, var(--pa-accent) 10%, transparent); }
.pa-timeline-item:not(:last-child) .pa-timeline-dot::after { content:""; position:absolute; top:11px; left:3.5px; width:1px; height:calc(100% + 10px); background:var(--pa-border); }
.pa-timeline-item[data-actor="rule"] .pa-timeline-dot { background:var(--pa-good); box-shadow:0 0 0 3px color-mix(in srgb, var(--pa-good) 11%, transparent); }
.pa-timeline-body { flex:1; min-width:0; }
.pa-timeline-text { margin:0; color:var(--pa-text-2); overflow-wrap:anywhere; }
.pa-timeline-time { display:block; margin-top:2px; color:var(--pa-text-3); font-size:11px; line-height:1.5; }
.pa-mini-notice { display:flex; align-items:flex-start; gap:10px; width:100%; padding:10px 0; border:0; border-top:0.5px solid var(--pa-border); background:transparent; color:inherit; font:inherit; text-align:left; cursor:pointer; }
.pa-mini-notice:first-child { border-top:0; padding-top:0; }
.pa-mini-notice:hover .pa-mini-notice-title { color:var(--pa-accent); }
.pa-mini-notice-body { flex:1; min-width:0; }
.pa-mini-notice-title { display:block; color:var(--pa-text); font-size:13px; line-height:1.5; font-weight:500; overflow-wrap:anywhere; }
.pa-mini-notice-text { display:block; margin-top:1px; color:var(--pa-text-2); font-size:12px; line-height:1.58; overflow-wrap:anywhere; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.pa-mini-notice-glyph { flex:0 0 28px; width:28px; height:28px; display:inline-flex; align-items:center; justify-content:center; border-radius:9px; background:var(--pa-soft); color:var(--pa-text-2); }
.pa-mini-notice-glyph[data-kind="overdue"], .pa-mini-notice-glyph[data-kind="system"] { color:var(--pa-bad); background:color-mix(in srgb, var(--pa-bad) 10%, transparent); }
.pa-mini-notice-glyph[data-kind="due_soon"], .pa-mini-notice-glyph[data-kind="review"] { color:var(--pa-warn); background:color-mix(in srgb, var(--pa-warn) 11%, transparent); }
.pa-mini-notice-glyph[data-kind="tip"] { color:var(--pa-good); background:color-mix(in srgb, var(--pa-good) 11%, transparent); }

/* Chips and shared bits */
.pa-prio { display:inline-flex; align-items:center; height:21px; padding:0 7px; border-radius:6px; background:var(--pa-soft); color:var(--pa-text-2); font-size:11px; line-height:21px; font-weight:650; letter-spacing:.02em; white-space:nowrap; }
.pa-prio[data-prio="p0"] { color:var(--pa-bad); background:color-mix(in srgb, var(--pa-bad) 12%, transparent); }
.pa-prio[data-prio="p1"] { color:var(--pa-warn); background:color-mix(in srgb, var(--pa-warn) 12%, transparent); }
.pa-prio[data-prio="p2"] { color:var(--pa-accent); background:color-mix(in srgb, var(--pa-accent) 10%, transparent); }
.pa-status { display:inline-flex; align-items:center; gap:5px; height:22px; padding:0 8px; border-radius:999px; background:var(--pa-soft); color:var(--pa-text-2); font-size:11px; line-height:22px; font-weight:500; white-space:nowrap; }
.pa-status[data-status="doing"] { color:var(--pa-accent); background:color-mix(in srgb, var(--pa-accent) 10%, transparent); }
.pa-status[data-status="review"] { color:var(--pa-warn); background:color-mix(in srgb, var(--pa-warn) 11%, transparent); }
.pa-status[data-status="done"] { color:var(--pa-good); background:color-mix(in srgb, var(--pa-good) 11%, transparent); }
.pa-status[data-status="next"] { color:var(--pa-accent); background:color-mix(in srgb, var(--pa-accent) 7%, transparent); }
.pa-status[data-status="paused"] { color:var(--pa-text-3); }
.pa-due { display:inline-flex; align-items:center; gap:4px; color:var(--pa-text-3); font-size:11px; line-height:1.5; white-space:nowrap; }
.pa-due[data-overdue="true"] { color:var(--pa-bad); font-weight:500; }
.pa-due[data-soon="true"] { color:var(--pa-warn); font-weight:500; }
.pa-auto-tag { display:inline-flex; align-items:center; gap:4px; height:22px; padding:0 7px; border-radius:999px; background:color-mix(in srgb, var(--pa-good) 11%, transparent); color:var(--pa-good); font-size:11px; line-height:22px; font-weight:500; white-space:nowrap; }
.pa-auto-tag[data-state="paused"], .pa-auto-tag[data-state="off"] { color:var(--pa-text-3); background:var(--pa-soft); }
.pa-auto-tag[data-state="waiting"], .pa-auto-tag[data-state="review"] { color:var(--pa-warn); background:color-mix(in srgb, var(--pa-warn) 11%, transparent); }
.pa-tag-row { display:flex; flex-wrap:wrap; gap:5px; }
.pa-tag { display:inline-flex; align-items:center; height:22px; padding:0 8px; border-radius:7px; background:var(--pa-soft); color:var(--pa-text-2); font-size:11px; line-height:22px; }
.pa-link-btn { border:0; padding:0; background:transparent; color:inherit; font:inherit; cursor:pointer; text-align:left; }
.pa-link-btn:hover { color:var(--pa-accent); }
.pa-kv { display:flex; align-items:flex-start; gap:8px; font-size:12px; line-height:1.65; color:var(--pa-text-2); }
.pa-kv-label { flex:0 0 auto; color:var(--pa-text-3); }
.pa-muted { color:var(--pa-text-3); }
.pa-mono { font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:11px; overflow-wrap:anywhere; }

/* Tasks */
.pa-toolbar { display:flex; flex-direction:column; gap:10px; }
.pa-search-wrap { position:relative; display:flex; align-items:center; }
.pa-search-icon { position:absolute; left:12px; color:var(--pa-text-3); pointer-events:none; display:inline-flex; }
.pa-input, .pa-select, .pa-textarea { width:100%; border:0.5px solid var(--pa-border); border-radius:10px; background:var(--pa-base); color:var(--pa-text); font:inherit; font-size:13px; line-height:1.5; transition:border-color .15s ease, box-shadow .15s ease; }
.pa-input, .pa-select { height:36px; padding:0 11px; }
.pa-search { padding-left:35px; height:38px; background:var(--pa-card); }
.pa-textarea { min-height:82px; padding:9px 11px; resize:vertical; }
.pa-input::placeholder, .pa-textarea::placeholder { color:var(--pa-text-3); opacity:1; }
.pa-input:focus, .pa-select:focus, .pa-textarea:focus { outline:none; border-color:var(--pa-accent); box-shadow:0 0 0 3px color-mix(in srgb, var(--pa-accent) 14%, transparent); }
.pa-select { padding-right:28px; appearance:none; background-image:linear-gradient(45deg, transparent 50%, var(--pa-text-3) 50%), linear-gradient(135deg, var(--pa-text-3) 50%, transparent 50%); background-position:calc(100% - 15px) 15px, calc(100% - 10px) 15px; background-size:5px 5px, 5px 5px; background-repeat:no-repeat; }
.pa-filters { display:flex; gap:6px; flex-wrap:wrap; }
.pa-chip-btn { display:inline-flex; align-items:center; gap:5px; height:28px; padding:0 10px; border:0.5px solid transparent; border-radius:999px; background:transparent; color:var(--pa-text-2); font:inherit; font-size:12px; line-height:1; cursor:pointer; }
.pa-chip-btn:hover { color:var(--pa-text); background:var(--pa-hover); }
.pa-chip-btn[aria-pressed="true"] { color:var(--pa-text); background:var(--pa-card); border-color:var(--pa-border-strong); font-weight:600; }
.pa-chip-num { color:var(--pa-text-3); font-size:11px; font-variant-numeric:tabular-nums; }
.pa-task-list { display:flex; flex-direction:column; gap:9px; }
.pa-task { border:0.5px solid var(--pa-border); border-radius:15px; background:var(--pa-card); overflow:hidden; transition:border-color .16s ease, box-shadow .16s ease; }
.pa-task:hover { border-color:var(--pa-border-strong); }
.pa-task[data-open="true"] { border-color:color-mix(in srgb, var(--pa-accent) 32%, var(--pa-border)); box-shadow:0 8px 26px color-mix(in srgb, var(--pa-text) 7%, transparent); }
.pa-task[data-status="done"] { opacity:.76; }
.pa-task-toggle { display:flex; align-items:flex-start; gap:10px; width:100%; padding:14px 15px; border:0; background:transparent; color:inherit; font:inherit; text-align:left; cursor:pointer; }
.pa-task-toggle:hover { background:color-mix(in srgb, var(--pa-hover) 48%, transparent); }
.pa-task-leading { flex:0 0 auto; padding-top:1px; }
.pa-task-body { flex:1 1 auto; min-width:0; }
.pa-task-title { margin:0; color:var(--pa-text); font-size:14px; line-height:1.55; font-weight:600; overflow-wrap:anywhere; }
.pa-task[data-status="done"] .pa-task-title { color:var(--pa-text-2); text-decoration:line-through; text-decoration-color:var(--pa-border-strong); }
.pa-task-sub { display:flex; flex-wrap:wrap; align-items:center; gap:5px 9px; margin-top:5px; }
.pa-task-next { margin:5px 0 0; color:var(--pa-text-2); font-size:12px; line-height:1.65; overflow-wrap:anywhere; }
.pa-task-next[data-empty="true"] { color:var(--pa-text-3); font-style:italic; }
.pa-task-side { flex:0 0 auto; display:flex; align-items:center; gap:7px; align-self:center; color:var(--pa-text-3); }
.pa-task-chevron { display:inline-flex; transition:transform .18s ease; }
.pa-task[data-open="true"] .pa-task-chevron { transform:rotate(180deg); }
.pa-task-detail { padding:2px 15px 15px; border-top:0.5px solid var(--pa-border); background:color-mix(in srgb, var(--pa-base) 46%, var(--pa-card)); }
.pa-detail-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:11px 18px; padding-top:13px; }
.pa-detail-field { min-width:0; }
.pa-detail-field[data-wide="true"] { grid-column:1 / -1; }
.pa-detail-label { display:flex; align-items:center; gap:5px; margin:0 0 3px; color:var(--pa-text-3); font-size:11px; line-height:1.5; font-weight:500; }
.pa-detail-value { margin:0; color:var(--pa-text-2); font-size:12.5px; line-height:1.7; white-space:pre-wrap; overflow-wrap:anywhere; }
.pa-detail-value[data-empty="true"] { color:var(--pa-text-3); }
.pa-progress-note { margin:0 0 12px; padding:9px 11px; border-left:2px solid var(--pa-good); border-radius:0 8px 8px 0; background:color-mix(in srgb, var(--pa-good) 7%, transparent); color:var(--pa-text-2); font-size:12px; line-height:1.65; white-space:pre-wrap; overflow-wrap:anywhere; }
.pa-autonomy-box { margin-top:13px; padding:11px 12px; border:0.5px solid var(--pa-border); border-radius:11px; background:var(--pa-card); }
.pa-autonomy-head { display:flex; flex-wrap:wrap; align-items:center; gap:7px 9px; }
.pa-autonomy-title { display:flex; align-items:center; gap:5px; font-size:12px; font-weight:600; line-height:1.5; color:var(--pa-text); }
.pa-autonomy-spacer { flex:1 1 auto; }
.pa-autonomy-desc { margin:5px 0 0; color:var(--pa-text-2); font-size:12px; line-height:1.6; overflow-wrap:anywhere; }
.pa-progress-track { height:4px; margin-top:8px; border-radius:999px; background:var(--pa-soft); overflow:hidden; }
.pa-progress-fill { display:block; height:100%; border-radius:inherit; background:linear-gradient(90deg, var(--pa-good), var(--pa-accent)); min-width:2px; max-width:100%; }
.pa-autonomy-actions { display:flex; flex-wrap:wrap; gap:6px; margin-top:9px; }
.pa-task-footer { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-top:13px; padding-top:11px; border-top:0.5px solid var(--pa-border); }
.pa-task-footer-group { display:flex; flex-wrap:wrap; align-items:center; gap:6px; }

/* Notices */
.pa-notice-list { display:flex; flex-direction:column; gap:9px; }
.pa-notice { display:flex; gap:11px; padding:13px 14px; border:0.5px solid var(--pa-border); border-radius:14px; background:var(--pa-card); }
.pa-notice[data-status="read"] { background:color-mix(in srgb, var(--pa-card) 68%, transparent); }
.pa-notice[data-status="read"] .pa-notice-title { color:var(--pa-text-2); font-weight:500; }
.pa-notice-glyph { flex:0 0 34px; width:34px; height:34px; display:inline-flex; align-items:center; justify-content:center; border-radius:11px; color:var(--pa-text-2); background:var(--pa-soft); }
.pa-notice-glyph[data-kind="overdue"], .pa-notice-glyph[data-kind="system"] { color:var(--pa-bad); background:color-mix(in srgb, var(--pa-bad) 10%, transparent); }
.pa-notice-glyph[data-kind="due_soon"], .pa-notice-glyph[data-kind="review"] { color:var(--pa-warn); background:color-mix(in srgb, var(--pa-warn) 11%, transparent); }
.pa-notice-glyph[data-kind="tip"] { color:var(--pa-good); background:color-mix(in srgb, var(--pa-good) 11%, transparent); }
.pa-notice-glyph[data-kind="digest"] { color:var(--pa-accent); background:color-mix(in srgb, var(--pa-accent) 10%, transparent); }
.pa-notice-body { flex:1; min-width:0; }
.pa-notice-top { display:flex; flex-wrap:wrap; align-items:center; gap:5px 8px; }
.pa-notice-title { margin:0; color:var(--pa-text); font-size:13.5px; line-height:1.55; font-weight:600; overflow-wrap:anywhere; }
.pa-notice-text { margin:4px 0 0; color:var(--pa-text-2); font-size:12.5px; line-height:1.68; overflow-wrap:anywhere; }
.pa-notice-meta { display:flex; flex-wrap:wrap; align-items:center; gap:5px 9px; margin-top:7px; color:var(--pa-text-3); font-size:11px; line-height:1.5; }
.pa-notice-actions { display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-top:7px; }
.pa-section-label { display:flex; align-items:center; gap:7px; margin:4px 0 -2px; color:var(--pa-text-2); font-size:12px; line-height:1.5; font-weight:600; letter-spacing:.01em; }
.pa-section-label .pa-count { display:inline-flex; align-items:center; justify-content:center; min-width:19px; height:18px; padding:0 5px; border-radius:999px; background:var(--pa-soft); color:var(--pa-text-2); font-size:11px; font-weight:500; }
.pa-read-group { border-top:0.5px solid var(--pa-border); padding-top:12px; }
.pa-read-group summary { cursor:pointer; color:var(--pa-text-2); font-size:12px; line-height:1.6; font-weight:500; list-style:none; display:flex; align-items:center; gap:6px; }
.pa-read-group summary::-webkit-details-marker { display:none; }
.pa-read-group summary::before { content:"›"; display:inline-block; font-size:15px; line-height:1; transition:transform .15s ease; color:var(--pa-text-3); }
.pa-read-group[open] summary::before { transform:rotate(90deg); }
.pa-read-group .pa-notice-list { margin-top:9px; }

/* Decisions */
.pa-decision-list { display:flex; flex-direction:column; gap:12px; }
.pa-decision { padding:17px 18px; border:0.5px solid color-mix(in srgb, var(--pa-accent) 24%, var(--pa-border)); border-radius:16px; background:radial-gradient(circle at 100% 0, color-mix(in srgb, var(--pa-accent) 8%, transparent), transparent 34%), var(--pa-card); }
.pa-decision-title { margin:0; color:var(--pa-text); font-size:15px; line-height:1.55; font-weight:600; overflow-wrap:anywhere; }
.pa-decision-context { margin:6px 0 0; color:var(--pa-text-2); font-size:12.5px; line-height:1.72; white-space:pre-wrap; overflow-wrap:anywhere; }
.pa-decision-meta { display:flex; flex-wrap:wrap; gap:6px 10px; align-items:center; margin-top:8px; color:var(--pa-text-3); font-size:11px; }
.pa-options { display:flex; flex-direction:column; gap:7px; margin-top:13px; }
.pa-option { display:flex; align-items:flex-start; gap:10px; width:100%; padding:10px 12px; border:0.5px solid var(--pa-border); border-radius:11px; background:var(--pa-base); color:inherit; font:inherit; text-align:left; cursor:pointer; transition:border-color .15s ease, background .15s ease; }
.pa-option:hover { border-color:var(--pa-border-strong); background:var(--pa-hover); }
.pa-option[aria-checked="true"] { border-color:var(--pa-accent); background:color-mix(in srgb, var(--pa-accent) 7%, var(--pa-base)); box-shadow:0 0 0 2px color-mix(in srgb, var(--pa-accent) 10%, transparent); }
.pa-radio { flex:0 0 16px; width:16px; height:16px; margin-top:2px; border:1.5px solid var(--pa-border-strong); border-radius:50%; display:inline-flex; align-items:center; justify-content:center; }
.pa-option[aria-checked="true"] .pa-radio { border-color:var(--pa-accent); }
.pa-option[aria-checked="true"] .pa-radio::after { content:""; width:8px; height:8px; border-radius:50%; background:var(--pa-accent); }
.pa-option-body { flex:1; min-width:0; }
.pa-option-label { display:block; color:var(--pa-text); font-size:13px; line-height:1.55; font-weight:500; overflow-wrap:anywhere; }
.pa-option-detail { display:block; margin-top:2px; color:var(--pa-text-2); font-size:12px; line-height:1.6; overflow-wrap:anywhere; }
.pa-decision-submit { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-top:11px; }
.pa-decision-hint { color:var(--pa-text-3); font-size:11px; }
.pa-history-list { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:0; }
.pa-history-item { padding:10px 0; border-top:0.5px solid var(--pa-border); }
.pa-history-item:first-child { border-top:0; padding-top:0; }
.pa-history-title { margin:0; color:var(--pa-text-2); font-size:12.5px; line-height:1.6; font-weight:500; overflow-wrap:anywhere; }
.pa-history-answer { display:flex; align-items:flex-start; gap:6px; margin-top:4px; color:var(--pa-good); font-size:12px; line-height:1.6; overflow-wrap:anywhere; }
.pa-history-time { display:block; margin-top:2px; color:var(--pa-text-3); font-size:11px; }

/* Assistant */
.pa-chat { display:flex; flex-direction:column; min-height:480px; height:min(66vh, 680px); border:0.5px solid var(--pa-border); border-radius:18px; background:var(--pa-card); overflow:hidden; }
.pa-chat-scroll { flex:1; min-height:0; overflow:auto; padding:20px; display:flex; flex-direction:column; gap:14px; scroll-behavior:smooth; }
.pa-chat-welcome { margin:auto; display:flex; flex-direction:column; align-items:center; text-align:center; max-width:560px; padding:14px 6px 24px; }
.pa-chat-welcome h3 { margin:10px 0 0; font-size:19px; line-height:1.45; font-weight:650; }
.pa-chat-welcome p { margin:7px 0 0; color:var(--pa-text-2); font-size:13px; line-height:1.72; }
.pa-starters { display:flex; flex-wrap:wrap; justify-content:center; gap:7px; margin-top:16px; }
.pa-starter { height:auto; min-height:30px; padding:5px 11px; border-radius:10px; white-space:normal; text-align:left; line-height:1.55; color:var(--pa-text-2); font-size:12px; max-width:100%; }
.pa-msg { display:flex; align-items:flex-start; gap:8px; max-width:88%; }
.pa-msg[data-role="user"] { align-self:flex-end; flex-direction:row-reverse; }
.pa-msg-avatar { flex:0 0 28px; width:28px; height:28px; display:inline-flex; align-items:center; justify-content:center; border-radius:10px; background:color-mix(in srgb, var(--pa-good) 11%, transparent); overflow:hidden; }
.pa-msg[data-role="user"] .pa-msg-avatar { background:color-mix(in srgb, var(--pa-accent) 12%, transparent); color:var(--pa-accent); font-size:11px; font-weight:650; }
.pa-msg-bubble { min-width:0; padding:9px 12px; border-radius:4px 14px 14px 14px; background:var(--pa-soft); color:var(--pa-text); font-size:13px; line-height:1.72; overflow-wrap:anywhere; white-space:pre-wrap; }
.pa-msg[data-role="user"] .pa-msg-bubble { border-radius:14px 4px 14px 14px; background:var(--pa-accent); color:var(--pa-fg); }
.pa-thinking { display:inline-flex; align-items:center; gap:4px; padding:4px 2px; }
.pa-thinking i { width:5px; height:5px; border-radius:50%; background:var(--pa-text-3); animation:pa-dot 1.2s infinite ease-in-out; }
.pa-thinking i:nth-child(2) { animation-delay:.16s; }
.pa-thinking i:nth-child(3) { animation-delay:.32s; }
@keyframes pa-dot { 0%,60%,100% { opacity:.35; transform:translateY(0); } 30% { opacity:1; transform:translateY(-3px); } }
.pa-chat-compose { flex:0 0 auto; padding:11px 13px 12px; border-top:0.5px solid var(--pa-border); background:color-mix(in srgb, var(--pa-base) 66%, var(--pa-card)); }
.pa-chat-context { display:flex; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px; color:var(--pa-text-2); font-size:12px; }
.pa-context-pill { display:inline-flex; align-items:center; gap:5px; max-width:100%; padding:3px 5px 3px 9px; border-radius:8px; background:color-mix(in srgb, var(--pa-accent) 9%, transparent); color:var(--pa-accent); font-size:12px; line-height:1.55; overflow-wrap:anywhere; }
.pa-context-remove { flex:none; display:inline-flex; border:0; background:transparent; color:inherit; cursor:pointer; padding:2px; border-radius:5px; }
.pa-context-remove:hover { background:color-mix(in srgb, var(--pa-accent) 14%, transparent); }
.pa-compose-row { display:flex; align-items:flex-end; gap:8px; }
.pa-compose-input { flex:1; min-height:40px; max-height:150px; resize:none; padding:9px 11px; border-radius:12px; line-height:1.55; background:var(--pa-card); }
.pa-send-btn { flex:0 0 auto; width:38px; height:38px; padding:0; border-radius:12px; }
.pa-chat-foot { margin:6px 2px 0; color:var(--pa-text-3); font-size:11px; line-height:1.55; }
.pa-chat-format { margin-top:4px; color:var(--pa-text-3); font-size:10.5px; line-height:1.6; }
.pa-chat-format .pa-markdown { display:inline; }
.pa-chat-format .pa-md-p { display:inline; margin:0; }

/* Forms and modals */
.pa-modal-backdrop { position:fixed; inset:0; z-index:10000; display:flex; align-items:center; justify-content:center; padding:22px; background:rgba(4, 14, 14, .48); backdrop-filter:blur(3px); }
.pa-modal { display:flex; flex-direction:column; width:min(540px, calc(100vw - 32px)); max-height:min(88vh, 850px); border:0.5px solid var(--pa-border-strong); border-radius:19px; background:var(--pa-card); color:var(--pa-text); box-shadow:0 22px 70px rgba(0, 0, 0, .30); overflow:hidden; }
.pa-modal.pa-modal-wide { width:min(700px, calc(100vw - 32px)); }
.pa-modal-head { flex:0 0 auto; display:flex; align-items:flex-start; justify-content:space-between; gap:12px; padding:17px 19px 12px; }
.pa-modal-title { margin:0; font-size:17px; line-height:1.45; font-weight:650; letter-spacing:-.01em; }
.pa-modal-sub { margin:4px 0 0; color:var(--pa-text-2); font-size:12px; line-height:1.6; }
.pa-modal-close { flex:none; width:30px; height:30px; }
.pa-modal-body { flex:1; min-height:0; overflow:auto; padding:2px 19px 18px; }
.pa-modal-foot { display:flex; flex-wrap:wrap; align-items:center; justify-content:flex-end; gap:8px; padding:13px 19px 16px; border-top:0.5px solid var(--pa-border); background:color-mix(in srgb, var(--pa-base) 56%, var(--pa-card)); }
.pa-form { display:flex; flex-direction:column; gap:13px; }
.pa-form-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
.pa-field { display:flex; flex-direction:column; gap:5px; min-width:0; }
.pa-field[data-span="2"] { grid-column:1 / -1; }
.pa-field-label { color:var(--pa-text-2); font-size:12px; line-height:1.55; font-weight:500; }
.pa-field-hint { color:var(--pa-text-3); font-size:11px; line-height:1.55; }
.pa-field-error { color:var(--pa-bad); font-size:11px; line-height:1.55; }
.pa-check { display:flex; align-items:flex-start; gap:9px; padding:10px 11px; border:0.5px solid var(--pa-border); border-radius:11px; background:color-mix(in srgb, var(--pa-base) 60%, transparent); cursor:pointer; }
.pa-check input { margin:3px 0 0; accent-color:var(--pa-accent); width:15px; height:15px; flex:none; }
.pa-check-text { min-width:0; }
.pa-check-title { display:block; color:var(--pa-text); font-size:12.5px; line-height:1.55; font-weight:500; }
.pa-check-desc { display:block; margin-top:2px; color:var(--pa-text-2); font-size:11.5px; line-height:1.6; }
.pa-form-actions { display:flex; flex-wrap:wrap; justify-content:flex-end; gap:8px; margin-top:2px; }
.pa-modal-section { padding:13px 0; border-top:0.5px solid var(--pa-border); display:flex; flex-direction:column; gap:10px; }
.pa-modal-section:first-child { border-top:0; padding-top:4px; }
.pa-modal-section-title { display:flex; align-items:center; gap:7px; margin:0; color:var(--pa-text); font-size:13px; line-height:1.55; font-weight:600; }
.pa-modal-section-desc { margin:0; color:var(--pa-text-2); font-size:12px; line-height:1.65; }
.pa-info-grid { display:grid; grid-template-columns:112px minmax(0,1fr); gap:7px 12px; font-size:12px; line-height:1.6; }
.pa-info-key { color:var(--pa-text-3); }
.pa-info-val { color:var(--pa-text-2); min-width:0; overflow-wrap:anywhere; }
.pa-settings-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:11px 13px; }
.pa-inline-fields { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
.pa-inline-fields .pa-select { width:auto; min-width:88px; }
.pa-inline-label { color:var(--pa-text-2); font-size:12px; }
.pa-settings-note { margin:0; color:var(--pa-text-3); font-size:11px; line-height:1.6; }

/* Natural-language task draft */
.pa-draft-box { margin:0 0 2px; padding:11px 12px 12px; border:0.5px solid color-mix(in srgb, var(--pa-accent) 24%, var(--pa-border)); border-radius:13px; background:radial-gradient(circle at 100% 0, color-mix(in srgb, var(--pa-accent) 8%, transparent), transparent 44%), color-mix(in srgb, var(--pa-base) 62%, var(--pa-card)); display:flex; flex-direction:column; gap:7px; }
.pa-draft-head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px; }
.pa-draft-title { display:flex; align-items:center; gap:6px; color:var(--pa-text); font-size:12.5px; line-height:1.5; font-weight:600; }
.pa-draft-badge { display:inline-flex; align-items:center; height:20px; padding:0 7px; border-radius:999px; background:color-mix(in srgb, var(--pa-accent) 11%, transparent); color:var(--pa-accent); font-size:10px; line-height:20px; font-weight:650; letter-spacing:.02em; }
.pa-draft-desc { margin:0; color:var(--pa-text-2); font-size:11.5px; line-height:1.65; }
.pa-draft-input { min-height:62px; background:var(--pa-card); font-size:12.5px; }
.pa-draft-actions { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
.pa-draft-note { margin:0; flex:1 1 210px; color:var(--pa-text-3); font-size:11px; line-height:1.55; }
.pa-draft-success { flex-basis:100%; color:var(--pa-good); }
.pa-draft-box .pa-field-error { flex-basis:100%; }

/* Mascot theme picker */
.pa-theme-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:9px; }
.pa-theme-option { display:flex; align-items:center; gap:10px; min-width:0; padding:9px 10px; border:0.5px solid var(--pa-border); border-radius:12px; background:var(--pa-base); color:inherit; font:inherit; text-align:left; cursor:pointer; transition:border-color .15s ease, background .15s ease, box-shadow .15s ease; }
.pa-theme-option:hover { border-color:var(--pa-border-strong); background:var(--pa-hover); }
.pa-theme-option[aria-pressed="true"] { border-color:var(--pa-accent); background:color-mix(in srgb, var(--pa-accent) 6%, var(--pa-base)); box-shadow:0 0 0 2px color-mix(in srgb, var(--pa-accent) 10%, transparent); }
.pa-theme-option:focus-visible { outline:2px solid var(--pa-accent); outline-offset:2px; }
.pa-theme-art { flex:0 0 40px; width:40px; height:40px; display:inline-flex; align-items:center; justify-content:center; border-radius:12px; background:var(--pa-soft); overflow:hidden; }
.pa-theme-copy { min-width:0; }
.pa-theme-name { display:block; color:var(--pa-text); font-size:12.5px; line-height:1.5; font-weight:600; overflow-wrap:anywhere; }
.pa-theme-meta { display:block; margin-top:1px; color:var(--pa-text-3); font-size:10.5px; line-height:1.5; }
.pa-mascot-status { display:inline-flex; align-items:center; gap:5px; color:var(--pa-text-3); font-size:11px; font-weight:500; white-space:nowrap; }
.pa-mascot-status::before { content:""; width:6px; height:6px; border-radius:50%; background:var(--pa-text-3); opacity:.6; }
.pa-mascot-status[data-running="true"] { color:var(--pa-good); }
.pa-mascot-status[data-running="true"]::before { background:var(--pa-good); box-shadow:0 0 0 3px color-mix(in srgb, var(--pa-good) 14%, transparent); opacity:1; }
.pa-mascot-btn[data-running="true"] { color:var(--pa-good); border-color:color-mix(in srgb, var(--pa-good) 28%, var(--pa-border)); background:color-mix(in srgb, var(--pa-good) 8%, transparent); }

/* Briefs and Eisenhower quadrants */
.pa-brief-segment { align-self:flex-start; display:inline-flex; flex-wrap:wrap; gap:2px; padding:3px; border-radius:12px; background:var(--pa-soft); }
.pa-brief-seg-btn { height:30px; padding:0 12px; border:0; border-radius:9px; background:transparent; color:var(--pa-text-2); font:inherit; font-size:12px; font-weight:500; cursor:pointer; white-space:nowrap; }
.pa-brief-seg-btn:hover { color:var(--pa-text); background:color-mix(in srgb, var(--pa-hover) 70%, transparent); }
.pa-brief-seg-btn[aria-pressed="true"] { color:var(--pa-text); background:var(--pa-card); font-weight:600; box-shadow:0 1px 4px color-mix(in srgb, var(--pa-text) 9%, transparent); }
.pa-brief-seg-btn:focus-visible { outline:2px solid var(--pa-accent); outline-offset:1px; }
.pa-brief-stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; }
.pa-brief-stat { min-width:0; padding:13px 14px; border:0.5px solid var(--pa-border); border-radius:14px; background:var(--pa-card); }
.pa-brief-stat-label { display:block; color:var(--pa-text-2); font-size:11.5px; line-height:1.5; }
.pa-brief-stat-value { display:block; margin-top:3px; color:var(--pa-text); font-size:24px; line-height:1.25; font-weight:650; letter-spacing:-.02em; font-variant-numeric:tabular-nums; }
.pa-brief-stat[data-tone="bad"] .pa-brief-stat-value { color:var(--pa-bad); }
.pa-brief-stat[data-tone="warn"] .pa-brief-stat-value { color:var(--pa-warn); }
.pa-brief-stat[data-tone="good"] .pa-brief-stat-value { color:var(--pa-good); }
.pa-brief-stat[data-tone="accent"] .pa-brief-stat-value { color:var(--pa-accent); }
.pa-brief-meta { display:flex; flex-wrap:wrap; align-items:center; gap:5px 9px; margin:0; color:var(--pa-text-3); font-size:11.5px; line-height:1.6; }
.pa-brief-action-list { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:8px; }
.pa-brief-action { display:flex; align-items:flex-start; gap:10px; width:100%; padding:11px 12px; border:0.5px solid var(--pa-border); border-radius:12px; background:var(--pa-base); color:inherit; font:inherit; text-align:left; cursor:pointer; transition:border-color .15s ease, background .15s ease; }
.pa-brief-action:hover { border-color:var(--pa-border-strong); background:var(--pa-hover); }
.pa-brief-action:focus-visible, .pa-brief-mini-task:focus-visible { outline:2px solid var(--pa-accent); outline-offset:2px; }
.pa-brief-rank { flex:0 0 24px; width:24px; height:24px; display:inline-flex; align-items:center; justify-content:center; border-radius:8px; background:color-mix(in srgb, var(--pa-accent) 11%, transparent); color:var(--pa-accent); font-size:12px; font-weight:650; font-variant-numeric:tabular-nums; }
.pa-brief-action-body { flex:1; min-width:0; }
.pa-brief-action-title { display:flex; flex-wrap:wrap; align-items:center; gap:5px 8px; color:var(--pa-text); font-size:13px; line-height:1.55; font-weight:600; }
.pa-brief-action-title > span:last-child { overflow-wrap:anywhere; }
.pa-brief-why { display:inline-flex; flex-wrap:wrap; gap:4px; }
.pa-brief-why .pa-tag { height:20px; line-height:20px; font-size:10px; padding:0 6px; }
.pa-brief-why .pa-tag[data-tone="bad"] { color:var(--pa-bad); background:color-mix(in srgb, var(--pa-bad) 10%, transparent); }
.pa-brief-why .pa-tag[data-tone="warn"] { color:var(--pa-warn); background:color-mix(in srgb, var(--pa-warn) 11%, transparent); }
.pa-brief-action-next { margin:5px 0 0; color:var(--pa-text-2); font-size:12px; line-height:1.65; overflow-wrap:anywhere; }
.pa-brief-action-next[data-empty="true"] { color:var(--pa-warn); }
.pa-brief-action-due { flex:0 0 auto; align-self:flex-start; padding-top:2px; }
.pa-brief-list { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:6px; }
.pa-brief-list li { border-top:0.5px solid var(--pa-border); padding-top:6px; }
.pa-brief-list li:first-child { border-top:0; padding-top:0; }
.pa-brief-mini-task { display:flex; flex-wrap:wrap; align-items:center; gap:5px 8px; width:100%; padding:2px 0; border:0; background:transparent; color:inherit; font:inherit; font-size:12px; line-height:1.65; text-align:left; cursor:pointer; }
.pa-brief-mini-task:hover .pa-brief-mini-title { color:var(--pa-accent); }
.pa-brief-mini-title { min-width:0; flex:1 1 130px; color:var(--pa-text); font-weight:500; overflow-wrap:anywhere; }
.pa-brief-more { margin:7px 0 0; }
.pa-brief-bars { display:flex; flex-direction:column; gap:8px; }
.pa-brief-bar-row { display:grid; grid-template-columns:62px minmax(0,1fr) 28px; align-items:center; gap:8px; font-size:11.5px; line-height:1.5; color:var(--pa-text-2); }
.pa-brief-bar-track { height:6px; border-radius:999px; background:var(--pa-soft); overflow:hidden; }
.pa-brief-bar-fill { display:block; height:100%; min-width:2px; border-radius:inherit; background:linear-gradient(90deg, var(--pa-accent), var(--pa-good)); opacity:.8; }
.pa-brief-bar-count { text-align:right; color:var(--pa-text-3); font-variant-numeric:tabular-nums; }
.pa-quadrant-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
.pa-quadrant { min-width:0; border:0.5px solid var(--pa-border); border-top:3px solid var(--pa-border-strong); border-radius:15px; background:var(--pa-card); padding:13px 14px 14px; }
.pa-quadrant[data-quadrant="important_urgent"] { border-top-color:var(--pa-bad); }
.pa-quadrant[data-quadrant="important_not_urgent"] { border-top-color:var(--pa-accent); }
.pa-quadrant[data-quadrant="urgent_not_important"] { border-top-color:var(--pa-warn); }
.pa-quadrant[data-quadrant="not_important_not_urgent"] { border-top-color:var(--pa-text-3); }
.pa-quadrant-head { display:flex; flex-wrap:wrap; align-items:flex-start; justify-content:space-between; gap:6px 10px; margin-bottom:4px; }
.pa-quadrant-title { margin:0; color:var(--pa-text); font-size:14px; line-height:1.5; font-weight:650; }
.pa-quadrant-hint { margin:2px 0 0; color:var(--pa-text-3); font-size:11px; line-height:1.5; }
.pa-quadrant-count { display:inline-flex; align-items:center; justify-content:center; min-width:24px; height:22px; padding:0 7px; border-radius:999px; background:var(--pa-soft); color:var(--pa-text-2); font-size:11px; font-weight:600; font-variant-numeric:tabular-nums; }
.pa-quadrant-list { list-style:none; margin:9px 0 0; padding:0; display:flex; flex-direction:column; gap:1px; }
.pa-quadrant-list li { border-top:0.5px solid var(--pa-border); }
.pa-quadrant-list li:first-child { border-top:0; }
.pa-quadrant-empty { margin:9px 0 0; color:var(--pa-text-3); font-size:11.5px; line-height:1.6; }

/* Loading and crash-free fallback */
.pa-loading { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; padding:64px 24px; text-align:center; }
.pa-loading h2 { margin:4px 0 0; font-size:17px; font-weight:600; }
.pa-loading p { margin:0; color:var(--pa-text-2); font-size:13px; line-height:1.65; }
.pa-loader-orbit { width:34px; height:34px; border-radius:50%; border:2px dashed color-mix(in srgb, var(--pa-good) 78%, transparent); animation:pa-orbit 5s linear infinite; position:relative; }
.pa-loader-orbit::after { content:""; position:absolute; width:8px; height:8px; left:50%; top:-4px; margin-left:-4px; border-radius:50%; background:var(--pa-good); }
.pa-footer { margin-top:22px; color:var(--pa-text-3); font-size:11px; line-height:1.6; display:flex; flex-wrap:wrap; gap:5px 10px; align-items:center; }
.pa-footer-dot { width:3px; height:3px; border-radius:50%; background:var(--pa-text-3); opacity:.6; }

/* Markdown in assistant bubbles and artifact previews */
.pa-banner[data-tone="warn"] { color:var(--pa-warn); border-color:color-mix(in srgb, var(--pa-warn) 28%, var(--pa-border)); background:color-mix(in srgb, var(--pa-warn) 8%, var(--pa-card)); }
.pa-restart-banner { margin-bottom:12px; }
.pa-msg-bubble.pa-md-content { white-space:normal; }
.pa-msg-context { display:block; margin:-1px 0 6px; padding-bottom:4px; border-bottom:0.5px solid var(--pa-border); color:var(--pa-text-3); font-size:10.5px; line-height:1.4; }
.pa-msg[data-role="user"] .pa-msg-context { color:color-mix(in srgb, var(--pa-fg) 82%, transparent); border-bottom-color:color-mix(in srgb, var(--pa-fg) 24%, transparent); }
.pa-markdown { min-width:0; overflow-wrap:anywhere; line-height:1.7; }
.pa-markdown > :first-child { margin-top:0; }
.pa-markdown > :last-child { margin-bottom:0; }
.pa-md-p { margin:0 0 7px; white-space:pre-wrap; }
.pa-md-heading { margin:12px 0 5px; font-size:13.5px; line-height:1.5; font-weight:650; color:var(--pa-text); }
.pa-md-heading[data-level="1"], .pa-md-heading[data-level="2"] { font-size:14.5px; }
.pa-md-list { list-style:none; margin:0 0 7px; padding:0; display:flex; flex-direction:column; gap:3px; }
.pa-md-li { display:flex; align-items:flex-start; gap:5px; margin:0; padding:0; }
.pa-md-marker { flex:none; min-width:13px; color:var(--pa-accent); font-weight:650; font-variant-numeric:tabular-nums; }
.pa-md-li[data-ordered="false"] .pa-md-marker { color:var(--pa-text-3); }
.pa-md-li-body { flex:1; min-width:0; }
.pa-md-code { padding:1px 4px; border-radius:4px; background:color-mix(in srgb, var(--pa-text) 8%, transparent); font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:.93em; }
.pa-md-pre { margin:7px 0; padding:9px 11px; overflow:auto; border-radius:9px; background:color-mix(in srgb, var(--pa-text) 7%, transparent); font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:11.5px; line-height:1.6; white-space:pre; }
.pa-md-pre code { background:transparent; padding:0; }
.pa-md-quote { margin:7px 0; padding:2px 0 2px 10px; border-left:2px solid var(--pa-accent); color:var(--pa-text-2); }
.pa-md-mark { background:color-mix(in srgb, var(--pa-warn) 27%, transparent); color:inherit; padding:0 2px; border-radius:3px; }
.pa-md-danger { color:var(--pa-bad); font-weight:650; }
.pa-md-good { color:var(--pa-good); font-weight:650; }
.pa-md-del { color:var(--pa-text-3); text-decoration:line-through; }
.pa-md-link { color:var(--pa-accent); text-decoration:underline; text-underline-offset:2px; }
.pa-md-hr { border:0; border-top:0.5px solid var(--pa-border); margin:10px 0; }
.pa-md-table-wrap { margin:7px 0; overflow:auto; border:0.5px solid var(--pa-border); border-radius:8px; }
.pa-md-table { border-collapse:collapse; min-width:100%; font-size:11.5px; line-height:1.5; }
.pa-md-table th, .pa-md-table td { padding:5px 8px; border-bottom:0.5px solid var(--pa-border); border-right:0.5px solid var(--pa-border); text-align:left; vertical-align:top; }
.pa-md-table th { background:var(--pa-soft); color:var(--pa-text); font-weight:600; white-space:nowrap; }
.pa-md-table tr:last-child td { border-bottom:0; }
.pa-md-table th:last-child, .pa-md-table td:last-child { border-right:0; }

/* Inline task / notice conversation */
.pa-notice-actions + .pa-notice-actions { margin-top:4px; }
.pa-context-chat { margin-top:12px; padding:10px 11px; border:0.5px solid var(--pa-border); border-radius:12px; background:color-mix(in srgb, var(--pa-base) 62%, var(--pa-card)); display:flex; flex-direction:column; gap:7px; }
.pa-context-chat-head { display:flex; flex-wrap:wrap; align-items:baseline; gap:4px 9px; }
.pa-context-chat-title { display:inline-flex; align-items:center; gap:5px; color:var(--pa-text); font-size:12px; line-height:1.5; font-weight:600; }
.pa-context-chat-hint { flex:1 1 200px; color:var(--pa-text-3); font-size:10.5px; line-height:1.5; }
.pa-context-chat-scroll { max-height:220px; overflow:auto; display:flex; flex-direction:column; gap:6px; }
.pa-context-empty { margin:0; color:var(--pa-text-3); font-size:11.5px; line-height:1.6; }
.pa-context-msg { display:flex; min-width:0; }
.pa-context-msg[data-role="user"] { justify-content:flex-end; }
.pa-context-msg-bubble { max-width:92%; min-width:0; padding:7px 10px; border-radius:4px 12px 12px 12px; background:var(--pa-soft); color:var(--pa-text); font-size:12.5px; line-height:1.65; overflow-wrap:anywhere; white-space:pre-wrap; }
.pa-context-msg[data-role="user"] .pa-context-msg-bubble { border-radius:12px 4px 12px 12px; background:color-mix(in srgb, var(--pa-accent) 11%, var(--pa-soft)); }
.pa-context-msg[data-role="assistant"] .pa-context-msg-bubble { white-space:normal; }
.pa-context-pending { display:inline-flex; align-items:center; gap:4px; color:var(--pa-text-3); font-size:11px; line-height:1.5; }
.pa-context-starters { display:flex; flex-wrap:wrap; gap:5px; }
.pa-context-starter { padding:4px 9px; border:0.5px solid var(--pa-border); border-radius:999px; background:var(--pa-card); color:var(--pa-text-2); font:inherit; font-size:11px; line-height:1.5; text-align:left; cursor:pointer; }
.pa-context-starter:hover:not(:disabled) { color:var(--pa-text); border-color:var(--pa-border-strong); background:var(--pa-hover); }
.pa-context-starter:disabled { opacity:.55; cursor:default; }
.pa-context-compose { display:flex; align-items:flex-end; gap:6px; }
.pa-context-input { flex:1; min-width:0; min-height:34px; max-height:110px; resize:vertical; padding:7px 9px; border-radius:10px; font-size:12.5px; line-height:1.5; }
.pa-context-send { flex:none; height:33px; width:35px; padding:0; }

/* Generated artifacts */
.pa-artifacts { margin-top:12px; padding:10px 11px; border:0.5px solid var(--pa-border); border-radius:12px; background:color-mix(in srgb, var(--pa-accent) 4%, var(--pa-card)); }
.pa-artifacts-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:7px; }
.pa-artifact-list { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px; }
.pa-artifact { display:flex; align-items:center; gap:8px; width:100%; min-width:0; padding:8px 9px; border:0.5px solid var(--pa-border); border-radius:10px; background:var(--pa-card); color:inherit; font:inherit; text-align:left; cursor:pointer; transition:border-color .15s ease, background .15s ease; }
.pa-artifact:hover { border-color:var(--pa-border-strong); background:var(--pa-hover); }
.pa-artifact:focus-visible { outline:2px solid var(--pa-accent); outline-offset:2px; }
.pa-artifact-icon { flex:none; width:26px; height:26px; display:inline-flex; align-items:center; justify-content:center; border-radius:8px; color:var(--pa-accent); background:color-mix(in srgb, var(--pa-accent) 10%, transparent); }
.pa-artifact-copy { flex:1; min-width:0; display:flex; flex-direction:column; gap:1px; }
.pa-artifact-name { display:block; color:var(--pa-text); font-size:12px; line-height:1.5; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.pa-artifact-meta { display:flex; flex-wrap:wrap; align-items:center; gap:4px 12px; color:var(--pa-text-3); font-size:11px; line-height:1.5; }
.pa-artifact .pa-artifact-meta { display:block; margin:0; font-size:10.5px; }
.pa-artifact-open { flex:none; display:inline-flex; align-items:center; gap:3px; color:var(--pa-accent); font-size:10.5px; font-weight:600; }
.pa-artifact-modal { display:flex; flex-direction:column; gap:10px; min-width:0; }
.pa-artifact-state { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; min-height:150px; padding:18px; text-align:center; color:var(--pa-text-3); font-size:12px; }
.pa-artifact-state p { margin:0; line-height:1.65; }
.pa-artifact-error { display:flex; flex-wrap:wrap; align-items:center; gap:6px 10px; color:var(--pa-bad); font-size:11.5px; line-height:1.6; }
.pa-artifact-error > span { flex:1 1 240px; min-width:0; overflow-wrap:anywhere; }
.pa-artifact-meta-item { display:inline-flex; align-items:center; gap:4px; }
.pa-artifact-meta-path { flex:1 1 240px; min-width:0; overflow-wrap:anywhere; font-size:10.5px; color:var(--pa-text-3); }
.pa-artifact-viewbar { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:7px; }
.pa-artifact-mode { display:inline-flex; gap:2px; padding:3px; border-radius:11px; background:var(--pa-soft); }
.pa-artifact-save-row { display:flex; flex-wrap:wrap; align-items:center; gap:7px; }
.pa-artifact-saved { display:inline-flex; align-items:center; gap:4px; color:var(--pa-good); font-size:11.5px; }
.pa-artifact-editor { width:100%; min-height:300px; max-height:52vh; resize:vertical; font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:12px; line-height:1.65; white-space:pre; }
.pa-artifact-pre { margin:0; max-height:52vh; overflow:auto; padding:12px; border:0.5px solid var(--pa-border); border-radius:12px; background:var(--pa-base); font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:12px; line-height:1.65; white-space:pre-wrap; overflow-wrap:anywhere; }
.pa-artifact-markdown { max-height:52vh; overflow:auto; padding:14px 16px; border:0.5px solid var(--pa-border); border-radius:12px; background:var(--pa-base); font-size:14px; line-height:1.72; }
.pa-artifact-image-wrap { display:flex; justify-content:center; padding:4px; background:var(--pa-base); border:0.5px solid var(--pa-border); border-radius:12px; }
.pa-artifact-image { display:block; max-width:100%; max-height:55vh; border-radius:8px; }
.pa-artifact-pdf-wrap { overflow:hidden; border:0.5px solid var(--pa-border); border-radius:12px; background:var(--pa-base); }
.pa-artifact-pdf { display:block; width:100%; height:58vh; min-height:320px; border:0; background:var(--pa-base); }
.pa-artifact-badge { display:inline-flex; align-items:center; gap:3px; height:20px; padding:0 6px; border-radius:999px; background:color-mix(in srgb, var(--pa-accent) 10%, transparent); color:var(--pa-accent); font-size:10px; line-height:1; font-weight:600; }
.pa-artifact-sheet-tabs { display:flex; flex-wrap:wrap; gap:4px; margin-bottom:7px; }
.pa-artifact-sheet-tab { padding:5px 10px; border:0.5px solid var(--pa-border); border-radius:8px; background:var(--pa-card); color:var(--pa-text-2); font:inherit; font-size:11.5px; line-height:1.5; cursor:pointer; }
.pa-artifact-sheet-tab[aria-selected="true"] { border-color:var(--pa-accent); color:var(--pa-accent); background:color-mix(in srgb, var(--pa-accent) 8%, var(--pa-card)); font-weight:600; }
.pa-artifact-sheet-name { margin:0 0 7px; color:var(--pa-text-2); font-size:12px; font-weight:600; }
.pa-artifact-table-wrap { max-height:52vh; overflow:auto; border:0.5px solid var(--pa-border); border-radius:10px; background:var(--pa-base); }
.pa-artifact-table { border-collapse:collapse; min-width:100%; font-size:11.5px; line-height:1.5; }
.pa-artifact-table td { max-width:260px; min-width:44px; padding:5px 8px; border-bottom:0.5px solid var(--pa-border); border-right:0.5px solid var(--pa-border); vertical-align:top; white-space:pre-wrap; overflow-wrap:anywhere; }
.pa-artifact-table tr:first-child td { position:sticky; top:0; z-index:1; background:var(--pa-soft); color:var(--pa-text); font-weight:600; }
.pa-artifact-table tr:last-child td { border-bottom:0; }
.pa-artifact-table td:last-child { border-right:0; }
.pa-artifact-note { margin:0; color:var(--pa-text-3); font-size:11.5px; line-height:1.6; }
.pa-artifact-ask { display:flex; flex-direction:column; gap:6px; margin-top:1px; padding-top:10px; border-top:0.5px solid var(--pa-border); }
.pa-artifact-ask-label { display:inline-flex; align-items:center; gap:5px; color:var(--pa-text); font-size:12px; line-height:1.5; font-weight:600; }
.pa-artifact-ask-row { display:flex; gap:6px; align-items:center; }
.pa-artifact-ask-input { flex:1; min-width:0; height:34px; padding:0 9px; font-size:12px; }

@media (max-width:860px) {
  .pa-focus-art { flex-basis:118px; }
  .pa-focus-art::before { width:114px; height:114px; }
  .pa-focus-art::after { width:82px; height:82px; }
  .pa-two-col { grid-template-columns:1fr; }
  .pa-stats { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .pa-hero-steps { grid-template-columns:1fr; max-width:480px; }
  .pa-quadrant-grid { grid-template-columns:1fr; }
  .pa-theme-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
}
@media (max-width:640px) {
  .pa-content { padding:19px 14px 44px; }
  .pa-header { align-items:flex-start; margin-bottom:16px; }
  .pa-header-side { align-items:flex-start; width:100%; }
  .pa-header-meta { justify-content:flex-start; }
  .pa-header-actions { justify-content:flex-start; }
  .pa-focus-art { display:none; }
  .pa-focus { padding:19px 17px; border-radius:17px; }
  .pa-hero-empty { padding:30px 18px 25px; border-radius:18px; }
  .pa-detail-grid, .pa-form-grid, .pa-settings-grid { grid-template-columns:1fr; }
  .pa-field[data-span="2"] { grid-column:auto; }
  .pa-field[data-half="true"] { grid-column:auto; }
  .pa-task-toggle { padding:12px; }
  .pa-task-detail { padding:2px 12px 13px; }
  .pa-chat { min-height:430px; height:calc(100vh - 300px); max-height:none; border-radius:15px; }
  .pa-chat-scroll { padding:15px 12px; }
  .pa-msg { max-width:94%; }
  .pa-modal-backdrop { padding:10px; align-items:flex-end; }
  .pa-modal, .pa-modal.pa-modal-wide { width:100%; max-height:91vh; border-radius:18px 18px 14px 14px; }
  .pa-modal-head { padding:15px 15px 10px; }
  .pa-modal-body { padding:2px 15px 16px; }
  .pa-modal-foot { padding:12px 15px 14px; }
  .pa-info-grid { grid-template-columns:92px minmax(0,1fr); }
  .pa-stat-value { font-size:23px; }
  .pa-btn-label-hide { display:none; }
  .pa-brief-stats { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .pa-theme-grid { grid-template-columns:1fr; }
  .pa-artifact-list { grid-template-columns:1fr; }
  .pa-artifact-meta-path { flex-basis:100%; }
  .pa-artifact-ask-row { flex-wrap:wrap; }
    }
`

    // Registered into the DSH Plugins page as a detail action. These styles
    // are standalone because that page is outside .pa-page.
    const UPDATE_STYLES = `
.pa-update-action, .pa-update-overlay { --pu-accent: var(--dsw-alias-state-business-primary); --pu-card: var(--dsw-alias-bg-layer-1); --pu-base: var(--dsw-alias-bg-base); --pu-soft: var(--dsw-alias-bg-module-platform); --pu-border: var(--dsw-alias-border-l2); --pu-border-strong: var(--dsw-alias-border-l3); --pu-text: var(--dsw-alias-label-primary); --pu-text-2: var(--dsw-alias-label-secondary); --pu-text-3: var(--dsw-alias-label-tertiary); --pu-fg: var(--dsw-alias-label-primary-foreground); font-family:inherit; }
.pa-update-action { display:inline-flex; flex-wrap:wrap; align-items:center; gap:7px; min-width:0; }
.pa-update-btn { display:inline-flex; align-items:center; justify-content:center; gap:5px; height:30px; padding:0 11px; border:0.5px solid var(--pu-border); border-radius:9px; background:var(--pu-base); color:var(--pu-text); font:inherit; font-size:12px; font-weight:500; line-height:1; white-space:nowrap; cursor:pointer; transition:border-color .15s ease, background .15s ease, opacity .15s ease; }
.pa-update-btn:hover:not(:disabled) { border-color:var(--pu-border-strong); background:color-mix(in srgb, var(--pu-soft) 55%, var(--pu-base)); }
.pa-update-btn:focus-visible { outline:2px solid var(--pu-accent); outline-offset:2px; }
.pa-update-btn:disabled { opacity:.55; cursor:default; }
.pa-update-btn-primary { border-color:transparent; background:var(--pu-accent); color:var(--pu-fg); font-weight:600; }
.pa-update-btn-primary:hover:not(:disabled) { border-color:transparent; background:color-mix(in srgb, var(--pu-accent) 88%, black); }
.pa-update-note { color:var(--pu-text-3); font-size:11px; line-height:1.5; white-space:normal; }
.pa-update-note[data-tone="warn"] { color:var(--dsw-alias-state-warn-primary); }
.pa-update-note[data-tone="error"] { color:var(--dsw-alias-state-error-primary); max-width:340px; overflow-wrap:anywhere; }
.pa-update-spin { animation:pa-update-rotate .9s linear infinite; }
@keyframes pa-update-rotate { to { transform:rotate(360deg); } }
.pa-update-overlay { position:fixed; inset:0; z-index:10000; display:flex; align-items:center; justify-content:center; padding:20px; background:rgba(18, 14, 28, .42); }
.pa-update-dialog { width:min(460px, 100%); max-height:min(86vh, 700px); overflow:auto; padding:20px 20px 16px; border:0.5px solid var(--pu-border-strong); border-radius:17px; background:var(--pu-card); color:var(--pu-text); box-shadow:0 22px 70px rgba(0, 0, 0, .32); font-size:13px; line-height:1.65; }
.pa-update-dialog-head { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; margin-bottom:9px; }
.pa-update-dialog-title { margin:0; font-size:16px; line-height:1.45; font-weight:650; }
.pa-update-dialog-sub { margin:4px 0 0; color:var(--pu-text-2); font-size:12px; }
.pa-update-close { flex:none; display:inline-flex; align-items:center; justify-content:center; width:28px; height:28px; padding:0; border:0; border-radius:8px; background:transparent; color:var(--pu-text-2); cursor:pointer; }
.pa-update-close:hover:not(:disabled) { background:var(--pu-soft); color:var(--pu-text); }
.pa-update-close:disabled { opacity:.4; cursor:default; }
.pa-update-verse-row { display:flex; align-items:center; flex-wrap:wrap; gap:7px; margin:12px 0; padding:10px 12px; border:0.5px solid var(--pu-border); border-radius:11px; background:var(--pu-base); font-size:12px; }
.pa-update-version { display:inline-flex; align-items:center; min-height:23px; padding:1px 8px; border-radius:7px; background:var(--pu-soft); color:var(--pu-text); font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:11.5px; }
.pa-update-version[data-new="true"] { background:color-mix(in srgb, var(--pu-accent) 12%, var(--pu-base)); color:var(--pu-accent); font-weight:650; }
.pa-update-arrow { color:var(--pu-text-3); }
.pa-update-link { color:var(--pu-accent); font-size:11.5px; text-decoration:underline; text-underline-offset:2px; }
.pa-update-dialog p { margin:0 0 9px; color:var(--pu-text-2); }
.pa-update-detail { padding:8px 10px; border-radius:9px; background:var(--pu-soft); color:var(--pu-text-3); font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:11px; line-height:1.6; white-space:pre-wrap; overflow-wrap:anywhere; }
.pa-update-dialog-actions { display:flex; flex-wrap:wrap; justify-content:flex-end; gap:7px; margin-top:13px; }
@media (max-width:640px) { .pa-update-overlay { align-items:flex-end; padding:10px; } .pa-update-dialog { width:100%; border-radius:17px 17px 13px 13px; } }
`

    const ZH = {
      'panel.label': 'Personal Agent',
      'brand.eyebrow': 'PERSONAL AGENT',
      'brand.title': '主动式Personal agent 助理',
      'brand.tagline': '把想法交给我，让下一步持续发生。',
      'header.newTask': '新建任务',
      'header.refresh': '刷新',
      'header.settings': '设置',
      'header.pause': '暂停推进',
      'header.resume': '恢复推进',
      'header.updated': '更新于 {time}',
      'mode.active': '主动推进中',
      'mode.paused': '主动推进已暂停',
      'tab.label': '工作区导航',
      'tab.overview': '总览',
      'tab.tasks': '任务',
      'tab.notices': '提醒',
      'tab.decisions': '待拍板',
      'tab.assistant': '助理',
      'loading.title': '正在唤醒你的工作台…',
      'loading.body': '读取本地账本与助理状态。',
      'error.title': '暂时读不到本地账本',
      'error.retry': '重试',
      'error.noSession': '还没连上 Personal Agent，请确认插件已启用后刷新。',
      'error.unknown': '操作没有完成，请再试一次。',
      'error.TITLE_REQUIRED': '请填写标题。',
      'error.TASK_NOT_FOUND': '没有找到这个任务，可能已被删除。',
      'error.RENEW_REQUIRED': '本轮授权额度用完了，请再授权一组轮次。',
      'error.TASK_IN_REVIEW': '任务正在等你确认，请先确认完成或打回重做。',
      'error.TASK_DONE': '已完成的任务不能再这样操作。',
      'error.INVALID_DUE': '截止日期格式应为 YYYY-MM-DD。',
      'error.INVALID_MAX_ROUNDS': '轮次预算超出允许范围。',
      'error.EMPTY_MESSAGE': '先写一句话再发送。',
      'error.MESSAGE_TOO_LONG': '字数太多，精简一下再发。',
      'error.NO_CONSOLE': '助理会话还没准备好，请稍后再试。',
      'error.OPTION_REQUIRED': '请先选择一个选项。',
      'error.ANSWER_REQUIRED': '请写下你的答复。',
      'error.ALREADY_READ': '这条提醒已经读过了。',
      'error.INVALID_REMIND_AT': '提醒时间无法识别，请重新选择。',
      'error.OWNER_REQUIRED': '只有本机用户可以进行这个操作。',
      'common.cancel': '取消',
      'common.close': '关闭',
      'common.save': '保存',
      'common.saving': '处理中…',
      'common.create': '创建',
      'common.add': '添加',
      'common.optional': '可选',
      'priority.p0': 'P0 · 紧急',
      'priority.p1': 'P1 · 高',
      'priority.p2': 'P2 · 普通',
      'priority.p3': 'P3 · 低',
      'status.inbox': '收集箱',
      'status.next': '下一步',
      'status.doing': '进行中',
      'status.review': '待你确认',
      'status.done': '已完成',
      'status.paused': '已暂停',
      'autonomy.off': '未交给助理',
      'autonomy.queued': '等待下一轮',
      'autonomy.running': '正在推进',
      'autonomy.waiting': '等你拍板',
      'autonomy.review': '待你确认',
      'autonomy.paused': '主动推进已暂停',
      'noticeKind.reminder': '提醒',
      'noticeKind.tip': '提示',
      'noticeKind.overdue': '逾期预警',
      'noticeKind.due_soon': '即将到期',
      'noticeKind.review': '待确认',
      'noticeKind.next_missing': '下一步提示',
      'noticeKind.stale': '停滞提示',
      'noticeKind.digest': '每日聚焦',
      'noticeKind.system': '系统提示',
      'source.assistant': '来自助理',
      'source.user': '来自你',
      'source.rule': '自动规则',
      'due.none': '未设截止',
      'due.today': '今天到期',
      'due.tomorrow': '明天到期',
      'due.yesterday': '昨天到期',
      'due.overdue': '已逾期 {n} 天',
      'due.date': '截止 {date}',
      'time.justNow': '刚刚',
      'overview.focusKicker': '此刻的焦点',
      'overview.focusNext': '下一步',
      'overview.focus.noNext': '还差一个下一步。点开任务，补一件 10 分钟内能开始的小事。',
      'overview.focus.view': '查看任务',
      'overview.focus.ask': '和助理说这件事',
      'overview.focus.autonomy': '交给助理推进',
      'overview.focus.autonomyOn': '助理已接手',
      'overview.empty.title': '把第一件想推进的事，交给我。',
      'overview.empty.body': '不用先搭系统。写下一个任务，或者直接和助理聊聊——提醒、下一步和后续推进，会在这张工作台里慢慢长出来。',
      'overview.empty.new': '新建第一个任务',
      'overview.empty.ask': '和助理聊聊',
      'overview.step1.title': '写下一件事',
      'overview.step1.body': '一句话就够。之后随时补充下一步、截止日与完成标准。',
      'overview.step2.title': '让助理接手',
      'overview.step2.body': '需要时，把某个任务交给助理主动推进；也可以只用提醒。',
      'overview.step3.title': '你拍板，它继续',
      'overview.step3.body': '助理只在授权、预算与安静时段内工作。完成，永远由你确认。',
      'overview.banner.decision': '有 {n} 件事在等你拍板。你选好之后，助理才会继续。',
      'overview.banner.decisionCta': '去看看',
      'overview.banner.paused': '主动推进暂时停下了。已经安排的提醒仍会到点出现。',
      'overview.stats.label': '工作台概览',
      'overview.stats.doing': '进行中',
      'overview.stats.review': '待你确认',
      'overview.stats.decisions': '待拍板',
      'overview.stats.unread': '未读提醒',
      'overview.stats.overdueHint': '{n} 件已逾期',
      'overview.stats.autoHint': '今日主动轮次 {used}/{max}',
      'overview.stats.quietHint': '安静时段已开启',
      'overview.stats.openHint': '点击查看',
      'overview.next.title': '接下来',
      'overview.next.empty': '暂时没有排队的任务。',
      'overview.next.viewAll': '全部任务',
      'overview.next.more': '还有 {n} 件待推进 · 查看全部',
      'overview.activity.title': '助理动态',
      'overview.activity.empty': '有进展时，会记在这里。',
      'overview.notices.title': '提醒与提示',
      'overview.notices.viewAll': '查看全部',
      'overview.footer.local': '本地优先',
      'overview.footer.rule': '规则节拍不花 Token',
      'overview.footer.you': '完成由你确认',
      'tasks.title': '任务',
      'tasks.subtitle': '每件事只有一个归处。点开一条，就能补充下一步、查看进展，或交给助理。',
      'tasks.searchPlaceholder': '搜索任务、下一步或标签…',
      'tasks.searchLabel': '搜索任务',
      'tasks.new': '新建任务',
      'tasks.filter.label': '按状态筛选',
      'tasks.filter.all': '全部',
      'tasks.empty.title': '这里还没有任务',
      'tasks.empty.body': '把脑子里悬着的那件事写下来。任务不需要一开始就完整。',
      'tasks.noMatch.title': '没有匹配的任务',
      'tasks.noMatch.body': '换个关键词或筛选条件试试。',
      'tasks.noMatch.clear': '清除筛选',
      'tasks.open': '展开任务详情',
      'tasks.detail.outcome': '目标结果',
      'tasks.detail.next': '下一步',
      'tasks.detail.acceptance': '完成标准',
      'tasks.detail.notes': '备注',
      'tasks.detail.tags': '标签',
      'tasks.detail.empty': '未填写',
      'tasks.detail.noNextShort': '还没写下一步',
      'tasks.lastProgress': '最近进展',
      'tasks.auto.title': '主动推进',
      'tasks.auto.rounds': '{used}/{max} 轮',
      'tasks.auto.off': '还没有交给助理。授权后，它会在预算内主动推进，再把结果交回给你确认。',
      'tasks.auto.queued': '已授权。下一轮会在预算与安静时段允许时自动开始。',
      'tasks.auto.running': '助理正在这一轮里工作。如果超时没有回报，会自动暂停。',
      'tasks.auto.waiting': '助理在等你拍板。你做出选择后，它会从下一轮继续。',
      'tasks.auto.review': '本轮成果已交回，等你确认。确认完成或打回重做，都不会自动花 Token。',
      'tasks.auto.pausedBudget': '已达到本轮授权上限。需要你再授权一组轮次，才会继续。',
      'tasks.auto.pausedOther': '已暂停，不会自动开始新轮次。可以继续推进，或彻底停止这项授权。',
      'tasks.auto.start': '交给助理推进',
      'tasks.auto.resume': '继续推进',
      'tasks.auto.renew': '再授权 {n} 轮',
      'tasks.auto.stop': '停止主动推进',
      'tasks.auto.runningUntil': '本轮租约至 {time}',
      'tasks.action.confirmDone': '确认完成',
      'tasks.action.reopen': '打回重做',
      'tasks.action.restore': '重新打开',
      'tasks.action.complete': '完成',
      'tasks.action.edit': '编辑',
      'tasks.action.delete': '删除',
      'tasks.action.ask': '和助理说这件事',
      'tasks.deleteConfirm': '删除任务「{title}」？它的开放待拍板与关联提醒也会一并关闭，且无法恢复。',
      'tasks.form.createTitle': '新建任务',
      'tasks.form.editTitle': '编辑任务',
      'tasks.form.createSub': '先记下来，之后可以随时补充或交给助理。',
      'tasks.form.editSub': '修改会立即写入本地账本。',
      'tasks.form.title': '标题',
      'tasks.form.titlePh': '想推进的一件具体事情',
      'tasks.form.outcome': '目标结果',
      'tasks.form.outcomePh': '完成后，具体会得到什么？',
      'tasks.form.next': '下一步',
      'tasks.form.nextPh': '10–30 分钟内能开始的最小动作',
      'tasks.form.acceptance': '完成标准',
      'tasks.form.acceptancePh': '怎样算做好？可以写 1–3 条',
      'tasks.form.priority': '优先级',
      'tasks.form.due': '截止日期',
      'tasks.form.status': '状态',
      'tasks.form.tags': '标签',
      'tasks.form.tagsPh': '用逗号分隔，如：工作, 本周',
      'tasks.form.notes': '备注',
      'tasks.form.notesPh': '背景、约束或任何不想忘记的线索',
      'tasks.form.autonomy': '创建后交给助理主动推进',
      'tasks.form.autonomyDesc': '会消耗模型额度。助理会遵守预算、轮次和安静时段，完成仍由你确认。',
      'tasks.form.create': '创建任务',
      'tasks.form.save': '保存修改',
      'tasks.form.titleError': '请先写一个任务标题。',
      'tasks.form.maxRounds': '{n} 轮',
      'notices.title': '提醒与提示',
      'notices.subtitle': '到点提醒、到期预警、下一步建议，都汇在这里。后台规则自己运行，不调用模型，也不消耗 Token。',
      'notices.new': '新建提醒',
      'notices.ackAll': '全部已读',
      'notices.unread': '待处理',
      'notices.scheduled': '已安排',
      'notices.read': '最近已读',
      'notices.emptyTitle': '这里还很安静',
      'notices.emptyBody': '写一条提醒，或者等任务临近截止、已经逾期、或停滞几天时，我会把提示放到这里。',
      'notices.emptyScheduled': '没有即将到点的提醒。',
      'notices.ack': '知道了',
      'notices.snooze': '1 小时后',
      'notices.cancelSchedule': '取消安排',
      'notices.scheduledFor': '提醒于 {time}',
      'notices.createdAt': '创建于 {time}',
      'notices.linkedTask': '查看任务',
      'notices.autoNote': '自动提示会在条件消失后自行归入已读。',
      'notices.form.title': '新建提醒或提示',
      'notices.form.sub': '给自己留一个到点的提醒，或写一条想再看见的提示。',
      'notices.form.kind': '类型',
      'notices.form.kindReminder': '提醒 · 到点告诉我',
      'notices.form.kindTip': '提示 · 留一句话给自己',
      'notices.form.title': '标题',
      'notices.form.titlePh': '比如：周五前确认这件事',
      'notices.form.body': '补充说明',
      'notices.form.bodyPh': '想对自己多说一点什么？',
      'notices.form.at': '提醒时间',
      'notices.form.atHint': '留空表示立即出现在待处理里。使用本机时间。',
      'notices.form.task': '关联任务',
      'notices.form.noTask': '不关联任务',
      'notices.form.save': '添加',
      'decisions.title': '待你拍板',
      'decisions.subtitle': '助理遇到需要你决定的事，会带着背景、选项和代价停在这里。你拍板，它再继续。',
      'decisions.open': '等你决定',
      'decisions.history': '已拍板',
      'decisions.emptyTitle': '现在没有要你拍板的事',
      'decisions.emptyBody': '当助理需要你的选择、批准或补充信息时，会先停下来，把问题放到这里。',
      'decisions.context': '背景',
      'decisions.optionHint': '选好后，点右边的「提交选择」。',
      'decisions.freePlaceholder': '写下你的答复或补充信息…',
      'decisions.submit': '提交选择',
      'decisions.linkTask': '查看任务：{title}',
      'decisions.noTask': '独立决定',
      'decisions.resolvedAnswer': '你的拍板：{answer}',
      'decisions.resolvedTime': '拍板于 {time}',
      'decisions.submitted': '已提交，助理会从下一轮继续。',
      'assistant.title': '和助理聊聊',
      'assistant.subtitle': '它和桌面小精灵读写同一份本地账本。让它建任务、拆下一步、改计划，或约定一个提醒。',
      'assistant.emptyTitle': '从一句话开始',
      'assistant.emptyBody': '不用想好格式。告诉我你想推进什么、卡在哪里，或者什么时候需要被提醒。',
      'assistant.starter1': '帮我理一理现在最该推进的事',
      'assistant.starter2': '把这件事拆成一个 10 分钟内能完成的下一步',
      'assistant.starter3': '给我一个今天能落地的小建议',
      'assistant.placeholder': '告诉助理你想推进什么…',
      'assistant.send': '发送',
      'assistant.you': '你',
      'assistant.thinking': '助理正在思考…',
      'assistant.context': '正在聊：{title}',
      'assistant.clearContext': '取消关联',
      'assistant.note': '回复由你在 DSH 中选择的模型生成，会消耗相应额度，支持 Markdown 分点与重点标记。自动推进的指令不会显示在对话里，但助理的回复会保留。',
      'assistant.formatLegend': '格式：**结论加粗** · ==重点高亮== · !!风险标红!! · ~~已完成划掉~~ · ++建议标绿++；用 `-` 或 `1.` 分点。',
      'assistant.offline': '助理会话还没有准备好。请确认插件已启用，然后刷新。',
      'assistant.ctrlEnter': 'Ctrl / ⌘ + Enter 发送',
      'settings.title': '设置',
      'settings.subtitle': '让主动的程度刚刚好。',
      'settings.autopilot': '主动推进',
      'settings.mode': '当前状态',
      'settings.pauseHint': '暂停只影响新的自动推进轮次；你明确安排的提醒仍会到点出现。',
      'settings.budget': '每日主动轮次上限',
      'settings.cooldown': '两次推进最小间隔（分钟）',
      'settings.rounds': '新授权的默认轮次',
      'settings.lease': '单轮租约（分钟）',
      'settings.quiet': '安静时段',
      'settings.quietEnable': '启用安静时段',
      'settings.quietFrom': '从',
      'settings.quietTo': '到',
      'settings.quietHint': '安静时段内不会开始新的自动推进；提醒仍会照常出现。时间使用本机时区。',
      'settings.rules': '提醒规则',
      'settings.dueSoon': '提前多久提醒到期（小时）',
      'settings.stale': '多少天没更新算停滞',
      'settings.digest': '生成每日聚焦',
      'settings.digestHour': '生成时间（小时）',
      'settings.digestHint': '使用本机本地时间。',
      'settings.local': '本地与隐私',
      'settings.workspace': '默认工作区',
      'settings.console': '助理会话',
      'settings.session': '会话 ID',
      'settings.mascot': '桌面小精灵',
      'settings.mascotDesc': '可选桌面伙伴：原创「小芽」、Datawhale 专属小精灵与原创像素精灵「栗团」。状态只从本机读取；可用顶部按钮或 mascot 启动脚本运行。',
      'settings.mascotPath': '状态文件',
      'settings.privacy': '账本只写入 DSH 本地 storage-domain；插件没有遥测、没有外部网络请求。只有在主动轮次或你发消息时才调用 DSH 当前模型。',
      'settings.footerNote': '设置保存到本地账本。初始默认值来自插件配置。',
      'settings.save': '保存设置',
      'settings.version': '版本 {version}',
      'settings.tick': '后台节拍 {seconds} 秒',
      'event.task_created': '新建任务「{title}」',
      'event.task_updated': '更新任务「{title}」',
      'event.task_deleted': '删除任务「{title}」',
      'event.autonomy_enabled': '把「{title}」交给助理，授权 {maxRounds} 轮',
      'event.autonomy_resumed': '恢复「{title}」的主动推进',
      'event.autonomy_stopped': '停止「{title}」的主动推进',
      'event.round_started': '「{title}」第 {round}/{maxRounds} 轮主动推进开始',
      'event.round_completed': '「{title}」第 {round} 轮回报：{outcome}',
      'event.round_expired': '「{title}」第 {round} 轮超时，已自动暂停',
      'event.round_wake_failed': '「{title}」本轮唤醒失败，已退回队列',
      'event.autonomy_budget_exhausted': '「{title}」轮次额度用完，已暂停',
      'event.decision_requested': '待你拍板：{title}',
      'event.decision_resolved': '已拍板：{title} → {answer}',
      'event.notice_created': '新建提醒「{title}」',
      'event.notice_read': '已读「{title}」',
      'event.notice_snoozed': '稍后提醒「{title}」',
      'event.notice_due': '提醒到点「{title}」',
      'event.notices_read_all': '已读全部提醒',
      'event.mode_changed': '主动推进设置已更新',
      'event.settings_updated': '更新自动推进设置',
      'event.outcome.queued': '还需下一轮',
      'event.outcome.waiting': '等你拍板',
      'event.outcome.review': '成果待你确认',
      'event.outcome.paused': '已暂停',
      'tab.brief': '简报',
      'draft.title': '一句话拆解成任务',
      'draft.badge': 'AI 辅助',
      'draft.desc': '用自然语言说明你想做什么，助理会帮你整理标题、目标结果、下一步、完成标准、优先级、截止日、标签与备注。只生成草稿，不会自动创建任务。',
      'draft.placeholder': '例如：下周三前整理一份一页纸方案，先列三个重点，最好能直接给团队看…',
      'draft.button': '帮我拆解成草稿',
      'draft.working': '正在拆解…',
      'draft.note': '使用 DSH 当前默认模型，只在你点击时调用一次。只填草稿，仍需你检查后创建。',
      'draft.empty': '先写一句你想推进的事，再点拆解。',
      'draft.failed': '这次没有拆解成功，请检查模型设置后再试。',
      'draft.ready': '已把拆解结果填入下面的草稿，请检查修改后再创建任务。',
      'draft.partial': '已填入草稿。原文没有提到：{fields}。请检查并补充后再创建。',
      'mascot.start': '启动小精灵',
      'mascot.stop': '关闭小精灵',
      'mascot.startTitle': '启动桌面小精灵',
      'mascot.stopTitle': '关闭桌面小精灵',
      'settings.mascotTheme': '精灵形象',
      'settings.mascotThemeSprout': '小芽（原创）',
      'settings.mascotThemeDatawhale': 'Datawhale 专属小精灵',
      'settings.mascotThemeLituan': '栗团（像素原创）',
      'settings.mascotThemeHint': '保存后生效；如果小精灵正在运行，会自动用新形象重启。顶部按钮可随时启动或关闭。',
      'settings.mascotRunning': '运行中',
      'settings.mascotStopped': '未启动',
      'settings.mascotDatawhaleNote': 'Datawhale 名称与角色形象权属归其权利人；此造型参考你提供的素材重绘，仅作私人与获准范围内的使用。',
      'settings.mascotLituanNote': '栗团是原创像素星耳兔：蜜杏色绒毛、草莓色长耳尖、薄荷星发夹与奶油肚皮。32 帧像素逐帧绘制，不复用任何既有角色的轮廓、配色或标志。',
      'brief.title': '简报与四象限',
      'brief.subtitle': '今天的下一步、本周的节奏、任务的重要与紧急程度，都从同一份本地账本实时计算，不调用模型。',
      'brief.viewLabel': '简报视图',
      'brief.daily': '今日简报',
      'brief.weekly': '本周简报',
      'brief.quadrants': '四象限',
      'brief.count': '{n} 项',
      'brief.daily.actionable': '可推进',
      'brief.daily.overdue': '已逾期',
      'brief.daily.review': '待你确认',
      'brief.daily.decisions': '待拍板',
      'brief.daily.top': '今天先做这几件',
      'brief.daily.topHint': '按优先级、逾期与截止日排序',
      'brief.daily.topEmpty': '今天没有可推进的下一步。',
      'brief.daily.topEmptyHint': '先有一个未完成且未暂停的任务，或稍后再来看看。',
      'brief.daily.attention': '需要留意',
      'brief.daily.attentionHint': '先看这些风险，再继续推进。',
      'brief.daily.overdueTitle': '已逾期',
      'brief.daily.overdueEmpty': '没有逾期任务。',
      'brief.daily.reviewTitle': '待你确认',
      'brief.daily.reviewEmpty': '没有任务等你确认。',
      'brief.daily.dueTodayTitle': '今天到期',
      'brief.daily.dueTodayEmpty': '今天没有到期的任务。',
      'brief.daily.messages': '待拍板 {d} 件 · 未读提醒 {u} 条',
      'brief.daily.messagesHint': '先处理需要你决定或看一眼的事，其他任务才可以继续。',
      'brief.daily.openDecisions': '查看待拍板',
      'brief.daily.openNotices': '查看提醒',
      'brief.weekly.completed': '本周完成',
      'brief.weekly.due': '本周到期',
      'brief.weekly.doing': '进行中',
      'brief.weekly.overdue': '已逾期',
      'brief.weekly.top': '本周建议优先推进',
      'brief.weekly.distribution': '任务状态分布',
      'brief.weekly.completedList': '本周完成的事',
      'brief.weekly.completedEmpty': '本周还没有完成的任务。',
      'brief.weekly.dueList': '本周到期',
      'brief.weekly.dueEmpty': '本周没有到期的未完成任务。',
      'brief.weekly.created': '本周新建 {n} 件',
      'brief.weekly.note': '按任务截止日、完成时间与当前状态汇总；未记录工时，所以不展示工时。',
      'brief.weekly.range': '{start} — {end}',
      'brief.quadrant.important_urgent': '重要且紧急',
      'brief.quadrant.important_not_urgent': '重要，不紧急',
      'brief.quadrant.urgent_not_important': '紧急，不重要',
      'brief.quadrant.not_important_not_urgent': '不重要，不紧急',
      'brief.quadrant.hint.important_urgent': '优先处理',
      'brief.quadrant.hint.important_not_urgent': '排进日程',
      'brief.quadrant.hint.urgent_not_important': '尽快处理或委托',
      'brief.quadrant.hint.not_important_not_urgent': '暂存，之后再看',
      'brief.quadrant.rule': '重要 = P0 或 P1；紧急 = 已逾期或今天到期。暂停与已完成的任务不进入四象限。',
      'brief.quadrant.empty': '这个象限暂时没有任务。',
      'brief.quadrant.more': '还有 {n} 项，去任务页查看',
      'brief.empty': '还没有任务可生成简报。先创建一个任务吧。',
      'brief.generated': '生成于 {time}',
      'brief.why.overdue': '已逾期',
      'brief.why.due_today': '今天到期',
      'brief.why.p0': 'P0',
      'brief.why.p1': 'P1',
      'brief.why.doing': '进行中',
      'brief.why.no_next_action': '缺下一步',
      'error.NO_DEFAULT_MODEL': '还没有可用的默认模型，请先在 DSH 里选择模型。',
      'error.LLM_UNAVAILABLE': '当前没有可用的模型服务。',
      'error.EMPTY_DESCRIPTION': '先写一段你想推进的事情。',
      'error.DESCRIPTION_TOO_LONG': '描述太长了，精简到 4000 字以内再试。',
      'error.DRAFT_TIMEOUT': '拆解超时了，请稍后再试。',
      'error.LLM_CALL_FAILED': '模型暂时不可用，请稍后再试。',
      'error.MASCOT_START_FAILED': '无法启动小精灵。请确认已安装 Python 3.9+ 与 Tkinter，然后重试。',
      'error.MASCOT_STOP_FAILED': '小精灵没能停下来，请稍后再试。',
      'error.INVALID_SETTING': '有设置值不在允许范围内。',
      'context.task': '任务',
      'context.notice': '提醒',
      'contextChat.title': '和助理说这件事',
      'contextChat.hint': '消息会带上当前任务或提醒，进入专属助理会话；只在你发送时调用模型。',
      'contextChat.empty': '还没有关于它的对话。可以点下面的提示，或直接写你想问的。',
      'contextChat.pending': '助理正在思考…',
      'contextChat.failed': '发送失败，请稍后再试。',
      'contextChat.open': '和助理聊聊',
      'contextChat.hide': '收起对话',
      'contextChat.placeholder': '问问助理…（Ctrl / ⌘ + Enter 发送）',
      'contextChat.task1': '我下一步先做什么？',
      'contextChat.task2': '帮我检查这个任务还缺什么',
      'contextChat.task3': '把下一步拆成 10 分钟能开始的小动作',
      'contextChat.notice1': '这条提醒为什么会出现？',
      'contextChat.notice2': '我现在该怎么处理它？',
      'contextChat.notice3': '帮我判断这件事的轻重缓急',
      'artifacts.title': '生成产物',
      'artifacts.round': '第 {round} 轮',
      'artifacts.open': '预览',
      'artifacts.modalTitle': '产物预览',
      'artifacts.loading': '正在读取产物…',
      'artifacts.loadFailed': '产物读取失败',
      'artifacts.failed': '产物操作失败',
      'artifacts.reload': '重新加载',
      'artifacts.preview': '预览',
      'artifacts.edit': '修改',
      'artifacts.viewMode': '预览或修改',
      'artifacts.editAria': '编辑产物内容',
      'artifacts.saved': '已保存',
      'artifacts.save': '保存修改',
      'artifacts.truncated': '文件较大，只显示前 400 KB；完整内容请用助理查看。',
      'artifacts.editableHint': '可直接修改文本并保存；保存在原路径。',
      'artifacts.assistantEditHint': '也可以让助理分析或修改这份产物；助理会在工作区里执行并回报。',
      'artifacts.askTitle': '让助理修改这份产物',
      'artifacts.askPlaceholder': '例如：把摘要压缩成 5 条，并标出风险…',
      'artifacts.askButton': '发给助理',
      'artifacts.askHint': '发送后会切到「助理」并继续这段任务对话，不会直接覆盖文件。',
      'artifacts.tooLarge': '文件太大，无法在面板中预览。',
      'artifacts.previewError': '无法预览这个工作簿：{detail}',
      'artifacts.notPreviewable': '这种文件类型暂不支持预览；可以继续让助理读取或修改。',
      'artifacts.sheetEmpty': '这个工作表没有可见内容。',
      'artifacts.sheets': '工作表',
      'artifacts.xlsxHint': '只读预览：显示每个工作表前 {rows} 行、{cols} 列；需要改单元格可让助理处理。',
      'artifacts.previewAlt': '产物图片预览',
      'artifacts.countShort': '{n} 个产物',
      'artifacts.pdfHint': 'PDF 由浏览器内置查看器只读预览；需要改内容可让助理处理。',
      'host.restartRequired': '插件界面已更新，但正在运行的 DSH Host 仍是旧版本。请完全退出并重新打开 DeepSeek Harness；只刷新页面不够。',
      'host.outdatedAction': '这个操作需要新版 Host。请完全退出并重新打开 DeepSeek Harness 后再试。',
      'event.artifact_saved': '保存了产物修改：{name}',
      'error.ARTIFACT_MISSING': '产物文件不存在或已经被移动。',
      'error.ARTIFACT_NOT_FOUND': '这条产物记录已经找不到。',
      'error.ARTIFACT_NOT_FILE': '这个产物路径不是文件。',
      'error.ARTIFACT_NOT_EDITABLE': '这个文件类型不能直接编辑，请让助理修改。',
      'error.ARTIFACT_CONFLICT': '文件已在别处被修改，请重新打开预览后再保存。',
      'error.CONTENT_TOO_LARGE': '内容太大，面板内只适合编辑 1 MB 以内的文本。',
      'error.ARTIFACT_SAVE_FAILED': '保存失败，请稍后重试。',
      'error.ARTIFACT_UNREADABLE': '读取产物失败。',
      'update.check': '检查更新',
      'update.checking': '检查更新中…',
      'update.upToDate': '已是最新 · v{version}',
      'update.availableButLocal': '发现 v{version}，本地源码安装不能一键更新',
      'update.availableButUnmanaged': '发现 v{version}，需用插件页重新安装后启用自动更新',
      'update.applyTo': '更新到 v{version}',
      'update.applying': '正在更新…',
      'update.confirmTitle': '更新主动式 Personal agent',
      'update.confirmSub': '通过 DSH 插件管理器更新',
      'update.currentLabel': '当前',
      'update.releasedAt': '版本信息：{time}',
      'update.releaseNotes': '查看更新说明',
      'update.confirmBody': '更新会先卸载旧版再安装 v{version}，期间 Personal Agent 会短暂从侧栏消失并重新加载；如安装失败，会尝试恢复旧版。',
      'update.note': '任务、提醒、待拍板、产物和设置都保存在本机账本中，更新不会删除它们。更新完成后可能需要按提示刷新或完全重启 DSH。',
      'update.confirmButton': '立即更新',
      'update.cancel': '取消',
      'update.doneTitle': '更新完成',
      'update.doneBody': '已安装 v{version}。Personal Agent 会重新加载；如果侧栏没有出现，请刷新页面。',
      'update.restartTitle': '新版本已安装，需要重启',
      'update.restartBody': '已安装 v{version}。请完全退出并重新打开 DeepSeek Harness，以加载新版本的 Host 代码。',
      'update.failedTitle': '更新没有完成',
      'update.restored': '已恢复更新前的版本，本地数据未受影响。',
      'update.restoreFailed': '恢复旧版也失败了；请在插件页重新安装。',
      'update.close': '完成',
      'update.disabledClose': '正在更新，请稍候…',
      'update.errorButUnmanaged': '当前为本地源码安装，无法一键更新。请在插件页粘贴 GitHub 地址安装，或手动更新本地源码。',
      'error.UPDATE_CHECK_FAILED': '暂时无法连接 GitHub 检查更新，请稍后再试。',
      'error.NO_RELEASE_TAG': '仓库尚未发布可用版本。',
      'error.INVALID_RELEASE': '更新源返回了无效的版本信息。',
      'error.PLUGIN_MANAGER_UNAVAILABLE': '当前 DSH Host 没有可用的插件管理器。',
      'error.NOT_MANAGED': '当前安装方式不支持一键更新，请通过 DSH 插件页从 GitHub 地址重新安装。',
      'error.NOT_INSTALLED': '没有找到已安装的 Personal Agent 插件。',
      'error.LOCAL_LINK': '当前是本地源码链接安装，不能一键更新；请在本地更新源码，或改为通过插件页 GitHub 地址安装。',
      'error.UPDATE_FAILED': '插件管理器未能完成更新。',
      'error.UPDATE_NOT_AVAILABLE': '当前没有可应用的更新。',
    }

    const EN = {
      'panel.label': 'Personal Agent',
      'brand.eyebrow': 'PERSONAL AGENT',
      'brand.title': 'Proactive personal agent assistant',
      'brand.tagline': 'Share a goal. Keep the next step moving.',
      'header.newTask': 'New task',
      'header.refresh': 'Refresh',
      'header.settings': 'Settings',
      'header.pause': 'Pause autonomy',
      'header.resume': 'Resume autonomy',
      'header.updated': 'Updated {time}',
      'mode.active': 'Autonomy on',
      'mode.paused': 'Autonomy paused',
      'tab.label': 'Workspace sections',
      'tab.overview': 'Overview',
      'tab.tasks': 'Tasks',
      'tab.notices': 'Notices',
      'tab.decisions': 'Decisions',
      'tab.assistant': 'Assistant',
      'loading.title': 'Waking your workspace…',
      'loading.body': 'Reading the local ledger and assistant state.',
      'error.title': 'Could not read the local ledger',
      'error.retry': 'Retry',
      'error.noSession': 'Personal Agent is not connected. Make sure the plugin is enabled, then refresh.',
      'error.unknown': 'That action did not complete. Please try again.',
      'error.TITLE_REQUIRED': 'A title is required.',
      'error.TASK_NOT_FOUND': 'That task no longer exists.',
      'error.RENEW_REQUIRED': 'This authorisation has used all its rounds. Grant a fresh set to continue.',
      'error.TASK_IN_REVIEW': 'This task is waiting for your confirmation. Confirm or send it back first.',
      'error.TASK_DONE': 'That action is not available on a completed task.',
      'error.INVALID_DUE': 'Use a YYYY-MM-DD due date.',
      'error.INVALID_MAX_ROUNDS': 'That round budget is outside the allowed range.',
      'error.EMPTY_MESSAGE': 'Write a message first.',
      'error.MESSAGE_TOO_LONG': 'That message is too long. Trim it and try again.',
      'error.NO_CONSOLE': 'The assistant session is not ready yet. Try again shortly.',
      'error.OPTION_REQUIRED': 'Choose one of the options first.',
      'error.ANSWER_REQUIRED': 'Write your answer first.',
      'error.ALREADY_READ': 'That notice was already read.',
      'error.INVALID_REMIND_AT': 'That reminder time could not be read. Pick it again.',
      'error.OWNER_REQUIRED': 'Only the local user can perform that action.',
      'common.cancel': 'Cancel',
      'common.close': 'Close',
      'common.save': 'Save',
      'common.saving': 'Working…',
      'common.create': 'Create',
      'common.add': 'Add',
      'common.optional': 'Optional',
      'priority.p0': 'P0 · Urgent',
      'priority.p1': 'P1 · High',
      'priority.p2': 'P2 · Normal',
      'priority.p3': 'P3 · Low',
      'status.inbox': 'Inbox',
      'status.next': 'Next',
      'status.doing': 'In progress',
      'status.review': 'Awaiting you',
      'status.done': 'Done',
      'status.paused': 'Paused',
      'autonomy.off': 'Not delegated',
      'autonomy.queued': 'Queued for next round',
      'autonomy.running': 'Working on it',
      'autonomy.waiting': 'Waiting for your choice',
      'autonomy.review': 'Ready for your review',
      'autonomy.paused': 'Autonomy paused',
      'noticeKind.reminder': 'Reminder',
      'noticeKind.tip': 'Tip',
      'noticeKind.overdue': 'Overdue',
      'noticeKind.due_soon': 'Due soon',
      'noticeKind.review': 'Review',
      'noticeKind.next_missing': 'Next-step tip',
      'noticeKind.stale': 'Stalled',
      'noticeKind.digest': 'Daily focus',
      'noticeKind.system': 'System note',
      'source.assistant': 'From the assistant',
      'source.user': 'From you',
      'source.rule': 'Automatic rule',
      'due.none': 'No due date',
      'due.today': 'Due today',
      'due.tomorrow': 'Due tomorrow',
      'due.yesterday': 'Was due yesterday',
      'due.overdue': '{n} days overdue',
      'due.date': 'Due {date}',
      'time.justNow': 'just now',
      'overview.focusKicker': 'FOCUS NOW',
      'overview.focusNext': 'Next step',
      'overview.focus.noNext': 'It still needs a next step. Open the task and add something you could start in ten minutes.',
      'overview.focus.view': 'View task',
      'overview.focus.ask': 'Ask the assistant about this',
      'overview.focus.autonomy': 'Let the assistant advance it',
      'overview.focus.autonomyOn': 'Assistant is on it',
      'overview.empty.title': 'Give your first goal somewhere to grow.',
      'overview.empty.body': 'You do not need to set up a system first. Write one task or simply talk to the assistant. Reminders, next steps and follow-through grow from the same workspace.',
      'overview.empty.new': 'Create your first task',
      'overview.empty.ask': 'Talk to the assistant',
      'overview.step1.title': 'Write one thing down',
      'overview.step1.body': 'One sentence is enough. Add a next step, due date or acceptance criteria later.',
      'overview.step2.title': 'Delegate when you want',
      'overview.step2.body': 'Hand a task to the assistant for proactive rounds, or just use reminders.',
      'overview.step3.title': 'You decide; it continues',
      'overview.step3.body': 'The assistant works only within your authorisation, budget and quiet hours. Completion is always yours to confirm.',
      'overview.banner.decision': '{n} decision(s) are waiting for you. The assistant continues once you choose.',
      'overview.banner.decisionCta': 'Open decisions',
      'overview.banner.paused': 'Autonomy is taking a break. Reminders you scheduled still arrive on time.',
      'overview.stats.label': 'Workspace overview',
      'overview.stats.doing': 'In progress',
      'overview.stats.review': 'Awaiting you',
      'overview.stats.decisions': 'Decisions open',
      'overview.stats.unread': 'Unread notices',
      'overview.stats.overdueHint': '{n} overdue',
      'overview.stats.autoHint': 'Today {used}/{max} proactive rounds',
      'overview.stats.quietHint': 'Quiet hours are on',
      'overview.stats.openHint': 'Open',
      'overview.next.title': 'Up next',
      'overview.next.empty': 'Nothing else is queued right now.',
      'overview.next.viewAll': 'All tasks',
      'overview.next.more': '{n} more to move · View all',
      'overview.activity.title': 'Assistant activity',
      'overview.activity.empty': 'Progress will be recorded here.',
      'overview.notices.title': 'Reminders and tips',
      'overview.notices.viewAll': 'View all',
      'overview.footer.local': 'Local first',
      'overview.footer.rule': 'Rule ticks spend no tokens',
      'overview.footer.you': 'You confirm completion',
      'tasks.title': 'Tasks',
      'tasks.subtitle': 'Every commitment has one home. Open a task to add its next step, inspect progress or hand it to the assistant.',
      'tasks.searchPlaceholder': 'Search tasks, next steps or tags…',
      'tasks.searchLabel': 'Search tasks',
      'tasks.new': 'New task',
      'tasks.filter.label': 'Filter by status',
      'tasks.filter.all': 'All',
      'tasks.empty.title': 'No tasks yet',
      'tasks.empty.body': 'Write down the thing that is still taking up space in your head. It does not have to be complete.',
      'tasks.noMatch.title': 'No matching tasks',
      'tasks.noMatch.body': 'Try a different keyword or filter.',
      'tasks.noMatch.clear': 'Clear filters',
      'tasks.open': 'Expand task details',
      'tasks.detail.outcome': 'Desired outcome',
      'tasks.detail.next': 'Next step',
      'tasks.detail.acceptance': 'Done when',
      'tasks.detail.notes': 'Notes',
      'tasks.detail.tags': 'Tags',
      'tasks.detail.empty': 'Not set',
      'tasks.detail.noNextShort': 'No next step yet',
      'tasks.lastProgress': 'Latest progress',
      'tasks.auto.title': 'Proactive advancement',
      'tasks.auto.rounds': '{used}/{max} rounds',
      'tasks.auto.off': 'Not delegated yet. Once authorised, the assistant advances it within budget and returns the result for your confirmation.',
      'tasks.auto.queued': 'Authorised. The next round starts automatically when budget and quiet hours allow.',
      'tasks.auto.running': 'The assistant is working in this round. A round that never reports back is paused automatically.',
      'tasks.auto.waiting': 'The assistant is waiting for your decision. After you choose, it continues in a new round.',
      'tasks.auto.review': 'This round’s result is back for review. Confirming or sending it back never spends tokens by itself.',
      'tasks.auto.pausedBudget': 'The authorised round limit was reached. Grant a fresh set of rounds to continue.',
      'tasks.auto.pausedOther': 'Paused. No new round will start automatically. Resume, or stop this authorisation entirely.',
      'tasks.auto.start': 'Let the assistant advance it',
      'tasks.auto.resume': 'Resume advancing',
      'tasks.auto.renew': 'Authorise {n} more rounds',
      'tasks.auto.stop': 'Stop autonomy',
      'tasks.auto.runningUntil': 'This round’s lease ends {time}',
      'tasks.action.confirmDone': 'Confirm done',
      'tasks.action.reopen': 'Send back',
      'tasks.action.restore': 'Reopen',
      'tasks.action.complete': 'Mark done',
      'tasks.action.edit': 'Edit',
      'tasks.action.delete': 'Delete',
      'tasks.action.ask': 'Ask the assistant about this',
      'tasks.deleteConfirm': 'Delete “{title}”? Its open decisions and linked reminders will also close. This cannot be undone.',
      'tasks.form.createTitle': 'New task',
      'tasks.form.editTitle': 'Edit task',
      'tasks.form.createSub': 'Jot it down now. Add detail or hand it to the assistant whenever you like.',
      'tasks.form.editSub': 'Changes are written to the local ledger immediately.',
      'tasks.form.title': 'Title',
      'tasks.form.titlePh': 'One concrete thing to move forward',
      'tasks.form.outcome': 'Desired outcome',
      'tasks.form.outcomePh': 'What will exist when this is done?',
      'tasks.form.next': 'Next step',
      'tasks.form.nextPh': 'The smallest action you could start in 10–30 minutes',
      'tasks.form.acceptance': 'Done when',
      'tasks.form.acceptancePh': 'How will you know it is good? One to three criteria.',
      'tasks.form.priority': 'Priority',
      'tasks.form.due': 'Due date',
      'tasks.form.status': 'Status',
      'tasks.form.tags': 'Tags',
      'tasks.form.tagsPh': 'Comma separated, e.g. work, this week',
      'tasks.form.notes': 'Notes',
      'tasks.form.notesPh': 'Context, constraints or anything else worth remembering',
      'tasks.form.autonomy': 'Let the assistant advance this after creating it',
      'tasks.form.autonomyDesc': 'Uses model quota. Budget, round limits and quiet hours still apply, and you confirm completion.',
      'tasks.form.create': 'Create task',
      'tasks.form.save': 'Save changes',
      'tasks.form.titleError': 'Add a task title first.',
      'tasks.form.maxRounds': '{n} rounds',
      'notices.title': 'Reminders and tips',
      'notices.subtitle': 'Scheduled nudges, due-soon warnings and next-step tips meet here. Rule ticks run locally and never call a model.',
      'notices.new': 'New reminder',
      'notices.ackAll': 'Mark all read',
      'notices.unread': 'To handle',
      'notices.scheduled': 'Scheduled',
      'notices.read': 'Recently read',
      'notices.emptyTitle': 'Quiet in here',
      'notices.emptyBody': 'Write a reminder, or let a task approach its due date, become overdue or sit still for a while. A useful nudge will appear here.',
      'notices.emptyScheduled': 'Nothing waiting to fire.',
      'notices.ack': 'Got it',
      'notices.snooze': 'In 1 hour',
      'notices.cancelSchedule': 'Cancel',
      'notices.scheduledFor': 'Reminds you {time}',
      'notices.createdAt': 'Created {time}',
      'notices.linkedTask': 'View task',
      'notices.autoNote': 'Automatic tips move to read on their own once their condition disappears.',
      'notices.form.title': 'New reminder or tip',
      'notices.form.sub': 'Leave a timed reminder for yourself, or a note you want to see again.',
      'notices.form.kind': 'Kind',
      'notices.form.kindReminder': 'Reminder · tell me when it is time',
      'notices.form.kindTip': 'Tip · a note to future me',
      'notices.form.title': 'Title',
      'notices.form.titlePh': 'e.g. Confirm this before Friday',
      'notices.form.body': 'Details',
      'notices.form.bodyPh': 'Anything else worth telling yourself?',
      'notices.form.at': 'Remind at',
      'notices.form.atHint': 'Leave empty to show it immediately. Uses local time.',
      'notices.form.task': 'Related task',
      'notices.form.noTask': 'No task',
      'notices.form.save': 'Add',
      'decisions.title': 'Waiting for your call',
      'decisions.subtitle': 'When the assistant needs a choice, it stops here with context, options and trade-offs. You decide; it continues.',
      'decisions.open': 'Open',
      'decisions.history': 'Decided',
      'decisions.emptyTitle': 'Nothing needs your call right now',
      'decisions.emptyBody': 'When the assistant needs your choice, approval or missing information, it pauses and leaves the question here.',
      'decisions.context': 'Context',
      'decisions.optionHint': 'Choose an option, then submit it on the right.',
      'decisions.freePlaceholder': 'Write your answer or the missing information…',
      'decisions.submit': 'Submit choice',
      'decisions.linkTask': 'View task: {title}',
      'decisions.noTask': 'Standalone decision',
      'decisions.resolvedAnswer': 'Your call: {answer}',
      'decisions.resolvedTime': 'Decided {time}',
      'decisions.submitted': 'Submitted. The assistant can continue from its next round.',
      'assistant.title': 'Talk to your assistant',
      'assistant.subtitle': 'It reads and writes the same local ledger as your desktop mascot. Ask it to create tasks, shape a next step or set a reminder.',
      'assistant.emptyTitle': 'Start with one sentence',
      'assistant.emptyBody': 'No special format needed. Tell me what you want to move forward, where you feel stuck, or when you want to be reminded.',
      'assistant.starter1': 'Help me see what deserves my attention now',
      'assistant.starter2': 'Break this down into a next step I can finish in 10 minutes',
      'assistant.starter3': 'Give me one small suggestion I can act on today',
      'assistant.placeholder': 'Tell the assistant what you want to move forward…',
      'assistant.send': 'Send',
      'assistant.you': 'You',
      'assistant.thinking': 'The assistant is thinking…',
      'assistant.context': 'Talking about: {title}',
      'assistant.clearContext': 'Remove context',
      'assistant.note': 'Replies use the model selected in DSH and consume its quota. Markdown lists and emphasis are supported; automatic round prompts stay hidden while assistant replies are kept.',
      'assistant.formatLegend': 'Formatting: **bold takeaway** · ==highlight== · !!red risk!! · ~~done/struck~~ · ++green recommendation++ · `-` or `1.` lists.',
      'assistant.offline': 'The assistant session is not ready. Make sure the plugin is enabled, then refresh.',
      'assistant.ctrlEnter': 'Ctrl / ⌘ + Enter to send',
      'settings.title': 'Settings',
      'settings.subtitle': 'Make proactivity fit just right.',
      'settings.autopilot': 'Proactive advancement',
      'settings.mode': 'Current state',
      'settings.pauseHint': 'Pausing affects new automatic rounds only. Reminders you scheduled still arrive.',
      'settings.budget': 'Daily proactive round limit',
      'settings.cooldown': 'Minimum minutes between rounds',
      'settings.rounds': 'Default rounds per new authorisation',
      'settings.lease': 'Lease per round (minutes)',
      'settings.quiet': 'Quiet hours',
      'settings.quietEnable': 'Enable quiet hours',
      'settings.quietFrom': 'From',
      'settings.quietTo': 'to',
      'settings.quietHint': 'No new automatic round starts during quiet hours. Reminders still surface. Uses local time.',
      'settings.rules': 'Nudge rules',
      'settings.dueSoon': 'Hours ahead to flag due tasks',
      'settings.stale': 'Days without an update before stalled',
      'settings.digest': 'Create a daily focus notice',
      'settings.digestHour': 'Daily focus hour',
      'settings.digestHint': 'Uses the computer’s local time.',
      'settings.local': 'Local and private',
      'settings.workspace': 'Default workspace',
      'settings.console': 'Assistant session',
      'settings.session': 'Session ID',
      'settings.mascot': 'Desktop mascot',
      'settings.mascotDesc': 'Optional desktop companions: the original Little Sprout, the Datawhale whale and the original Lituan. It reads local state only; use the top button or the mascot launcher.',
      'settings.mascotPath': 'State file',
      'settings.privacy': 'The ledger lives in DSH’s local storage-domain. There is no telemetry and no external network call. The current DSH model is invoked only when you message or an authorised round runs.',
      'settings.footerNote': 'Settings are saved to the local ledger. Initial defaults come from plugin config.',
      'settings.save': 'Save settings',
      'settings.version': 'Version {version}',
      'settings.tick': 'Background tick every {seconds}s',
      'event.task_created': 'Created task “{title}”',
      'event.task_updated': 'Updated task “{title}”',
      'event.task_deleted': 'Deleted task “{title}”',
      'event.autonomy_enabled': 'Authorised up to {maxRounds} rounds for “{title}”',
      'event.autonomy_resumed': 'Resumed autonomy for “{title}”',
      'event.autonomy_stopped': 'Stopped autonomy for “{title}”',
      'event.round_started': '“{title}” started proactive round {round}/{maxRounds}',
      'event.round_completed': '“{title}” round {round} reported: {outcome}',
      'event.round_expired': '“{title}” round {round} timed out and paused',
      'event.round_wake_failed': '“{title}” could not wake for this round; requeued',
      'event.autonomy_budget_exhausted': '“{title}” used its round allowance and paused',
      'event.decision_requested': 'Needs your call: {title}',
      'event.decision_resolved': 'Decided: {title} → {answer}',
      'event.notice_created': 'New reminder “{title}”',
      'event.notice_read': 'Read “{title}”',
      'event.notice_snoozed': 'Snoozed “{title}”',
      'event.notice_due': 'Reminder due “{title}”',
      'event.notices_read_all': 'Marked all notices read',
      'event.mode_changed': 'Autonomy state updated',
      'event.settings_updated': 'Updated autonomy settings',
      'event.outcome.queued': 'more rounds needed',
      'event.outcome.waiting': 'waiting for your choice',
      'event.outcome.review': 'ready for your review',
      'event.outcome.paused': 'paused',
      'tab.brief': 'Briefs',
      'draft.title': 'Turn a sentence into a task draft',
      'draft.badge': 'AI assist',
      'draft.desc': 'Describe what you want to move forward in plain language. The assistant organises a title, outcome, next step, done-when criteria, priority, due date, tags and notes. It only fills a draft — it never creates the task for you.',
      'draft.placeholder': 'e.g. Before next Wednesday, turn this into a one-page plan with three priorities that I can share with the team…',
      'draft.button': 'Draft this task for me',
      'draft.working': 'Drafting…',
      'draft.note': 'Uses DSH’s current default model, only once when you click. Review the draft before creating the task.',
      'draft.empty': 'Write a sentence about what you want to move forward first.',
      'draft.failed': 'That draft did not come back. Check the model setup and try again.',
      'draft.ready': 'The draft is filled in below. Review and edit it before creating the task.',
      'draft.partial': 'Draft filled in. Your description did not mention: {fields}. Review and fill those in before creating.',
      'mascot.start': 'Start mascot',
      'mascot.stop': 'Stop mascot',
      'mascot.startTitle': 'Start the desktop mascot',
      'mascot.stopTitle': 'Stop the desktop mascot',
      'settings.mascotTheme': 'Mascot character',
      'settings.mascotThemeSprout': 'Little Sprout (original)',
      'settings.mascotThemeDatawhale': 'Datawhale whale',
      'settings.mascotThemeLituan': 'Lituan (pixel original)',
      'settings.mascotThemeHint': 'Save to apply. If the mascot is running, it will restart with the new character. The top button starts or stops it at any time.',
      'settings.mascotRunning': 'Running',
      'settings.mascotStopped': 'Stopped',
      'settings.mascotDatawhaleNote': 'The Datawhale name and character belong to their respective rights holder. This redraw is based on the supplied reference and is intended for private or otherwise authorised use.',
      'settings.mascotLituanNote': 'Lituan is an original pixel-art star bunny: honey-apricot fur, strawberry-tipped long ears, a mint star clip and cream belly. All 32 frames are drawn pixel by pixel; no existing character silhouette, palette or emblem is reused.',
      'brief.title': 'Briefs and quadrants',
      'brief.subtitle': 'Today’s next steps, this week’s rhythm and the importance–urgency mix are calculated live from the same local ledger. No model is called.',
      'brief.viewLabel': 'Brief view',
      'brief.daily': 'Today',
      'brief.weekly': 'This week',
      'brief.quadrants': 'Quadrants',
      'brief.count': '{n} item(s)',
      'brief.daily.actionable': 'Actionable',
      'brief.daily.overdue': 'Overdue',
      'brief.daily.review': 'Awaiting you',
      'brief.daily.decisions': 'Decisions open',
      'brief.daily.top': 'Do these next',
      'brief.daily.topHint': 'Ordered by priority, overdue state and due date',
      'brief.daily.topEmpty': 'No actionable next steps today.',
      'brief.daily.topEmptyHint': 'Create a task that is not done or paused, or check back later.',
      'brief.daily.attention': 'Worth a look',
      'brief.daily.attentionHint': 'Clear these risks before pushing the next step.',
      'brief.daily.overdueTitle': 'Overdue',
      'brief.daily.overdueEmpty': 'Nothing is overdue.',
      'brief.daily.reviewTitle': 'Awaiting your confirmation',
      'brief.daily.reviewEmpty': 'Nothing is waiting for your review.',
      'brief.daily.dueTodayTitle': 'Due today',
      'brief.daily.dueTodayEmpty': 'Nothing is due today.',
      'brief.daily.messages': '{d} open decisions · {u} unread notices',
      'brief.daily.messagesHint': 'Handle what needs your input or a quick look before the other tasks can move.',
      'brief.daily.openDecisions': 'Open decisions',
      'brief.daily.openNotices': 'Open notices',
      'brief.weekly.completed': 'Completed this week',
      'brief.weekly.due': 'Due this week',
      'brief.weekly.doing': 'In progress',
      'brief.weekly.overdue': 'Overdue',
      'brief.weekly.top': 'Push these first this week',
      'brief.weekly.distribution': 'Task status distribution',
      'brief.weekly.completedList': 'Completed this week',
      'brief.weekly.completedEmpty': 'Nothing has been completed this week yet.',
      'brief.weekly.dueList': 'Due this week',
      'brief.weekly.dueEmpty': 'No open task is due this week.',
      'brief.weekly.created': '{n} created this week',
      'brief.weekly.note': 'Aggregated from due dates, completion times and current status. Time tracking is not recorded, so no hours are shown.',
      'brief.weekly.range': '{start} — {end}',
      'brief.quadrant.important_urgent': 'Important & urgent',
      'brief.quadrant.important_not_urgent': 'Important, not urgent',
      'brief.quadrant.urgent_not_important': 'Urgent, not important',
      'brief.quadrant.not_important_not_urgent': 'Not important, not urgent',
      'brief.quadrant.hint.important_urgent': 'Do first',
      'brief.quadrant.hint.important_not_urgent': 'Schedule it',
      'brief.quadrant.hint.urgent_not_important': 'Handle or delegate',
      'brief.quadrant.hint.not_important_not_urgent': 'Park for later',
      'brief.quadrant.rule': 'Important = P0 or P1; urgent = overdue or due today. Paused and completed tasks stay out of the quadrants.',
      'brief.quadrant.empty': 'No tasks in this quadrant.',
      'brief.quadrant.more': '{n} more — view them on the Tasks tab',
      'brief.empty': 'There are no tasks to summarise yet. Create one first.',
      'brief.generated': 'Generated {time}',
      'brief.why.overdue': 'Overdue',
      'brief.why.due_today': 'Due today',
      'brief.why.p0': 'P0',
      'brief.why.p1': 'P1',
      'brief.why.doing': 'In progress',
      'brief.why.no_next_action': 'No next step',
      'error.NO_DEFAULT_MODEL': 'No default model is available. Choose one in DSH first.',
      'error.LLM_UNAVAILABLE': 'No model service is available right now.',
      'error.EMPTY_DESCRIPTION': 'Describe what you want to move forward first.',
      'error.DESCRIPTION_TOO_LONG': 'That description is too long. Trim it below 4,000 characters and try again.',
      'error.DRAFT_TIMEOUT': 'Drafting timed out. Try again in a moment.',
      'error.LLM_CALL_FAILED': 'The model is not available right now. Try again shortly.',
      'error.MASCOT_START_FAILED': 'Could not start the mascot. Make sure Python 3.9+ with Tkinter is installed, then try again.',
      'error.MASCOT_STOP_FAILED': 'The mascot did not stop. Try again in a moment.',
      'error.INVALID_SETTING': 'One of the settings is outside its allowed range.',
      'context.task': 'Task',
      'context.notice': 'Notice',
      'contextChat.title': 'Talk this through with the assistant',
      'contextChat.hint': 'Messages carry this task or notice into your dedicated assistant session. A model call happens only when you send.',
      'contextChat.empty': 'No conversation about this yet. Try a starter below, or just write your question.',
      'contextChat.pending': 'The assistant is thinking…',
      'contextChat.failed': 'Could not send. Try again in a moment.',
      'contextChat.open': 'Talk to assistant',
      'contextChat.hide': 'Hide conversation',
      'contextChat.placeholder': 'Ask the assistant… (Ctrl / ⌘ + Enter to send)',
      'contextChat.task1': 'What should I do next?',
      'contextChat.task2': 'What is still missing from this task?',
      'contextChat.task3': 'Split the next step into a 10-minute action',
      'contextChat.notice1': 'Why did this notice appear?',
      'contextChat.notice2': 'How should I handle it now?',
      'contextChat.notice3': 'Help me judge how urgent this is',
      'artifacts.title': 'Generated artifacts',
      'artifacts.round': 'Round {round}',
      'artifacts.open': 'Preview',
      'artifacts.modalTitle': 'Artifact preview',
      'artifacts.loading': 'Loading artifact…',
      'artifacts.loadFailed': 'Could not load the artifact',
      'artifacts.failed': 'Artifact operation failed',
      'artifacts.reload': 'Reload',
      'artifacts.preview': 'Preview',
      'artifacts.edit': 'Edit',
      'artifacts.viewMode': 'Preview or edit',
      'artifacts.editAria': 'Edit artifact content',
      'artifacts.saved': 'Saved',
      'artifacts.save': 'Save changes',
      'artifacts.truncated': 'This file is large, so only the first 400 KB is shown. Use the assistant to inspect the rest.',
      'artifacts.editableHint': 'Edit the text directly and save it at the same path.',
      'artifacts.assistantEditHint': 'You can also ask the assistant to analyse or modify this artifact in the workspace.',
      'artifacts.askTitle': 'Ask the assistant to change this artifact',
      'artifacts.askPlaceholder': 'e.g. compress the summary to five bullets and flag the risks…',
      'artifacts.askButton': 'Send to assistant',
      'artifacts.askHint': 'This switches to Assistant and continues the task conversation. The file is not overwritten directly.',
      'artifacts.tooLarge': 'This file is too large to preview here.',
      'artifacts.previewError': 'Could not preview this workbook: {detail}',
      'artifacts.notPreviewable': 'Preview is not available for this file type yet; ask the assistant to read or modify it.',
      'artifacts.sheetEmpty': 'This sheet has no visible content.',
      'artifacts.sheets': 'Sheets',
      'artifacts.xlsxHint': 'Read-only preview: first {rows} rows × {cols} columns of each sheet. Ask the assistant to change cells.',
      'artifacts.previewAlt': 'Artifact image preview',
      'artifacts.countShort': '{n} artifact(s)',
      'artifacts.pdfHint': 'PDF is previewed read-only by the built-in browser viewer. Ask the assistant to change its content.',
      'host.restartRequired': 'The plugin interface updated, but the running DSH Host is still on an older version. Fully quit and reopen DeepSeek Harness — refreshing the page is not enough.',
      'host.outdatedAction': 'This action needs a newer Host. Fully quit and reopen DeepSeek Harness, then try again.',
      'event.artifact_saved': 'Saved artifact changes: {name}',
      'error.ARTIFACT_MISSING': 'The artifact file is missing or was moved.',
      'error.ARTIFACT_NOT_FOUND': 'That artifact record could not be found.',
      'error.ARTIFACT_NOT_FILE': 'That artifact path is not a file.',
      'error.ARTIFACT_NOT_EDITABLE': 'This file type cannot be edited directly here. Ask the assistant to change it.',
      'error.ARTIFACT_CONFLICT': 'The file changed elsewhere. Reopen the preview before saving.',
      'error.CONTENT_TOO_LARGE': 'That content is too large. Inline editing is limited to 1 MB of text.',
      'error.ARTIFACT_SAVE_FAILED': 'Could not save. Try again in a moment.',
      'error.ARTIFACT_UNREADABLE': 'Could not read the artifact.',
      'update.check': 'Check for updates',
      'update.checking': 'Checking for updates…',
      'update.upToDate': 'Up to date · v{version}',
      'update.availableButLocal': 'v{version} is available; a local source install cannot self-update',
      'update.availableButUnmanaged': 'v{version} is available; reinstall from Plugins to enable direct updates',
      'update.applyTo': 'Update to v{version}',
      'update.applying': 'Updating…',
      'update.confirmTitle': 'Update Proactive Personal Agent',
      'update.confirmSub': 'Updates through DSH Plugin Manager',
      'update.currentLabel': 'Current',
      'update.releasedAt': 'Release: {time}',
      'update.releaseNotes': 'View release notes',
      'update.confirmBody': 'The update removes the old version and installs v{version}. Personal Agent will briefly disappear from the sidebar and reload. If installation fails, the previous version is restored.',
      'update.note': 'Tasks, reminders, decisions, artifacts and settings stay in the local ledger and are not deleted. After updating you may need to refresh or fully restart DSH when prompted.',
      'update.confirmButton': 'Update now',
      'update.cancel': 'Cancel',
      'update.doneTitle': 'Update complete',
      'update.doneBody': 'v{version} is installed. Personal Agent will reload; refresh the page if the panel does not return.',
      'update.restartTitle': 'New version installed — restart required',
      'update.restartBody': 'v{version} is installed. Fully quit and reopen DeepSeek Harness to load the new Host code.',
      'update.failedTitle': 'Update did not complete',
      'update.restored': 'The previous version was restored; your local data was not affected.',
      'update.restoreFailed': 'Restoring the previous version also failed. Reinstall it from the Plugins page.',
      'update.close': 'Done',
      'update.disabledClose': 'Updating — please wait…',
      'update.errorButUnmanaged': 'This is a local source install and cannot update directly. Reinstall from the Plugins page with the GitHub URL, or update the local checkout.',
      'error.UPDATE_CHECK_FAILED': 'Could not reach GitHub to check for updates. Try again shortly.',
      'error.NO_RELEASE_TAG': 'The repository has no usable release tag yet.',
      'error.INVALID_RELEASE': 'The update source returned invalid version information.',
      'error.PLUGIN_MANAGER_UNAVAILABLE': 'The DSH Host plugin manager is not available.',
      'error.NOT_MANAGED': 'This installation method cannot self-update. Reinstall from the DSH Plugins page using the GitHub URL.',
      'error.NOT_INSTALLED': 'The installed Personal Agent bundle could not be found.',
      'error.LOCAL_LINK': 'This is a linked local source checkout and cannot self-update. Update the checkout or install from the GitHub URL in Plugins.',
      'error.UPDATE_FAILED': 'Plugin Manager could not complete the update.',
      'error.UPDATE_NOT_AVAILABLE': 'There is no update to apply right now.',
    }

    function translated(t, key, vars) {
      const raw = t(key)
      if (typeof raw !== 'string' || raw === key) return null
      if (!vars) return raw
      return raw.replace(/\{(\w+)\}/g, function (match, name) {
        return vars[name] === undefined || vars[name] === null ? match : String(vars[name])
      })
    }

    function tx(t, key, vars) {
      return translated(t, key, vars) || key
    }

    function validMs(value) {
      const ms = typeof value === 'number' ? value : Date.parse(value || '')
      return Number.isFinite(ms) ? ms : null
    }

    function formatTime(value, withSeconds) {
      const ms = validMs(value)
      if (ms === null) return '—'
      const d = new Date(ms)
      const now = new Date()
      const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
      if (d.toDateString() === now.toDateString()) return hm
      const md = (d.getMonth() + 1) + '/' + d.getDate()
      if (d.getFullYear() === now.getFullYear()) return md + ' ' + hm
      return d.getFullYear() + '/' + md + ' ' + hm
    }

    function formatDateTime(value) {
      const ms = validMs(value)
      if (ms === null) return '—'
      const d = new Date(ms)
      return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    }

    function dateOnly(d) {
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
    }

    function parseDateKey(key) {
      if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return null
      const p = key.split('-').map(Number)
      const d = new Date(p[0], p[1] - 1, p[2], 12, 0, 0, 0)
      return isNaN(d.getTime()) ? null : d
    }

    function dayNumber(d) {
      return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)
    }

    function dueLabel(t, due) {
      if (!due) return tx(t, 'due.none')
      const d = parseDateKey(due)
      if (!d) return due
      const n = dayNumber(d) - dayNumber(new Date())
      if (n < -1) return tx(t, 'due.overdue', { n: Math.abs(n) })
      if (n === -1) return tx(t, 'due.yesterday')
      if (n === 0) return tx(t, 'due.today')
      if (n === 1) return tx(t, 'due.tomorrow')
      const date = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      return tx(t, 'due.date', { date: date })
    }

    function taskById(board, id) {
      if (!board || !id) return null
      for (let i = 0; i < board.tasks.length; i++) if (board.tasks[i].id === id) return board.tasks[i]
      return null
    }

    function outcomeLabel(t, outcome) {
      return translated(t, 'event.outcome.' + outcome) || outcome || '—'
    }

    function eventText(t, event) {
      const data = (event && event.data) || {}
      const type = event && event.type
      let vars = data
      if (type === 'round_completed') vars = Object.assign({}, data, { outcome: outcomeLabel(t, data.outcome) })
      if (type === 'mode_changed' || type === 'settings_updated') vars = {}
      const text = translated(t, 'event.' + type, vars)
      return text || (event && event.summary) || type || ''
    }

    function errorText(t, payload) {
      if (!payload) return tx(t, 'error.unknown')
      if (payload.code) {
        const mapped = translated(t, 'error.' + payload.code)
        if (mapped) return mapped
      }
      return payload.message || tx(t, 'error.unknown')
    }

    function fmtTimeLabel(t, value, fallback) {
      const ms = validMs(value)
      if (ms === null) return fallback || ''
      if (Date.now() - ms < 60000) return tx(t, 'time.justNow')
      return formatTime(ms)
    }

    function clientLang(t) {
      return t('tab.overview') === 'Overview' ? 'en' : 'zh'
    }

    function shortDateKey(key) {
      const d = parseDateKey(key)
      if (!d) return key || '—'
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    }

    // A small, dependency-free Markdown reader. It builds React elements
    // directly (never innerHTML), so assistant output cannot inject markup.
    // Besides GFM basics it recognises four high-signal emphasis styles:
    //   ==highlight==   !!red warning!!   ++green positive++   ~~done~~
    function parseMarkdown(source) {
      const text = String(source == null ? '' : source).replace(/\r\n?/g, '\n')
      const lines = text.split('\n')
      const blocks = []
      let i = 0
      const listMatch = function (line) { return line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/) }
      const tableSeparator = function (line) {
        return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line)
      }
      const splitRow = function (line) {
        let value = line.trim()
        if (value.startsWith('|')) value = value.slice(1)
        if (value.endsWith('|')) value = value.slice(0, -1)
        return value.split('|').map(function (cell) { return cell.trim() })
      }
      const blockStart = function (line) {
        return /^\s{0,3}(#{1,6})\s+/.test(line) || /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line) ||
          /^\s{0,3}>\s?/.test(line) || /^\s*```/.test(line) || Boolean(listMatch(line))
      }
      while (i < lines.length) {
        const line = lines[i]
        if (!line.trim()) { i += 1; continue }
        if (/^\s*```/.test(line)) {
          const lang = line.trim().slice(3).trim()
          const code = []
          i += 1
          while (i < lines.length && !/^\s*```/.test(lines[i])) { code.push(lines[i]); i += 1 }
          if (i < lines.length) i += 1
          blocks.push({ type: 'code', lang: lang, text: code.join('\n') })
          continue
        }
        const heading = line.match(/^\s{0,3}(#{1,6})\s+(.*)$/)
        if (heading) {
          blocks.push({ type: 'heading', level: heading[1].length, text: heading[2].replace(/\s+#+\s*$/, '').trim() })
          i += 1
          continue
        }
        if (/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) { blocks.push({ type: 'hr' }); i += 1; continue }
        if (/^\s{0,3}>\s?/.test(line)) {
          const quoted = []
          while (i < lines.length && /^\s{0,3}>\s?/.test(lines[i])) { quoted.push(lines[i].replace(/^\s{0,3}>\s?/, '')); i += 1 }
          blocks.push({ type: 'quote', text: quoted.join('\n') })
          continue
        }
        if (listMatch(line)) {
          const items = []
          while (i < lines.length) {
            const match = listMatch(lines[i])
            if (match) {
              items.push({
                depth: Math.min(4, Math.floor(match[1].replace(/\t/g, '  ').length / 2)),
                ordered: /^\d/.test(match[2]), marker: match[2], text: match[3],
              })
              i += 1
            } else if (lines[i].trim() && /^\s+/.test(lines[i]) && items.length) {
              items[items.length - 1].text += '\n' + lines[i].trim()
              i += 1
            } else break
          }
          blocks.push({ type: 'list', items: items })
          continue
        }
        if (line.includes('|') && i + 1 < lines.length && tableSeparator(lines[i + 1])) {
          const headers = splitRow(line)
          const rows = []
          i += 2
          while (i < lines.length && lines[i].trim() && lines[i].includes('|')) { rows.push(splitRow(lines[i])); i += 1 }
          blocks.push({ type: 'table', headers: headers, rows: rows })
          continue
        }
        const paragraph = [line]
        i += 1
        while (i < lines.length && lines[i].trim() && !blockStart(lines[i])) {
          if (lines[i].includes('|') && i + 1 < lines.length && tableSeparator(lines[i + 1])) break
          paragraph.push(lines[i])
          i += 1
        }
        blocks.push({ type: 'paragraph', text: paragraph.join('\n') })
      }
      return blocks
    }

    function parseInlineMarkdown(text) {
      const src = String(text == null ? '' : text)
      const nodes = []
      const pattern = /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(__[^_\n]+__)|(~~[^~\n]+~~)|(==[^=\n]+==)|(!![^!\n]+!!)|(\+\+[^+\n]+\+\+)|(\[[^\]\n]+\]\([^)\s]+\))|(\*[^*\n]+\*)|(_[^_\n]+_)/g
      let last = 0
      let match
      while ((match = pattern.exec(src))) {
        if (match.index > last) nodes.push({ type: 'text', text: src.slice(last, match.index) })
        const token = match[0]
        if (token[0] === '`') nodes.push({ type: 'code', text: token.slice(1, -1) })
        else if (token.startsWith('**') || token.startsWith('__')) nodes.push({ type: 'strong', text: token.slice(2, -2) })
        else if (token.startsWith('~~')) nodes.push({ type: 'del', text: token.slice(2, -2) })
        else if (token.startsWith('==')) nodes.push({ type: 'mark', text: token.slice(2, -2) })
        else if (token.startsWith('!!')) nodes.push({ type: 'danger', text: token.slice(2, -2) })
        else if (token.startsWith('++')) nodes.push({ type: 'good', text: token.slice(2, -2) })
        else if (token[0] === '[') {
          const parts = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
          const url = parts ? parts[2] : ''
          if (parts && /^(https?:\/\/|mailto:)/i.test(url)) nodes.push({ type: 'link', text: parts[1], url: url })
          else nodes.push({ type: 'text', text: token })
        } else nodes.push({ type: 'em', text: token.slice(1, -1) })
        last = pattern.lastIndex
      }
      if (last < src.length) nodes.push({ type: 'text', text: src.slice(last) })
      return nodes
    }

    function renderInlineMarkdown(text, keyPrefix) {
      const out = []
      const lines = String(text == null ? '' : text).split('\n')
      lines.forEach(function (line, lineIndex) {
        if (lineIndex) out.push(h('br', { key: keyPrefix + ':br:' + lineIndex }))
        out.push.apply(out, renderInlineTokens(parseInlineMarkdown(line), keyPrefix + ':' + lineIndex, 0))
      })
      return out
    }

    function renderInlineTokens(nodes, keyPrefix, depth) {
      const out = []
      nodes.forEach(function (node, index) {
        const key = keyPrefix + ':' + index
        if (node.type === 'text') { out.push(node.text); return }
        if (node.type === 'code') { out.push(h('code', { key: key, className: 'pa-md-code' }, node.text)); return }
        if (node.type === 'link') {
          out.push(h('a', { key: key, className: 'pa-md-link', href: node.url, target: '_blank', rel: 'noreferrer noopener' }, node.text))
          return
        }
        const children = depth < 2 ? renderInlineTokens(parseInlineMarkdown(node.text), key + ':n', depth + 1) : [node.text]
        if (node.type === 'strong') out.push(h('strong', { key: key }, children))
        else if (node.type === 'del') out.push(h('del', { key: key, className: 'pa-md-del' }, children))
        else if (node.type === 'mark') out.push(h('mark', { key: key, className: 'pa-md-mark' }, children))
        else if (node.type === 'danger') out.push(h('strong', { key: key, className: 'pa-md-danger' }, children))
        else if (node.type === 'good') out.push(h('strong', { key: key, className: 'pa-md-good' }, children))
        else if (node.type === 'em') out.push(h('em', { key: key }, children))
      })
      return out
    }

    function renderMarkdownBlocks(blocks) {
      return (blocks || []).map(function (block, blockIndex) {
        const key = 'md-' + blockIndex
        if (block.type === 'heading') {
          return h('h' + Math.max(3, Math.min(6, block.level + 2)), { key: key, className: 'pa-md-heading', 'data-level': String(block.level) }, renderInlineMarkdown(block.text, key))
        }
        if (block.type === 'paragraph') return h('p', { key: key, className: 'pa-md-p' }, renderInlineMarkdown(block.text, key))
        if (block.type === 'quote') return h('blockquote', { key: key, className: 'pa-md-quote' }, renderInlineMarkdown(block.text, key))
        if (block.type === 'code') return h('pre', { key: key, className: 'pa-md-pre' }, h('code', null, block.text))
        if (block.type === 'hr') return h('hr', { key: key, className: 'pa-md-hr' })
        if (block.type === 'list') {
          return h('ul', { key: key, className: 'pa-md-list' },
            block.items.map(function (item, itemIndex) {
              return h('li', { key: key + '-' + itemIndex, className: 'pa-md-li', 'data-ordered': item.ordered ? 'true' : 'false', style: { marginLeft: (item.depth * 13) + 'px' } },
                h('span', { className: 'pa-md-marker', 'aria-hidden': 'true' }, item.ordered ? item.marker : '•'),
                h('span', { className: 'pa-md-li-body' }, renderInlineMarkdown(item.text, key + '-' + itemIndex)))
            }))
        }
        if (block.type === 'table') {
          return h('div', { key: key, className: 'pa-md-table-wrap' },
            h('table', { className: 'pa-md-table' },
              h('thead', null, h('tr', null, block.headers.map(function (cell, index) { return h('th', { key: index }, renderInlineMarkdown(cell, key + '-h-' + index)) }))),
              block.rows.length ? h('tbody', null, block.rows.map(function (row, rIndex) {
                return h('tr', { key: rIndex }, row.map(function (cell, cIndex) { return h('td', { key: cIndex }, renderInlineMarkdown(cell, key + '-r-' + rIndex + '-' + cIndex)) }))
              })) : null))
        }
        return null
      })
    }

    function Markdown(props) {
      return h('div', { className: 'pa-markdown' + (props.className ? ' ' + props.className : '') },
        renderMarkdownBlocks(parseMarkdown(props.text)))
    }

    const ICONS = {
      plus: ['M12 5v14M5 12h14'],
      refresh: ['M20 7v5h-5M4 17v-5h5M19.2 12a7.2 7.2 0 0 0-12.3-5.1L4 9M4.8 12a7.2 7.2 0 0 0 12.3 5.1L20 15'],
      settings: ['M12 8.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2ZM19 12h2M3 12h2M12 3v2M12 19v2M16.9 7.1l1.4-1.4M5.7 18.3l1.4-1.4M16.9 16.9l1.4 1.4M5.7 5.7l1.4 1.4'],
      check: ['M4.5 12.5l5 5L20 6.5'],
      clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3.2 2'],
      bell: ['M18 8.5a6 6 0 0 0-12 0c0 6.5-2.5 7-2.5 8.5h17c0-1.5-2.5-2-2.5-8.5ZM10 21h4'],
      message: ['M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2V11.5a8.5 8.5 0 0 1 8.5-8.5h1.5a8.5 8.5 0 0 1 8.5 8.5Z'],
      arrowRight: ['M4 12h15M13 6l6 6-6 6'],
      pause: ['M8 5v14M16 5v14'],
      play: ['M8 5l11 7-11 7V5Z'],
      chevron: ['M6 9l6 6 6-6'],
      chevronRight: ['M9 6l6 6-6 6'],
      x: ['M6 6l12 12M18 6L6 18'],
      trash: ['M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5'],
      calendar: ['M4 6h16v15H4V6ZM8 3v5M16 3v5M4 11h16'],
      flag: ['M5 21V4M5 4h12l-2 5 2 5H5'],
      inbox: ['M4 4h16v16H4V4ZM4 14h5l1 3h4l1-3h5'],
      spark: ['M12 2.8l1.9 5.4 5.3 1.8-5.3 1.8-1.9 5.4-1.9-5.4L4.8 10l5.3-1.8L12 2.8ZM19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8L19 17Z'],
      edit: ['M4 20h4L19.5 8.5l-4-4L4 16v4ZM13 6l4 4'],
      send: ['M4 12l16-8-6 16-3-7-7-1Z'],
      search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16.2 16.2L21 21'],
      info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v5M12 8h.01'],
      calendarCheck: ['M4 6h16v15H4V6ZM8 3v5M16 3v5M8.5 14.5l2.3 2.3 4.5-5'],
      file: ['M6 2.8h8l4.2 4.2V21H6V2.8ZM14 2.8V7h4.2M8.6 12h6.8M8.6 15.4h6.8M8.6 18.8h4.2'],
      eye: ['M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6ZM12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Z'],
    }

    function Icon(props) {
      const size = props.size || 18
      const paths = ICONS[props.name] || ICONS.spark
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: props.strokeWidth || 1.75,
        strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': 'true', focusable: 'false', style: { display: 'block', flex: 'none' },
      }, paths.map(function (d, i) { return h('path', { key: i, d: d }) }))
    }

    function BrandGlyph(props) {
      const size = props.size || 42
      return h('svg', {
        className: props.className || '', width: size, height: size, viewBox: '0 0 64 64',
        fill: 'none', role: 'img', 'aria-label': props.label || 'Personal Agent',
        style: { display: 'block', flex: 'none' },
      },
        props.plain ? null : h('rect', { x: 1, y: 1, width: 62, height: 62, rx: 20, fill: '#DDF4EA' }),
        h('path', { d: 'M32 17.5c5.7-.5 10.8 2.7 12.5 8.1-6.6 1.3-11.3-1.8-12.5-8.1Z', fill: '#65C66D' }),
        h('path', { d: 'M31.5 26c.5-5 2.7-8.5 6.2-10.2.7 4.2-1.7 8-6.2 10.2Z', fill: '#4FAF64' }),
        h('path', { d: 'M32 51.5c-11 0-18-6.5-18-15.8 0-10 7.4-16.8 18-16.8s18 6.8 18 16.8c0 9.3-7 15.8-18 15.8Z', fill: '#7AD6B9' }),
        h('path', { d: 'M18.6 37.3c-4.6.8-7.7-1.3-8.2-4.5 3.9-.9 7.2.7 8.2 4.5ZM45.4 37.3c4.6.8 7.7-1.3 8.2-4.5-3.9-.9-7.2.7-8.2 4.5Z', fill: '#6AC9AB' }),
        h('ellipse', { cx: 32, cy: 43.4, rx: 13.2, ry: 8.2, fill: '#ECF9DC' }),
        h('circle', { cx: 24.4, cy: 34.8, r: 3, fill: '#17443D' }),
        h('circle', { cx: 39.6, cy: 34.8, r: 3, fill: '#17443D' }),
        h('circle', { cx: 25.3, cy: 33.8, r: 0.95, fill: '#FFFFFF' }),
        h('circle', { cx: 40.5, cy: 33.8, r: 0.95, fill: '#FFFFFF' }),
        h('circle', { cx: 17.1, cy: 40.4, r: 2.6, fill: '#FF9D91', opacity: 0.72 }),
        h('circle', { cx: 46.9, cy: 40.4, r: 2.6, fill: '#FF9D91', opacity: 0.72 }),
        h('path', { d: 'M29 40.2c1.4 2.3 4.6 2.3 6 0', stroke: '#1D5B51', strokeWidth: 2.2, strokeLinecap: 'round' }),
        h('path', { d: 'M29.5 55c.4-3.2 5-3.2 5.4 0', stroke: '#3FA98C', strokeWidth: 2.8, strokeLinecap: 'round' })
      )
    }

    function WhaleGlyph(props) {
      const size = props && props.size || 40
      return h('svg', {
        width: size, height: size, viewBox: '0 0 64 64', fill: 'none',
        role: 'img', 'aria-label': props && props.label || 'Datawhale whale',
        style: { display: 'block', flex: 'none' },
      },
        h('path', { d: 'M28 20c-5-4-4-10 1-9 3 .6 4 3 4 5 1-2 3-4 5-3 6 2 2 8-3 11l-7-4Z', fill: '#63B9E8' }),
        h('ellipse', { cx: 32, cy: 40, rx: 23, ry: 19, fill: '#79C7F2', stroke: '#2D5F8C', strokeWidth: 2.4 }),
        h('ellipse', { cx: 32, cy: 47, rx: 14.5, ry: 10.5, fill: '#EFFAFF' }),
        h('ellipse', { cx: 22, cy: 29, rx: 9, ry: 7, fill: '#A8DEFA' }),
        h('circle', { cx: 24, cy: 36, r: 2.8, fill: '#1C4366' }),
        h('circle', { cx: 40, cy: 36, r: 2.8, fill: '#1C4366' }),
        h('circle', { cx: 24.8, cy: 35.2, r: 0.9, fill: '#FFFFFF' }),
        h('circle', { cx: 40.8, cy: 35.2, r: 0.9, fill: '#FFFFFF' }),
        h('circle', { cx: 17.8, cy: 42, r: 2.4, fill: '#FF9CA0', opacity: 0.8 }),
        h('circle', { cx: 46.2, cy: 42, r: 2.4, fill: '#FF9CA0', opacity: 0.8 }),
        h('path', { d: 'M29 43c1.8 2.2 4.4 2.2 6.2 0', stroke: '#285578', strokeWidth: 2, strokeLinecap: 'round' }),
        h('ellipse', { cx: 11, cy: 43, rx: 6, ry: 4, fill: '#4F9ED1' }),
        h('ellipse', { cx: 53, cy: 43, rx: 6, ry: 4, fill: '#4F9ED1' })
      )
    }

    function LituanGlyph(props) {
      const size = props && props.size || 40
      return h('img', {
        src: LITUAN_ICON_DATA, width: size, height: Math.round(size * 138 / 132),
        alt: props && props.label || 'Lituan', draggable: false,
        style: { display: 'block', flex: 'none', imageRendering: 'pixelated', objectFit: 'contain' },
      })
    }

    function SidebarIcon(props) {
      const size = Number(props && props.size) || 16
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': 'true', focusable: 'false', style: { display: 'block' },
      },
        h('path', { d: 'M12 20.5c-4.2 0-6.9-2.8-6.9-6.5 0-4.1 2.8-7 6.9-7s6.9 2.9 6.9 7c0 3.7-2.7 6.5-6.9 6.5Z' }),
        h('path', { d: 'M12 7c.2-2.7 1.5-4.5 4-5.5' }),
        h('path', { d: 'M12.6 5.3c2.3-1.8 4.7-1.4 5.7-.3-1.7 1.8-3.7 2.1-5.7.3Z' }),
        h('circle', { cx: 9.4, cy: 13.4, r: 0.8, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 14.6, cy: 13.4, r: 0.8, fill: 'currentColor', stroke: 'none' }),
        h('path', { d: 'M10.2 16.2c1 .9 2.6.9 3.6 0' })
      )
    }

    function Spinner(props) {
      return h('span', { className: 'pa-spin', 'aria-hidden': 'true', style: { display: 'inline-flex' } },
        h(Icon, { name: 'refresh', size: props && props.size || 15 }))
    }

    function PriorityBadge(props) {
      return h('span', { className: 'pa-prio', 'data-prio': props.priority || 'p2' },
        String(props.priority || 'p2').toUpperCase())
    }

    function StatusPill(props) {
      return h('span', { className: 'pa-status', 'data-status': props.status || 'next' },
        tx(props.t, 'status.' + (props.status || 'next')))
    }

    function AutoTag(props) {
      const task = props.task
      const a = task.autonomy || {}
      if (!a.enabled) return null
      return h('span', { className: 'pa-auto-tag', 'data-state': a.state },
        h(Icon, { name: 'spark', size: 12 }), tx(props.t, 'autonomy.' + a.state))
    }

    function TaskDue(props) {
      if (!props.task.due) return null
      return h('span', {
        className: 'pa-due', 'data-overdue': props.task.overdue ? 'true' : 'false',
        'data-soon': props.task.dueSoon ? 'true' : 'false',
      }, h(Icon, { name: 'calendar', size: 12 }), dueLabel(props.t, props.task.due))
    }

    function ErrorBanner(props) {
      if (!props.error) return null
      return h('div', { className: 'pa-banner', 'data-tone': props.tone || 'error', role: props.tone === 'error' ? 'alert' : 'status' },
        h(Icon, { name: props.tone === 'error' ? 'info' : 'spark', size: 16 }),
        h('div', { className: 'pa-banner-text' }, props.error),
        props.onClose ? h('button', { type: 'button', className: 'pa-banner-close', onClick: props.onClose, 'aria-label': tx(props.t, 'common.close') }, h(Icon, { name: 'x', size: 15 })) : null)
    }

    function Modal(props) {
      const ref = useRef(null)
      useEffect(function () {
        const previous = document.activeElement
        const onKey = function (event) {
          if (event.key === 'Escape') {
            event.preventDefault()
            props.onClose()
            return
          }
          if (event.key !== 'Tab' || !ref.current) return
          const nodes = ref.current.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href]')
          if (!nodes.length) return
          const first = nodes[0]
          const last = nodes[nodes.length - 1]
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
        }
        window.addEventListener('keydown', onKey)
        const timer = setTimeout(function () {
          if (!ref.current) return
          const preferred = ref.current.querySelector('[data-autofocus="true"]')
          const fallback = ref.current.querySelector('input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled])')
          try { (preferred || fallback)?.focus() } catch (_) {}
        }, 30)
        return function () {
          clearTimeout(timer)
          window.removeEventListener('keydown', onKey)
          try { if (previous && previous.focus) previous.focus() } catch (_) {}
        }
      }, [])
      return h('div', {
        className: 'pa-modal-backdrop',
        onMouseDown: function (event) { if (event.target === event.currentTarget) props.onClose() },
      },
        h('div', { ref: ref, className: 'pa-modal' + (props.wide ? ' pa-modal-wide' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pa-modal-title' },
          h('div', { className: 'pa-modal-head' },
            h('div', null,
              h('h2', { id: 'pa-modal-title', className: 'pa-modal-title' }, props.title),
              props.subtitle ? h('p', { className: 'pa-modal-sub' }, props.subtitle) : null),
            h('button', { type: 'button', className: 'pa-btn pa-btn-quiet pa-icon-btn pa-modal-close', onClick: props.onClose, 'aria-label': tx(props.t, 'common.close') }, h(Icon, { name: 'x', size: 18 }))),
          h('div', { className: 'pa-modal-body' }, props.children)
        )
      )
    }

    function Field(props) {
      return h('label', { className: 'pa-field', 'data-span': props.span || undefined },
        h('span', { className: 'pa-field-label' }, props.label, props.optional ? h('span', { className: 'pa-muted' }, ' · ' + tx(props.t, 'common.optional')) : null),
        props.children,
        props.hint ? h('span', { className: 'pa-field-hint' }, props.hint) : null,
        props.error ? h('span', { className: 'pa-field-error', role: 'alert' }, props.error) : null)
    }

    function TaskForm(props) {
      const t = props.t
      const task = props.task || null
      const editing = Boolean(task)
      const [values, setValues] = useState(function () {
        return {
          title: task ? task.title : '',
          outcome: task ? (task.outcome || '') : '',
          nextAction: task ? (task.nextAction || '') : '',
          acceptance: task ? (task.acceptance || '') : '',
          priority: task ? task.priority : 'p2',
          due: task && task.due ? task.due : '',
          status: task ? task.status : 'next',
          tags: task ? (task.tags || []).join(', ') : '',
          notes: task ? (task.notes || '') : '',
        }
      })
      const [autonomy, setAutonomy] = useState(false)
      const [localError, setLocalError] = useState(null)
      const [promptText, setPromptText] = useState('')
      const [drafting, setDrafting] = useState(false)
      const [draftError, setDraftError] = useState(null)
      const [draftInfo, setDraftInfo] = useState(null)
      function set(key) {
        return function (event) { setValues(function (prev) { return Object.assign({}, prev, { [key]: event.target.value }) }) }
      }
      async function decompose() {
        const text = promptText.trim()
        if (!text) { setDraftError(tx(t, 'draft.empty')); return }
        setDrafting(true)
        setDraftError(null)
        setDraftInfo(null)
        const result = await props.runAction({ action: 'draft_task', text: text })
        setDrafting(false)
        if (!result) { setDraftError(tx(t, 'draft.failed')); return }
        const draft = result.draft || {}
        setValues(function (prev) {
          return Object.assign({}, prev, {
            title: draft.title || prev.title,
            outcome: draft.outcome || prev.outcome,
            nextAction: draft.nextAction || prev.nextAction,
            acceptance: draft.acceptance || prev.acceptance,
            priority: draft.priority || prev.priority,
            due: draft.due || prev.due,
            tags: draft.tags && draft.tags.length ? draft.tags.join(', ') : prev.tags,
            notes: draft.notes || prev.notes,
          })
        })
        const labels = {
          outcome: 'tasks.form.outcome', nextAction: 'tasks.form.next', acceptance: 'tasks.form.acceptance',
          priority: 'tasks.form.priority', due: 'tasks.form.due', tags: 'tasks.form.tags', notes: 'tasks.form.notes',
        }
        const missing = (result.missing || []).map(function (key) { return tx(t, labels[key] || key) })
        setDraftInfo(missing.length ? tx(t, 'draft.partial', { fields: missing.join('、') }) : tx(t, 'draft.ready'))
        setPromptText('')
      }
      async function submit(event) {
        event.preventDefault()
        if (!values.title.trim()) { setLocalError(tx(t, 'tasks.form.titleError')); return }
        setLocalError(null)
        const common = {
          title: values.title.trim(), outcome: values.outcome, nextAction: values.nextAction,
          acceptance: values.acceptance, priority: values.priority, due: values.due,
          tags: values.tags, notes: values.notes,
        }
        let result = null
        if (editing) {
          result = await props.runAction({ action: 'update_task', taskId: task.id, patch: Object.assign({}, common, { status: values.status }) })
        } else {
          result = await props.runAction({ action: 'create_task', draft: Object.assign({}, common, { status: 'next', autonomy: autonomy }) })
        }
        if (result) props.onClose()
      }
      const priorities = ['p0', 'p1', 'p2', 'p3']
      const statuses = ['inbox', 'next', 'doing', 'review', 'paused', 'done']
      const working = props.busy || drafting
      return h('form', { className: 'pa-form', onSubmit: submit, noValidate: true },
        !editing ? h('div', { className: 'pa-draft-box' },
          h('div', { className: 'pa-draft-head' },
            h('span', { className: 'pa-draft-title' }, h(Icon, { name: 'spark', size: 14 }), tx(t, 'draft.title')),
            h('span', { className: 'pa-draft-badge' }, tx(t, 'draft.badge'))),
          h('p', { className: 'pa-draft-desc' }, tx(t, 'draft.desc')),
          h('textarea', {
            className: 'pa-textarea pa-draft-input', value: promptText, rows: 2,
            onChange: function (event) { setPromptText(event.target.value) },
            placeholder: tx(t, 'draft.placeholder'), 'aria-label': tx(t, 'draft.title'),
            disabled: drafting, 'data-autofocus': 'true',
          }),
          h('div', { className: 'pa-draft-actions' },
            h('button', { type: 'button', className: 'pa-btn pa-btn-soft pa-btn-sm', disabled: working, onClick: function () { void decompose() } },
              drafting ? h(Spinner, { size: 14 }) : h(Icon, { name: 'spark', size: 14 }),
              drafting ? tx(t, 'draft.working') : tx(t, 'draft.button')),
            h('span', { className: 'pa-draft-note' }, tx(t, 'draft.note'))),
          draftError ? h('p', { className: 'pa-field-error', role: 'alert', style: { margin: 0 } }, draftError) : null,
          draftInfo ? h('p', { className: 'pa-draft-note pa-draft-success', role: 'status', style: { margin: 0 } }, draftInfo) : null
        ) : null,
        h('div', { className: 'pa-form-grid' },
          h(Field, { t: t, label: tx(t, 'tasks.form.title'), span: 2, error: localError },
            h('input', { className: 'pa-input', value: values.title, onChange: set('title'), placeholder: tx(t, 'tasks.form.titlePh'), maxLength: 240, 'data-autofocus': editing ? 'true' : undefined })),
          h(Field, { t: t, label: tx(t, 'tasks.form.outcome'), span: 2 },
            h('textarea', { className: 'pa-textarea', style: { minHeight: '62px' }, value: values.outcome, onChange: set('outcome'), placeholder: tx(t, 'tasks.form.outcomePh'), rows: 2 })),
          h(Field, { t: t, label: tx(t, 'tasks.form.next'), span: 2 },
            h('input', { className: 'pa-input', value: values.nextAction, onChange: set('nextAction'), placeholder: tx(t, 'tasks.form.nextPh'), maxLength: 1000 })),
          h(Field, { t: t, label: tx(t, 'tasks.form.acceptance'), span: 2 },
            h('textarea', { className: 'pa-textarea', style: { minHeight: '62px' }, value: values.acceptance, onChange: set('acceptance'), placeholder: tx(t, 'tasks.form.acceptancePh'), rows: 2 })),
          h(Field, { t: t, label: tx(t, 'tasks.form.priority') },
            h('select', { className: 'pa-select', value: values.priority, onChange: set('priority') },
              priorities.map(function (p) { return h('option', { key: p, value: p }, tx(t, 'priority.' + p)) }))),
          h(Field, { t: t, label: tx(t, 'tasks.form.due') },
            h('input', { className: 'pa-input', type: 'date', value: values.due, onChange: set('due') })),
          editing ? h(Field, { t: t, label: tx(t, 'tasks.form.status') },
            h('select', { className: 'pa-select', value: values.status, onChange: set('status') },
              statuses.map(function (s) { return h('option', { key: s, value: s }, tx(t, 'status.' + s)) }))) : null,
          h(Field, { t: t, label: tx(t, 'tasks.form.tags'), span: editing ? undefined : 2 },
            h('input', { className: 'pa-input', value: values.tags, onChange: set('tags'), placeholder: tx(t, 'tasks.form.tagsPh'), maxLength: 300 })),
          h(Field, { t: t, label: tx(t, 'tasks.form.notes'), span: 2 },
            h('textarea', { className: 'pa-textarea', value: values.notes, onChange: set('notes'), placeholder: tx(t, 'tasks.form.notesPh'), rows: 2 }))
        ),
        !editing ? h('label', { className: 'pa-check' },
          h('input', { type: 'checkbox', checked: autonomy, onChange: function (event) { setAutonomy(event.target.checked) } }),
          h('span', { className: 'pa-check-text' },
            h('span', { className: 'pa-check-title' }, tx(t, 'tasks.form.autonomy')),
            h('span', { className: 'pa-check-desc' }, tx(t, 'tasks.form.autonomyDesc')))) : null,
        h('div', { className: 'pa-form-actions' },
          h('button', { type: 'button', className: 'pa-btn', onClick: props.onClose, disabled: working }, tx(t, 'common.cancel')),
          h('button', { type: 'submit', className: 'pa-btn pa-btn-primary', disabled: working }, working ? tx(t, 'common.saving') : tx(t, editing ? 'tasks.form.save' : 'tasks.form.create')))
      )
    }

    function NoticeForm(props) {
      const t = props.t
      const [kind, setKind] = useState('reminder')
      const [title, setTitle] = useState('')
      const [body, setBody] = useState('')
      const [at, setAt] = useState('')
      const [taskId, setTaskId] = useState('')
      const [localError, setLocalError] = useState(null)
      async function submit(event) {
        event.preventDefault()
        if (!title.trim()) { setLocalError(tx(t, 'error.TITLE_REQUIRED')); return }
        let remindAt = null
        if (at) {
          const parsed = new Date(at)
          if (isNaN(parsed.getTime())) { setLocalError(tx(t, 'error.INVALID_REMIND_AT')); return }
          remindAt = parsed.toISOString()
        }
        setLocalError(null)
        const result = await props.runAction({
          action: 'create_notice', kind: kind, title: title.trim(), body: body, taskId: taskId || null, remindAt: remindAt,
        })
        if (result) props.onClose()
      }
      const tasks = (props.tasks || []).filter(function (task) { return task.status !== 'done' })
      return h('form', { className: 'pa-form', onSubmit: submit, noValidate: true },
        h(Field, { t: t, label: tx(t, 'notices.form.kind') },
          h('select', { className: 'pa-select', value: kind, onChange: function (event) { setKind(event.target.value) } },
            h('option', { value: 'reminder' }, tx(t, 'notices.form.kindReminder')),
            h('option', { value: 'tip' }, tx(t, 'notices.form.kindTip')))),
        h(Field, { t: t, label: tx(t, 'notices.form.title'), error: localError },
          h('input', { className: 'pa-input', value: title, onChange: function (event) { setTitle(event.target.value) }, placeholder: tx(t, 'notices.form.titlePh'), maxLength: 300, 'data-autofocus': 'true' })),
        h(Field, { t: t, label: tx(t, 'notices.form.body') },
          h('textarea', { className: 'pa-textarea', value: body, onChange: function (event) { setBody(event.target.value) }, placeholder: tx(t, 'notices.form.bodyPh'), rows: 3 })),
        h(Field, { t: t, label: tx(t, 'notices.form.at'), hint: tx(t, 'notices.form.atHint') },
          h('input', { className: 'pa-input', type: 'datetime-local', value: at, onChange: function (event) { setAt(event.target.value) } })),
        h(Field, { t: t, label: tx(t, 'notices.form.task') },
          h('select', { className: 'pa-select', value: taskId, onChange: function (event) { setTaskId(event.target.value) } },
            h('option', { value: '' }, tx(t, 'notices.form.noTask')),
            tasks.map(function (task) { return h('option', { key: task.id, value: task.id }, task.id + ' · ' + task.title) }))),
        h('div', { className: 'pa-form-actions' },
          h('button', { type: 'button', className: 'pa-btn', onClick: props.onClose, disabled: props.busy }, tx(t, 'common.cancel')),
          h('button', { type: 'submit', className: 'pa-btn pa-btn-primary', disabled: props.busy }, props.busy ? tx(t, 'common.saving') : tx(t, 'notices.form.save')))
      )
    }

    function SettingsModal(props) {
      const t = props.t
      const state = props.state
      const initial = state.settings || {}
      const [form, setForm] = useState(function () {
        const out = {}
        Object.keys(initial).forEach(function (key) { out[key] = initial[key] })
        if (!out.mascotTheme) out.mascotTheme = 'sprout'
        return out
      })
      function set(key) {
        return function (event) {
          const target = event.target
          setForm(function (prev) { return Object.assign({}, prev, { [key]: target.type === 'checkbox' ? target.checked : target.value }) })
        }
      }
      const numericKeys = ['maxWakesPerDay', 'cooldownMinutes', 'quietStartHour', 'quietEndHour', 'defaultMaxRounds', 'leaseMinutes', 'dueSoonHours', 'staleDays', 'digestHour']
      const boolKeys = ['quietHoursEnabled', 'digestEnabled']
      async function submit(event) {
        event.preventDefault()
        const patch = {}
        numericKeys.forEach(function (key) { patch[key] = Number(form[key]) })
        boolKeys.forEach(function (key) { patch[key] = Boolean(form[key]) })
        patch.mascotTheme = ['sprout', 'datawhale', 'lituan'].indexOf(form.mascotTheme) >= 0 ? form.mascotTheme : 'sprout'
        const result = await props.runAction({ action: 'update_settings', patch: patch, lang: clientLang(t) })
        if (result) props.onClose()
      }
      function selectTheme(theme) {
        setForm(function (prev) { return Object.assign({}, prev, { mascotTheme: theme }) })
      }
      function numberField(key, label) {
        return h(Field, { t: t, label: label },
          h('input', { className: 'pa-input', type: 'number', min: 0, step: 1, value: form[key] === undefined ? '' : form[key], onChange: set(key) }))
      }
      function hoursOptions() {
        const out = []
        for (let i = 0; i < 24; i++) out.push(h('option', { key: i, value: i }, String(i).padStart(2, '0') + ':00'))
        return out
      }
      const workspace = state.workspaceDir || '—'
      const sessionId = state.console && state.console.sessionId ? state.console.sessionId : '—'
      const mascotPath = state.mascotPath || '~/.personal-agent/mascot-state.json'
      return h('form', { className: 'pa-form', onSubmit: submit },
        h('section', { className: 'pa-modal-section' },
          h('h3', { className: 'pa-modal-section-title' }, h(Icon, { name: 'spark', size: 16 }), tx(t, 'settings.autopilot')),
          h('p', { className: 'pa-modal-section-desc' }, tx(t, 'settings.pauseHint')),
          h('div', { className: 'pa-settings-grid' },
            numberField('maxWakesPerDay', tx(t, 'settings.budget')),
            numberField('cooldownMinutes', tx(t, 'settings.cooldown')),
            numberField('defaultMaxRounds', tx(t, 'settings.rounds')),
            numberField('leaseMinutes', tx(t, 'settings.lease'))
          )
        ),
        h('section', { className: 'pa-modal-section' },
          h('h3', { className: 'pa-modal-section-title' }, h(Icon, { name: 'clock', size: 16 }), tx(t, 'settings.quiet')),
          h('label', { className: 'pa-check' },
            h('input', { type: 'checkbox', checked: Boolean(form.quietHoursEnabled), onChange: set('quietHoursEnabled') }),
            h('span', { className: 'pa-check-text' }, h('span', { className: 'pa-check-title' }, tx(t, 'settings.quietEnable')))),
          h('div', { className: 'pa-inline-fields' },
            h('span', { className: 'pa-inline-label' }, tx(t, 'settings.quietFrom')),
            h('select', { className: 'pa-select', value: form.quietStartHour, onChange: set('quietStartHour'), 'aria-label': tx(t, 'settings.quietFrom') }, hoursOptions()),
            h('span', { className: 'pa-inline-label' }, tx(t, 'settings.quietTo')),
            h('select', { className: 'pa-select', value: form.quietEndHour, onChange: set('quietEndHour'), 'aria-label': tx(t, 'settings.quietTo') }, hoursOptions())
          ),
          h('p', { className: 'pa-settings-note' }, tx(t, 'settings.quietHint'))
        ),
        h('section', { className: 'pa-modal-section' },
          h('h3', { className: 'pa-modal-section-title' }, h(Icon, { name: 'bell', size: 16 }), tx(t, 'settings.rules')),
          h('div', { className: 'pa-settings-grid' },
            numberField('dueSoonHours', tx(t, 'settings.dueSoon')),
            numberField('staleDays', tx(t, 'settings.stale')),
            numberField('digestHour', tx(t, 'settings.digestHour'))
          ),
          h('label', { className: 'pa-check' },
            h('input', { type: 'checkbox', checked: Boolean(form.digestEnabled), onChange: set('digestEnabled') }),
            h('span', { className: 'pa-check-text' }, h('span', { className: 'pa-check-title' }, tx(t, 'settings.digest')))),
          h('p', { className: 'pa-settings-note' }, tx(t, 'settings.digestHint'))
        ),
        h('section', { className: 'pa-modal-section' },
          h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '6px 10px' } },
            h('h3', { className: 'pa-modal-section-title' }, h(Icon, { name: 'spark', size: 16 }), tx(t, 'settings.mascot')),
            h('span', { className: 'pa-mascot-status', 'data-running': state.mascot && state.mascot.running ? 'true' : 'false' },
              tx(t, state.mascot && state.mascot.running ? 'settings.mascotRunning' : 'settings.mascotStopped'))),
          h('p', { className: 'pa-modal-section-desc' }, tx(t, 'settings.mascotDesc')),
          h('div', { className: 'pa-theme-grid', role: 'group', 'aria-label': tx(t, 'settings.mascotTheme') },
            ['sprout', 'datawhale', 'lituan'].map(function (theme) {
              return h('button', {
                key: theme, type: 'button', className: 'pa-theme-option',
                'aria-pressed': form.mascotTheme === theme ? 'true' : 'false',
                onClick: function () { selectTheme(theme) },
              },
                h('span', { className: 'pa-theme-art' },
                  theme === 'sprout'
                    ? h(BrandGlyph, { size: 38, label: '', plain: true })
                    : theme === 'datawhale'
                      ? h(WhaleGlyph, { size: 40, label: '' })
                      : h(LituanGlyph, { size: 40, label: '' })),
                h('span', { className: 'pa-theme-copy' },
                  h('span', { className: 'pa-theme-name' }, tx(t, theme === 'sprout' ? 'settings.mascotThemeSprout' : theme === 'datawhale' ? 'settings.mascotThemeDatawhale' : 'settings.mascotThemeLituan')),
                  h('span', { className: 'pa-theme-meta' }, theme === 'datawhale' ? 'Datawhale' : theme === 'lituan' ? 'Pixel art' : 'Personal Agent')))
            })
          ),
          h('p', { className: 'pa-settings-note' }, tx(t, 'settings.mascotThemeHint')),
          h('p', { className: 'pa-settings-note' }, tx(t, 'settings.mascotLituanNote')),
          h('p', { className: 'pa-settings-note' }, tx(t, 'settings.mascotDatawhaleNote'))
        ),
        h('section', { className: 'pa-modal-section' },
          h('h3', { className: 'pa-modal-section-title' }, h(Icon, { name: 'info', size: 16 }), tx(t, 'settings.local')),
          h('div', { className: 'pa-info-grid' },
            h('span', { className: 'pa-info-key' }, tx(t, 'settings.workspace')),
            h('span', { className: 'pa-info-val pa-mono' }, workspace),
            h('span', { className: 'pa-info-key' }, tx(t, 'settings.console')),
            h('span', { className: 'pa-info-val' }, tx(t, 'settings.session') + ': ', h('span', { className: 'pa-mono' }, sessionId)),
            h('span', { className: 'pa-info-key' }, tx(t, 'settings.mascotPath')),
            h('span', { className: 'pa-info-val pa-mono' }, mascotPath)
          ),
          h('p', { className: 'pa-settings-note' }, tx(t, 'settings.privacy')),
          h('p', { className: 'pa-settings-note' }, tx(t, 'settings.tick', { seconds: Math.max(1, Math.round((state.health && state.health.tickMs || 15000) / 1000)) }) + ' · ' + tx(t, 'settings.version', { version: VERSION }))
        ),
        h('div', { className: 'pa-form-actions' },
          h('span', { className: 'pa-settings-note', style: { marginRight: 'auto' } }, tx(t, 'settings.footerNote')),
          h('button', { type: 'button', className: 'pa-btn', onClick: props.onClose, disabled: props.busy }, tx(t, 'common.cancel')),
          h('button', { type: 'submit', className: 'pa-btn pa-btn-primary', disabled: props.busy }, props.busy ? tx(t, 'common.saving') : tx(t, 'settings.save')))
      )
    }

    function DetailField(props) {
      const empty = !props.value
      return h('div', { className: 'pa-detail-field', 'data-wide': props.wide ? 'true' : undefined },
        h('div', { className: 'pa-detail-label' }, props.icon ? h(Icon, { name: props.icon, size: 12 }) : null, props.label),
        h('p', { className: 'pa-detail-value', 'data-empty': empty ? 'true' : 'false' }, empty ? (props.empty || tx(props.t, 'tasks.detail.empty')) : props.value))
    }

    function threadMessages(messages, context) {
      if (!context || !Array.isArray(messages)) return []
      return messages.filter(function (message) {
        return message && message.context && message.context.kind === context.kind && message.context.id === context.id
      })
    }

    function messageContextLabel(t, context) {
      if (!context || !context.kind) return ''
      const kind = tx(t, 'context.' + context.kind)
      const id = context.id || ''
      const label = context.label && context.label !== id ? ' · ' + context.label : ''
      return kind + (id ? ' ' + id : '') + label
    }

    function ContextChat(props) {
      const t = props.t
      const context = props.context
      const messages = props.messages || []
      const [text, setText] = useState('')
      const [pending, setPending] = useState(false)
      const [error, setError] = useState(null)
      const waitingSeq = useRef(null)
      const lastSent = useRef('')
      const scrollRef = useRef(null)
      const starters = props.starters || []
      useEffect(function () {
        if (!pending || waitingSeq.current !== null) return
        const sent = lastSent.current
        if (!sent) return
        for (let i = messages.length - 1; i >= 0; i -= 1) {
          const message = messages[i]
          if (message.role === 'user' && message.text === sent) { waitingSeq.current = message.seq == null ? -1 : message.seq; break }
        }
      }, [messages, pending])
      useEffect(function () {
        if (!pending) return
        if (waitingSeq.current !== null && waitingSeq.current >= 0 && messages.some(function (message) {
          return message.role === 'assistant' && message.seq != null && message.seq > waitingSeq.current
        })) {
          waitingSeq.current = null
          setPending(false)
        }
      }, [messages, pending])
      useEffect(function () {
        if (!pending) return undefined
        const timer = setTimeout(function () { waitingSeq.current = null; setPending(false) }, 120000)
        return function () { clearTimeout(timer) }
      }, [pending])
      useEffect(function () {
        const el = scrollRef.current
        if (el) el.scrollTop = el.scrollHeight
      }, [messages.length, pending])
      async function send(value) {
        const trimmed = String(value == null ? text : value).trim()
        if (!trimmed || pending) return
        setError(null)
        waitingSeq.current = null
        lastSent.current = trimmed
        setPending(true)
        const result = await props.onSend(trimmed)
        if (!result) { setPending(false); setError(tx(t, 'contextChat.failed')) }
        else setText('')
      }
      function submit(event) {
        event.preventDefault()
        void send(text)
      }
      function keydown(event) {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
          event.preventDefault()
          void send(text)
        }
      }
      return h('section', { className: 'pa-context-chat', 'aria-label': tx(t, 'contextChat.title') },
        h('div', { className: 'pa-context-chat-head' },
          h('span', { className: 'pa-context-chat-title' }, h(Icon, { name: 'message', size: 14 }), tx(t, 'contextChat.title')),
          h('span', { className: 'pa-context-chat-hint' }, tx(t, 'contextChat.hint'))),
        h('div', { className: 'pa-context-chat-scroll', ref: scrollRef },
          messages.length ? messages.slice(-8).map(function (message) {
            return h('div', { key: 'ctx-' + message.seq, className: 'pa-context-msg', 'data-role': message.role },
              message.role === 'assistant'
                ? h('div', { className: 'pa-context-msg-bubble pa-md-content' }, h(Markdown, { text: message.text }))
                : h('div', { className: 'pa-context-msg-bubble' }, message.text))
          }) : h('p', { className: 'pa-context-empty' }, tx(t, 'contextChat.empty')),
          pending ? h('div', { className: 'pa-context-pending', role: 'status' }, h('span', { className: 'pa-thinking', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), tx(t, 'contextChat.pending')) : null),
        starters.length ? h('div', { className: 'pa-context-starters' },
          starters.map(function (starter) {
            return h('button', { key: starter, type: 'button', className: 'pa-context-starter', disabled: pending, onClick: function () { void send(tx(t, starter)) } }, tx(t, starter))
          })) : null,
        h('form', { className: 'pa-context-compose', onSubmit: submit },
          h('textarea', {
            className: 'pa-textarea pa-context-input', value: text, rows: 1, maxLength: 8000,
            onChange: function (event) { setText(event.target.value) }, onKeyDown: keydown,
            placeholder: tx(t, 'contextChat.placeholder'), 'aria-label': tx(t, 'contextChat.placeholder'),
            disabled: pending,
          }),
          h('button', { type: 'submit', className: 'pa-btn pa-btn-primary pa-btn-sm pa-context-send', disabled: pending || !text.trim(), title: tx(t, 'assistant.ctrlEnter'), 'aria-label': tx(t, 'assistant.send') },
            pending ? h(Spinner, { size: 14 }) : h(Icon, { name: 'send', size: 14 }))),
        error ? h('p', { className: 'pa-field-error', role: 'alert', style: { margin: 0 } }, error) : null)
    }

    function TaskArtifacts(props) {
      const t = props.t
      const artifacts = props.artifacts || []
      if (!artifacts.length) return null
      return h('section', { className: 'pa-artifacts' },
        h('div', { className: 'pa-artifacts-head' },
          h('div', { className: 'pa-section-label', style: { margin: 0 } }, h(Icon, { name: 'file', size: 14 }), tx(t, 'artifacts.title')),
          h('span', { className: 'pa-count' }, String(artifacts.length))),
        h('div', { className: 'pa-artifact-list' },
          artifacts.map(function (artifact) {
            return h('button', {
              key: artifact.key, type: 'button', className: 'pa-artifact',
              title: artifact.path, onClick: function () { props.onOpenArtifact(artifact) },
            },
              h('span', { className: 'pa-artifact-icon' }, h(Icon, { name: 'file', size: 15 })),
              h('span', { className: 'pa-artifact-copy' },
                h('span', { className: 'pa-artifact-name' }, artifact.name),
                h('span', { className: 'pa-artifact-meta' }, tx(t, 'artifacts.round', { round: artifact.round }))),
              h('span', { className: 'pa-artifact-open' }, h(Icon, { name: 'eye', size: 14 }), tx(t, 'artifacts.open')))
          })))
    }

    function formatBytes(value) {
      const n = Number(value) || 0
      if (n < 1024) return n + ' B'
      if (n < 1024 * 1024) return (n / 1024).toFixed(n < 10 * 1024 ? 1 : 0) + ' KB'
      return (n / (1024 * 1024)).toFixed(1) + ' MB'
    }

    function ArtifactModal(props) {
      const t = props.t
      const artifact = props.artifact
      const [data, setData] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState(null)
      const [mode, setMode] = useState('preview')
      const [draft, setDraft] = useState('')
      const [savedNote, setSavedNote] = useState(null)
      const [saving, setSaving] = useState(false)
      const [sheetIndex, setSheetIndex] = useState(0)
      const [askText, setAskText] = useState('')
      const [asking, setAsking] = useState(false)
      const [nonce, setNonce] = useState(0)

      async function artifactAction(payload) {
        try {
          const response = await fetch(ACTION_ROUTE, {
            method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' },
            body: JSON.stringify(payload),
          })
          let body = null
          try { body = await response.json() } catch (_) {}
          if (!response.ok || !body || body.ok !== true) {
            setError(errorText(t, body || { message: tx(t, 'artifacts.failed') }))
            return null
          }
          return body
        } catch (err) {
          setError(String(err && err.message ? err.message : err))
          return null
        }
      }

      useEffect(function () {
        let alive = true
        setLoading(true)
        setError(null)
        setData(null)
        setMode('preview')
        setSavedNote(null)
        setSheetIndex(0)
        artifactAction({ action: 'artifact_preview', taskId: artifact.taskId, runId: artifact.runId, index: artifact.index }).then(function (body) {
          if (!alive) return
          if (body && body.artifact) {
            setData(body.artifact)
            setDraft(body.artifact.text || '')
          } else if (alive) {
            setError(function (prev) { return prev || tx(t, 'artifacts.loadFailed') })
          }
          if (alive) setLoading(false)
        })
        return function () { alive = false }
      }, [artifact.taskId, artifact.runId, artifact.index, nonce])

      async function save() {
        if (!data || !data.editable || saving) return
        setSaving(true)
        setSavedNote(null)
        setError(null)
        const body = await artifactAction({
          action: 'artifact_save', taskId: artifact.taskId, runId: artifact.runId, index: artifact.index,
          content: draft, expectedMtimeMs: data.mtimeMs, expectedSize: data.size,
        })
        setSaving(false)
        if (!body) return
        setData(function (prev) { return Object.assign({}, prev, { size: body.size, mtimeMs: body.mtimeMs, text: draft }) })
        setSavedNote(tx(t, 'artifacts.saved'))
        if (props.onSaved) props.onSaved()
      }

      async function askModify(event) {
        event.preventDefault()
        const text = askText.trim()
        if (!text || asking) return
        setAsking(true)
        setError(null)
        const ok = await props.onAskModify(data || artifact, text)
        setAsking(false)
        if (ok) props.onClose()
      }

      let body = null
      if (loading) {
        body = h('div', { className: 'pa-artifact-state', role: 'status' }, h(Spinner, { size: 17 }), tx(t, 'artifacts.loading'))
      } else if (!data) {
        body = h('div', { className: 'pa-artifact-state', role: 'alert' },
          h(Icon, { name: 'info', size: 22 }),
          h('p', null, error || tx(t, 'artifacts.loadFailed')),
          h('button', { type: 'button', className: 'pa-btn pa-btn-sm', onClick: function () { setNonce(function (n) { return n + 1 }) } }, h(Icon, { name: 'refresh', size: 13 }), tx(t, 'artifacts.reload')))
      } else {
        let preview = null
        const kind = data.kind
        if (data.preview === 'text') {
          if (mode === 'edit' && data.editable) {
            preview = h('textarea', {
              className: 'pa-textarea pa-artifact-editor', value: draft, rows: 16,
              onChange: function (event) { setDraft(event.target.value); setSavedNote(null); setError(null) }, 'aria-label': tx(t, 'artifacts.editAria'),
              spellCheck: false,
            })
          } else if (kind === 'markdown') {
            preview = h('div', { className: 'pa-artifact-markdown' }, h(Markdown, { text: data.text || '' }))
          } else {
            preview = h('pre', { className: 'pa-artifact-pre' }, data.text || '')
          }
        } else if (data.preview === 'xlsx') {
          const sheets = data.sheets || []
          const activeSheet = sheets[Math.min(sheetIndex, Math.max(0, sheets.length - 1))] || { rows: [], name: '', totalRows: 0, totalCols: 0 }
          preview = h('div', { className: 'pa-artifact-xlsx' },
            sheets.length > 1 ? h('div', { className: 'pa-artifact-sheet-tabs', role: 'tablist', 'aria-label': tx(t, 'artifacts.sheets') },
              sheets.map(function (sheet, index) {
                return h('button', { key: sheet.name + index, type: 'button', role: 'tab', 'aria-selected': index === sheetIndex ? 'true' : 'false', className: 'pa-artifact-sheet-tab', onClick: function () { setSheetIndex(index) } }, sheet.name)
              })) : sheets[0] ? h('div', { className: 'pa-artifact-sheet-name' }, sheets[0].name) : null,
            h('div', { className: 'pa-artifact-table-wrap' },
              activeSheet.rows.length ? h('table', { className: 'pa-artifact-table' },
                h('tbody', null, activeSheet.rows.map(function (row, rIndex) {
                  return h('tr', { key: 'r-' + rIndex }, row.map(function (cell, cIndex) {
                    return h('td', { key: 'c-' + cIndex, title: cell }, cell)
                  }))
                }))) : h('p', { className: 'pa-artifact-note' }, tx(t, 'artifacts.sheetEmpty'))),
            h('p', { className: 'pa-artifact-note' }, tx(t, 'artifacts.xlsxHint', { rows: XLSX_PREVIEW_ROWS, cols: XLSX_PREVIEW_COLS })))
        } else if (data.preview === 'pdf') {
          preview = h('div', { className: 'pa-artifact-pdf-wrap' },
            h('iframe', {
              className: 'pa-artifact-pdf', src: data.dataUrl, title: data.name || tx(t, 'artifacts.modalTitle'),
              'aria-label': data.name || tx(t, 'artifacts.modalTitle'),
            }),
            h('p', { className: 'pa-artifact-note', style: { padding: '7px 9px' } }, tx(t, 'artifacts.pdfHint')))
        } else if (data.preview === 'image') {
          preview = h('div', { className: 'pa-artifact-image-wrap' }, h('img', { className: 'pa-artifact-image', src: data.dataUrl, alt: data.name || tx(t, 'artifacts.previewAlt') }))
        } else if (data.preview === 'too-large') {
          preview = h('div', { className: 'pa-artifact-state' }, h(Icon, { name: 'info', size: 22 }), h('p', null, tx(t, 'artifacts.tooLarge')))
        } else if (data.preview === 'error') {
          preview = h('div', { className: 'pa-artifact-state' }, h(Icon, { name: 'info', size: 22 }), h('p', null, tx(t, 'artifacts.previewError', { detail: data.previewError || '—' })))
        } else {
          preview = h('div', { className: 'pa-artifact-state' }, h(Icon, { name: 'info', size: 22 }), h('p', null, tx(t, 'artifacts.notPreviewable')))
        }
        body = h(Fragment, null,
          h('div', { className: 'pa-artifact-meta' },
            h('span', { className: 'pa-artifact-meta-item' }, h(Icon, { name: 'file', size: 13 }), formatBytes(data.size)),
            data.addedAt ? h('span', { className: 'pa-artifact-meta-item' }, h(Icon, { name: 'clock', size: 13 }), formatDateTime(data.addedAt)) : null,
            h('span', { className: 'pa-artifact-meta-path pa-mono', title: data.path }, data.path || '')),
          h('div', { className: 'pa-artifact-viewbar' },
            h('div', { className: 'pa-artifact-mode', role: 'group', 'aria-label': tx(t, 'artifacts.viewMode') },
              h('button', { type: 'button', className: 'pa-brief-seg-btn', 'aria-pressed': mode === 'preview' ? 'true' : 'false', onClick: function () { setMode('preview') } }, tx(t, 'artifacts.preview')),
              data.editable ? h('button', { type: 'button', className: 'pa-brief-seg-btn', 'aria-pressed': mode === 'edit' ? 'true' : 'false', onClick: function () { setMode('edit') } }, tx(t, 'artifacts.edit')) : null),
            mode === 'edit' && data.editable ? h('div', { className: 'pa-artifact-save-row' },
              savedNote ? h('span', { className: 'pa-artifact-saved', role: 'status' }, h(Icon, { name: 'check', size: 13 }), savedNote) : null,
              h('button', { type: 'button', className: 'pa-btn pa-btn-primary pa-btn-sm', disabled: saving || draft === data.text, onClick: function () { void save() } }, saving ? h(Spinner, { size: 13 }) : h(Icon, { name: 'check', size: 13 }), saving ? tx(t, 'common.saving') : tx(t, 'artifacts.save'))) : null),
          data.truncated ? h('p', { className: 'pa-artifact-note' }, tx(t, 'artifacts.truncated')) : null,
          h('div', { className: 'pa-artifact-preview-body' }, preview),
          error ? h('div', { className: 'pa-artifact-error', role: 'alert' },
            h('span', null, error),
            h('button', { type: 'button', className: 'pa-btn pa-btn-sm', onClick: function () { setNonce(function (n) { return n + 1 }) } }, h(Icon, { name: 'refresh', size: 13 }), tx(t, 'artifacts.reload'))) : null,
          data.editable && mode === 'preview' ? h('p', { className: 'pa-artifact-note' }, tx(t, 'artifacts.editableHint')) : null,
          mode !== 'edit' || !data.editable ? h('p', { className: 'pa-artifact-note' }, tx(t, 'artifacts.assistantEditHint')) : null,
          h('form', { className: 'pa-artifact-ask', onSubmit: askModify },
            h('label', { className: 'pa-artifact-ask-label' }, h(Icon, { name: 'spark', size: 14 }), tx(t, 'artifacts.askTitle')),
            h('div', { className: 'pa-artifact-ask-row' },
              h('input', {
                className: 'pa-input pa-artifact-ask-input', value: askText, maxLength: 2000,
                onChange: function (event) { setAskText(event.target.value) },
                placeholder: tx(t, 'artifacts.askPlaceholder'), 'aria-label': tx(t, 'artifacts.askTitle'),
                disabled: asking,
              }),
              h('button', { type: 'submit', className: 'pa-btn pa-btn-soft pa-btn-sm', disabled: asking || !askText.trim() }, asking ? h(Spinner, { size: 13 }) : h(Icon, { name: 'message', size: 13 }), tx(t, 'artifacts.askButton'))),
            h('p', { className: 'pa-artifact-note' }, tx(t, 'artifacts.askHint')))
        )
      }
      return h('div', { className: 'pa-artifact-modal' }, body)
    }

    function TaskCard(props) {
      const task = props.task
      const t = props.t
      const expanded = props.expanded === true
      const busy = props.busy === true
      const a = task.autonomy || {}
      const auto = {
        enabled: Boolean(a.enabled), state: a.state || 'off', maxRounds: a.maxRounds || 1,
        roundsUsed: a.roundsUsed || 0, activeRun: a.activeRun || null, lastResult: a.lastResult || null,
      }
      const defaultRounds = props.defaultMaxRounds || 5
      let autoHint = tx(t, 'tasks.auto.off')
      if (auto.enabled) {
        if (auto.state === 'paused') autoHint = tx(t, auto.roundsUsed >= auto.maxRounds ? 'tasks.auto.pausedBudget' : 'tasks.auto.pausedOther')
        else autoHint = tx(t, 'tasks.auto.' + auto.state)
      }
      const pct = Math.max(0, Math.min(100, Math.round(auto.roundsUsed / Math.max(1, auto.maxRounds) * 100)))
      const taskContext = { kind: 'task', id: task.id, label: task.title }
      const taskMessages = threadMessages(props.messages, taskContext)
      const artifacts = props.artifacts || []
      async function act(payload) { return props.runAction(payload) }
      function onDelete() {
        if (window.confirm(tx(t, 'tasks.deleteConfirm', { title: task.title }))) void act({ action: 'delete_task', taskId: task.id })
      }
      const primaryButton = function (label, payload, iconName) {
        return h('button', { type: 'button', className: 'pa-btn pa-btn-soft pa-btn-sm', disabled: busy, onClick: function () { void act(payload) } },
          h(Icon, { name: iconName || 'spark', size: 13 }), label)
      }
      let autoActions = []
      if (!auto.enabled) {
        if (task.status !== 'done' && task.status !== 'review' && task.status !== 'paused') {
          autoActions.push(primaryButton(tx(t, 'tasks.auto.start'), { action: 'set_autonomy', taskId: task.id, enabled: true, maxRounds: defaultRounds }))
        }
      } else {
        if (auto.state === 'paused') {
          if (auto.roundsUsed >= auto.maxRounds) {
            autoActions.push(primaryButton(tx(t, 'tasks.auto.renew', { n: defaultRounds }), { action: 'set_autonomy', taskId: task.id, enabled: true, renew: true, maxRounds: defaultRounds }))
          } else {
            autoActions.push(primaryButton(tx(t, 'tasks.auto.resume'), { action: 'set_autonomy', taskId: task.id, enabled: true }))
          }
        }
        autoActions.push(h('button', { type: 'button', className: 'pa-btn pa-btn-quiet pa-btn-sm', disabled: busy, onClick: function () { void act({ action: 'set_autonomy', taskId: task.id, enabled: false }) } }, tx(t, 'tasks.auto.stop')))
      }
      let rightActions = []
      if (task.status === 'review') {
        rightActions.push(h('button', { type: 'button', className: 'pa-btn pa-btn-sm', disabled: busy, onClick: function () { void act({ action: 'reopen_task', taskId: task.id }) } }, tx(t, 'tasks.action.reopen')))
        rightActions.push(h('button', { type: 'button', className: 'pa-btn pa-btn-primary pa-btn-sm', disabled: busy, onClick: function () { void act({ action: 'complete_task', taskId: task.id }) } }, h(Icon, { name: 'check', size: 14 }), tx(t, 'tasks.action.confirmDone')))
      } else if (task.status === 'done' || task.status === 'paused') {
        rightActions.push(h('button', { type: 'button', className: 'pa-btn pa-btn-soft pa-btn-sm', disabled: busy, onClick: function () { void act({ action: 'reopen_task', taskId: task.id }) } }, h(Icon, { name: 'play', size: 13 }), tx(t, 'tasks.action.restore')))
      } else {
        rightActions.push(h('button', { type: 'button', className: 'pa-btn pa-btn-sm', disabled: busy, onClick: function () { void act({ action: 'complete_task', taskId: task.id }) } }, h(Icon, { name: 'check', size: 14 }), tx(t, 'tasks.action.complete')))
      }
      return h('article', { className: 'pa-task', 'data-open': expanded ? 'true' : 'false', 'data-status': task.status },
        h('button', {
          type: 'button', className: 'pa-task-toggle', onClick: props.onToggle,
          'aria-expanded': expanded ? 'true' : 'false',
        },
          h('span', { className: 'pa-task-leading' }, h(PriorityBadge, { priority: task.priority })),
          h('span', { className: 'pa-task-body' },
            h('span', { className: 'pa-task-title' }, task.title),
            h('span', { className: 'pa-task-sub' },
              h(StatusPill, { status: task.status, t: t }),
              h(TaskDue, { task: task, t: t }),
              h(AutoTag, { task: task, t: t }),
              artifacts.length ? h('span', { className: 'pa-artifact-badge' }, h(Icon, { name: 'file', size: 11 }), tx(t, 'artifacts.countShort', { n: artifacts.length })) : null,
              (task.tags || []).slice(0, 3).map(function (tag) { return h('span', { key: tag, className: 'pa-tag' }, tag) })
            ),
            h('span', { className: 'pa-task-next', 'data-empty': task.nextAction ? 'false' : 'true' },
              task.nextAction || tx(t, 'tasks.detail.noNextShort'))
          ),
          h('span', { className: 'pa-task-side' }, h('span', { className: 'pa-task-chevron' }, h(Icon, { name: 'chevron', size: 17 })))
        ),
        expanded ? h('div', { className: 'pa-task-detail' },
          task.lastProgress ? h('div', { className: 'pa-progress-note', style: { marginTop: '12px' } },
            h('strong', null, tx(t, 'tasks.lastProgress') + '：'), task.lastProgress) : null,
          h('div', { className: 'pa-detail-grid' },
            h(DetailField, { t: t, label: tx(t, 'tasks.detail.outcome'), value: task.outcome, icon: 'flag' }),
            h(DetailField, { t: t, label: tx(t, 'tasks.detail.acceptance'), value: task.acceptance, icon: 'calendarCheck' }),
            h(DetailField, { t: t, label: tx(t, 'tasks.detail.next'), value: task.nextAction, icon: 'arrowRight' }),
            h(DetailField, { t: t, label: tx(t, 'tasks.detail.notes'), value: task.notes, icon: 'edit' }),
            (task.tags || []).length ? h('div', { className: 'pa-detail-field', 'data-wide': 'true' },
              h('div', { className: 'pa-detail-label' }, tx(t, 'tasks.detail.tags')),
              h('div', { className: 'pa-tag-row' }, task.tags.map(function (tag) { return h('span', { key: tag, className: 'pa-tag' }, tag) }))) : null
          ),
          h(TaskArtifacts, { t: t, artifacts: artifacts, onOpenArtifact: props.onOpenArtifact }),
          h('div', { className: 'pa-autonomy-box' },
            h('div', { className: 'pa-autonomy-head' },
              h('span', { className: 'pa-autonomy-title' }, h(Icon, { name: 'spark', size: 14 }), tx(t, 'tasks.auto.title')),
              h(AutoTag, { task: task, t: t }),
              h('span', { className: 'pa-autonomy-spacer' }),
              auto.enabled ? h('span', { className: 'pa-muted', style: { fontSize: '11px' } }, tx(t, 'tasks.auto.rounds', { used: auto.roundsUsed, max: auto.maxRounds })) : null),
            h('p', { className: 'pa-autonomy-desc' }, autoHint),
            auto.activeRun ? h('p', { className: 'pa-autonomy-desc pa-muted' }, tx(t, 'tasks.auto.runningUntil', { time: formatTime(auto.activeRun.expiresAt) })) : null,
            auto.enabled ? h('div', { className: 'pa-progress-track', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': auto.maxRounds, 'aria-valuenow': auto.roundsUsed },
              h('span', { className: 'pa-progress-fill', style: { width: pct + '%' } })) : null,
            auto.enabled && auto.lastResult ? h('p', { className: 'pa-autonomy-desc' }, h('span', { className: 'pa-muted' }, tx(t, 'tasks.lastProgress') + '：'), auto.lastResult) : null,
            autoActions.length ? h('div', { className: 'pa-autonomy-actions' }, autoActions) : null
          ),
          h(ContextChat, {
            t: t, context: taskContext, messages: taskMessages,
            starters: ['contextChat.task1', 'contextChat.task2', 'contextChat.task3'],
            onSend: function (text) { return props.runAction({ action: 'ask_assistant', text: text, context: taskContext }) },
          }),
          h('div', { className: 'pa-task-footer' },
            h('div', { className: 'pa-task-footer-group' },
              h('button', { type: 'button', className: 'pa-btn pa-btn-quiet pa-btn-sm', disabled: busy, onClick: function () { props.onEdit(task) } }, h(Icon, { name: 'edit', size: 13 }), tx(t, 'tasks.action.edit')),
              h('button', { type: 'button', className: 'pa-btn pa-btn-quiet pa-btn-sm', disabled: busy, onClick: onDelete }, h(Icon, { name: 'trash', size: 13 }), tx(t, 'tasks.action.delete'))
            ),
            h('div', { className: 'pa-task-footer-group' }, rightActions)
          )
        ) : null
      )
    }

    function EmptyWelcome(props) {
      const t = props.t
      return h('section', { className: 'pa-hero-empty' },
        h('div', { className: 'pa-float' }, h(BrandGlyph, { size: 78, label: tx(t, 'brand.title') })),
        h('h2', null, tx(t, 'overview.empty.title')),
        h('p', null, tx(t, 'overview.empty.body')),
        h('div', { className: 'pa-empty-actions' },
          h('button', { type: 'button', className: 'pa-btn pa-btn-primary pa-btn-lg', onClick: props.onNewTask }, h(Icon, { name: 'plus', size: 16 }), tx(t, 'overview.empty.new')),
          h('button', { type: 'button', className: 'pa-btn pa-btn-lg', onClick: function () { props.onTab('assistant') } }, h(Icon, { name: 'message', size: 16 }), tx(t, 'overview.empty.ask'))
        ),
        h('div', { className: 'pa-hero-steps' },
          [1, 2, 3].map(function (n) {
            return h('div', { key: n, className: 'pa-hero-step' },
              h('div', { className: 'pa-step-head' }, h('span', { className: 'pa-step-num' }, String(n)), tx(t, 'overview.step' + n + '.title')),
              h('p', null, tx(t, 'overview.step' + n + '.body')))
          })
        )
      )
    }

    function Overview(props) {
      const t = props.t
      const state = props.state
      const counts = state.counts || {}
      const focus = state.focus
      if (!counts.total) return h(EmptyWelcome, { t: t, onNewTask: props.onNewTask, onTab: props.onTab })
      const activeTasks = state.tasks.filter(function (task) {
        return task.status !== 'done' && task.status !== 'paused' && (!focus || task.id !== focus.id)
      })
      const more = activeTasks.slice(0, 4)
      const unread = state.notices.filter(function (notice) { return notice.status === 'unread' }).slice(0, 3)
      const recentEvents = (state.events || []).slice(0, 5)
      const budget = state.budget || {}
      async function startFocusAuto() {
        if (!focus || (focus.autonomy && focus.autonomy.enabled)) return
        await props.runAction({ action: 'set_autonomy', taskId: focus.id, enabled: true, maxRounds: (state.settings || {}).defaultMaxRounds || 5 })
      }
      const stats = [
        { key: 'doing', label: tx(t, 'overview.stats.doing'), value: counts.byStatus ? counts.byStatus.doing : 0, tone: 'accent', hint: counts.overdue ? tx(t, 'overview.stats.overdueHint', { n: counts.overdue }) : tx(t, 'overview.stats.autoHint', { used: budget.wakesUsedToday || 0, max: budget.maxWakesPerDay || 0 }), tab: 'tasks' },
        { key: 'review', label: tx(t, 'overview.stats.review'), value: counts.byStatus ? counts.byStatus.review : 0, tone: 'warn', hint: tx(t, 'overview.stats.openHint'), tab: 'tasks' },
        { key: 'decisions', label: tx(t, 'overview.stats.decisions'), value: counts.openDecisions || 0, tone: counts.openDecisions ? 'warn' : 'default', hint: tx(t, 'overview.stats.openHint'), tab: 'decisions' },
        { key: 'unread', label: tx(t, 'overview.stats.unread'), value: counts.unread || 0, tone: counts.unread ? 'accent' : 'default', hint: budget.quietHoursActive ? tx(t, 'overview.stats.quietHint') : tx(t, 'overview.stats.openHint'), tab: 'notices' },
      ]
      return h(Fragment, null,
        counts.openDecisions > 0 ? h('div', { className: 'pa-banner', 'data-tone': 'info', role: 'status' },
          h(Icon, { name: 'flag', size: 16 }),
          h('div', { className: 'pa-banner-text' }, tx(t, 'overview.banner.decision', { n: counts.openDecisions })),
          h('button', { type: 'button', className: 'pa-link', onClick: function () { props.onTab('decisions') } }, tx(t, 'overview.banner.decisionCta'), h(Icon, { name: 'arrowRight', size: 14 }))) : null,
        state.mode === 'paused' ? h('div', { className: 'pa-banner', 'data-tone': 'info' },
          h(Icon, { name: 'pause', size: 15 }), h('div', { className: 'pa-banner-text' }, tx(t, 'overview.banner.paused')),
          h('button', { type: 'button', className: 'pa-link', onClick: props.onResume }, tx(t, 'header.resume'))) : null,
        focus ? h('section', { className: 'pa-focus', 'aria-labelledby': 'pa-focus-title' },
          h('div', { className: 'pa-focus-copy' },
            h('span', { className: 'pa-eyebrow pa-focus-kicker' }, tx(t, 'overview.focusKicker')),
            h('h2', { className: 'pa-focus-title', id: 'pa-focus-title' },
              h(PriorityBadge, { priority: focus.priority }), h('span', null, focus.title)),
            h('p', { className: 'pa-focus-next', 'data-empty': focus.nextAction ? 'false' : 'true' },
              focus.nextAction || tx(t, 'overview.focus.noNext')),
            h('div', { className: 'pa-meta-row' },
              h(StatusPill, { status: focus.status, t: t }), h(TaskDue, { task: focus, t: t }),
              h(AutoTag, { task: focus, t: t }),
              (focus.tags || []).slice(0, 2).map(function (tag) { return h('span', { key: tag, className: 'pa-tag' }, tag) })
            ),
            h('div', { className: 'pa-focus-actions' },
              h('button', { type: 'button', className: 'pa-btn pa-btn-primary', onClick: function () { props.onOpenTask(focus.id) } }, h(Icon, { name: 'arrowRight', size: 15 }), tx(t, 'overview.focus.view')),
              h('button', { type: 'button', className: 'pa-btn', onClick: function () { props.onAskTask(focus) } }, h(Icon, { name: 'message', size: 15 }), tx(t, 'overview.focus.ask')),
              focus.autonomy && focus.autonomy.enabled ? null : h('button', { type: 'button', className: 'pa-btn pa-btn-soft', disabled: props.busy, onClick: function () { void startFocusAuto() } }, h(Icon, { name: 'spark', size: 15 }), tx(t, 'overview.focus.autonomy'))
            )
          ),
          h('div', { className: 'pa-focus-art', 'aria-hidden': 'true' }, h('div', { className: 'pa-float' }, h(BrandGlyph, { size: 132, label: '', plain: true })))
        ) : null,
        h('div', { className: 'pa-stats', role: 'group', 'aria-label': tx(t, 'overview.stats.label') },
          stats.map(function (stat) {
            return h('button', { key: stat.key, type: 'button', className: 'pa-stat', 'data-tone': stat.tone, onClick: function () { props.onTab(stat.tab) } },
              h('span', { className: 'pa-stat-label' }, stat.label),
              h('span', { className: 'pa-stat-value' }, String(stat.value)),
              h('span', { className: 'pa-stat-hint' }, stat.hint))
          })
        ),
        h('div', { className: 'pa-two-col' },
          h('section', { className: 'pa-card pa-card-pad' },
            h('div', { className: 'pa-card-head' },
              h('h3', { className: 'pa-card-title' }, h(Icon, { name: 'inbox', size: 16 }), tx(t, 'overview.next.title')),
              h('button', { type: 'button', className: 'pa-link', onClick: function () { props.onTab('tasks') } }, tx(t, 'overview.next.viewAll'), h(Icon, { name: 'arrowRight', size: 13 }))),
            more.length ? h('div', { className: 'pa-queue' },
              more.map(function (task) {
                return h('button', { key: task.id, type: 'button', className: 'pa-queue-item', onClick: function () { props.onOpenTask(task.id) } },
                  h('span', { className: 'pa-task-leading' }, h(PriorityBadge, { priority: task.priority })),
                  h('span', { className: 'pa-queue-main' },
                    h('span', { className: 'pa-queue-title' }, task.title),
                    h('span', { className: 'pa-queue-next', 'data-empty': task.nextAction ? 'false' : 'true' }, task.nextAction || tx(t, 'tasks.detail.noNextShort'))),
                  h('span', { className: 'pa-queue-side' }, h(TaskDue, { task: task, t: t }))
                )
              }),
              activeTasks.length > 4 ? h('button', { type: 'button', className: 'pa-link', style: { marginTop: '8px' }, onClick: function () { props.onTab('tasks') } }, tx(t, 'overview.next.more', { n: activeTasks.length - 4 })) : null
            ) : h('p', { className: 'pa-empty-body', style: { margin: 0 } }, tx(t, 'overview.next.empty'))
          ),
          h('section', { className: 'pa-card pa-card-pad' },
            h('div', { className: 'pa-card-head' },
              h('h3', { className: 'pa-card-title' }, h(Icon, { name: 'spark', size: 16 }), tx(t, 'overview.activity.title'))),
            recentEvents.length ? h('ol', { className: 'pa-timeline' },
              recentEvents.map(function (event) {
                return h('li', { key: event.id, className: 'pa-timeline-item', 'data-actor': event.actor || 'system' },
                  h('span', { className: 'pa-timeline-dot', 'aria-hidden': 'true' }),
                  h('div', { className: 'pa-timeline-body' },
                    h('p', { className: 'pa-timeline-text' }, eventText(t, event)),
                    h('span', { className: 'pa-timeline-time' }, formatTime(event.ts))))
              })
            ) : h('p', { className: 'pa-empty-body', style: { margin: 0 } }, tx(t, 'overview.activity.empty'))
          )
        ),
        unread.length ? h('section', { className: 'pa-card pa-card-pad' },
          h('div', { className: 'pa-card-head' },
            h('h3', { className: 'pa-card-title' }, h(Icon, { name: 'bell', size: 16 }), tx(t, 'overview.notices.title')),
            h('button', { type: 'button', className: 'pa-link', onClick: function () { props.onTab('notices') } }, tx(t, 'overview.notices.viewAll'), h(Icon, { name: 'arrowRight', size: 13 }))),
          unread.map(function (notice) {
            return h('button', { key: notice.id, type: 'button', className: 'pa-mini-notice', onClick: function () { props.onTab('notices') } },
              h('span', { className: 'pa-mini-notice-glyph', 'data-kind': notice.kind }, h(Icon, { name: notice.kind === 'tip' ? 'spark' : notice.kind === 'digest' ? 'calendarCheck' : 'bell', size: 15 })),
              h('span', { className: 'pa-mini-notice-body' },
                h('span', { className: 'pa-mini-notice-title' }, notice.title),
                h('span', { className: 'pa-mini-notice-text' }, notice.body || tx(t, 'noticeKind.' + notice.kind))))
          })) : null,
        h('div', { className: 'pa-footer' },
          h('span', null, '● ' + tx(t, 'overview.footer.local')),
          h('span', { className: 'pa-footer-dot' }),
          h('span', null, tx(t, 'overview.footer.rule')),
          h('span', { className: 'pa-footer-dot' }),
          h('span', null, tx(t, 'overview.footer.you'))
        )
      )
    }

    function TasksTab(props) {
      const t = props.t
      const state = props.state
      const [filter, setFilter] = useState('all')
      const [query, setQuery] = useState('')
      useEffect(function () {
        if (props.revealSignal) { setFilter('all'); setQuery('') }
      }, [props.revealSignal])
      const all = state.tasks || []
      const filters = ['all', 'doing', 'review', 'next', 'inbox', 'paused', 'done']
      const counts = {}
      for (let i = 0; i < all.length; i++) counts[all[i].status] = (counts[all[i].status] || 0) + 1
      counts.all = all.length
      const needle = query.trim().toLowerCase()
      const filtered = all.filter(function (task) {
        if (filter !== 'all' && task.status !== filter) return false
        if (!needle) return true
        const hay = [task.id, task.title, task.nextAction || '', task.outcome || '', task.notes || '', (task.tags || []).join(' ')].join(' ').toLowerCase()
        return hay.indexOf(needle) >= 0
      })
      function clearFilters() { setFilter('all'); setQuery('') }
      const head = h('div', { className: 'pa-panel-head' },
        h('div', null,
          h('h2', { className: 'pa-panel-title' }, tx(t, 'tasks.title')),
          h('p', { className: 'pa-panel-sub' }, tx(t, 'tasks.subtitle'))),
        h('div', { className: 'pa-panel-actions' },
          h('button', { type: 'button', className: 'pa-btn pa-btn-primary', onClick: props.onNewTask }, h(Icon, { name: 'plus', size: 16 }), tx(t, 'tasks.new'))))
      if (!all.length) {
        return h('section', { className: 'pa-panel' }, head,
          h('div', { className: 'pa-empty' },
            h(Icon, { name: 'inbox', size: 29 }),
            h('h3', { className: 'pa-empty-title' }, tx(t, 'tasks.empty.title')),
            h('p', { className: 'pa-empty-body' }, tx(t, 'tasks.empty.body')),
            h('div', { className: 'pa-empty-actions' },
              h('button', { type: 'button', className: 'pa-btn pa-btn-primary', onClick: props.onNewTask }, h(Icon, { name: 'plus', size: 16 }), tx(t, 'tasks.new')))))
      }
      return h('section', { className: 'pa-panel' }, head,
        h('div', { className: 'pa-card pa-card-pad', style: { paddingBottom: '13px' } },
          h('div', { className: 'pa-toolbar' },
            h('div', { className: 'pa-search-wrap' },
              h('span', { className: 'pa-search-icon' }, h(Icon, { name: 'search', size: 16 })),
              h('input', {
                className: 'pa-input pa-search', value: query, onChange: function (event) { setQuery(event.target.value) },
                placeholder: tx(t, 'tasks.searchPlaceholder'), 'aria-label': tx(t, 'tasks.searchLabel'), type: 'search',
              })),
            h('div', { className: 'pa-filters', role: 'group', 'aria-label': tx(t, 'tasks.filter.label') },
              filters.map(function (status) {
                return h('button', {
                  key: status, type: 'button', className: 'pa-chip-btn', 'aria-pressed': filter === status ? 'true' : 'false',
                  onClick: function () { setFilter(status) },
                }, status === 'all' ? tx(t, 'tasks.filter.all') : tx(t, 'status.' + status),
                  h('span', { className: 'pa-chip-num' }, String(counts[status] || 0)))
              }))
          )),
        filtered.length ? h('div', { className: 'pa-task-list' },
          filtered.map(function (task) {
            return h(TaskCard, {
              key: task.id, task: task, t: t, busy: props.busy, runAction: props.runAction,
              expanded: props.selectedTaskId === task.id, onToggle: function () { props.onToggleTask(task.id) },
              onEdit: props.onEdit, onAsk: props.onAsk, defaultMaxRounds: state.settings ? state.settings.defaultMaxRounds : 5,
              messages: props.messages || [], artifacts: (state.taskArtifacts && state.taskArtifacts[task.id]) || [],
              onOpenArtifact: props.onOpenArtifact,
            })
          })
        ) : h('div', { className: 'pa-empty compact' },
          h(Icon, { name: 'search', size: 24 }),
          h('h3', { className: 'pa-empty-title' }, tx(t, 'tasks.noMatch.title')),
          h('p', { className: 'pa-empty-body' }, tx(t, 'tasks.noMatch.body')),
          h('div', { className: 'pa-empty-actions' },
            h('button', { type: 'button', className: 'pa-btn pa-btn-soft', onClick: clearFilters }, tx(t, 'tasks.noMatch.clear'))))
      )
    }

    function noticeGlyph(kind) {
      if (kind === 'tip') return 'spark'
      if (kind === 'digest') return 'calendarCheck'
      if (kind === 'stale' || kind === 'next_missing') return 'clock'
      return 'bell'
    }

    function NoticeCard(props) {
      const t = props.t
      const notice = props.notice
      const task = props.task
      const readOnly = props.readOnly === true
      const [chatOpen, setChatOpen] = useState(false)
      const noticeContext = { kind: 'notice', id: notice.id, label: notice.title }
      const noticeMessages = threadMessages(props.messages, noticeContext)
      return h('article', { className: 'pa-notice', 'data-status': notice.status, 'data-kind': notice.kind },
        h('span', { className: 'pa-notice-glyph', 'data-kind': notice.kind }, h(Icon, { name: noticeGlyph(notice.kind), size: 17 })),
        h('div', { className: 'pa-notice-body' },
          h('div', { className: 'pa-notice-top' },
            h('h4', { className: 'pa-notice-title' }, notice.title),
            h('span', { className: 'pa-tag' }, tx(t, 'noticeKind.' + notice.kind))),
          notice.body ? h('p', { className: 'pa-notice-text' }, notice.body) : null,
          h('div', { className: 'pa-notice-meta' },
            task ? h('button', { type: 'button', className: 'pa-link', onClick: function () { props.onOpenTask(task.id) } }, task.id + ' · ' + task.title) : null,
            h('span', null, tx(t, notice.status === 'scheduled' ? 'notices.scheduledFor' : 'notices.createdAt', {
              time: formatDateTime(notice.status === 'scheduled' ? notice.remindAt : notice.createdAt),
            })),
            h('span', null, tx(t, 'source.' + notice.source))),
          !readOnly && notice.status === 'unread' ? h('div', { className: 'pa-notice-actions' },
            h('button', { type: 'button', className: 'pa-btn pa-btn-soft pa-btn-sm', disabled: props.busy, onClick: function () { void props.runAction({ action: 'ack_notice', noticeId: notice.id }) } }, h(Icon, { name: 'check', size: 13 }), tx(t, 'notices.ack')),
            h('button', { type: 'button', className: 'pa-btn pa-btn-sm', disabled: props.busy, onClick: function () { void props.runAction({ action: 'snooze_notice', noticeId: notice.id, minutes: 60 }) } }, h(Icon, { name: 'clock', size: 13 }), tx(t, 'notices.snooze'))) : null,
          !readOnly && notice.status === 'scheduled' ? h('div', { className: 'pa-notice-actions' },
            h('button', { type: 'button', className: 'pa-btn pa-btn-quiet pa-btn-sm', disabled: props.busy, onClick: function () { void props.runAction({ action: 'ack_notice', noticeId: notice.id }) } }, h(Icon, { name: 'x', size: 13 }), tx(t, 'notices.cancelSchedule'))) : null,
          h('div', { className: 'pa-notice-actions' },
            h('button', {
              type: 'button', className: 'pa-btn pa-btn-quiet pa-btn-sm', 'aria-expanded': chatOpen ? 'true' : 'false',
              onClick: function () { setChatOpen(function (open) { return !open }) },
            }, h(Icon, { name: 'message', size: 14 }), tx(t, chatOpen ? 'contextChat.hide' : 'contextChat.open'))),
          chatOpen ? h(ContextChat, {
            t: t, context: noticeContext, messages: noticeMessages,
            starters: ['contextChat.notice1', 'contextChat.notice2', 'contextChat.notice3'],
            onSend: function (text) { return props.runAction({ action: 'ask_assistant', text: text, context: noticeContext }) },
          }) : null
        )
      )
    }

    function NoticesTab(props) {
      const t = props.t
      const state = props.state
      const notices = state.notices || []
      const unread = notices.filter(function (n) { return n.status === 'unread' })
      const scheduled = notices.filter(function (n) { return n.status === 'scheduled' })
      const read = notices.filter(function (n) { return n.status === 'read' }).slice(0, 20)
      const tasks = {}
      for (let i = 0; i < state.tasks.length; i++) tasks[state.tasks[i].id] = state.tasks[i]
      const head = h('div', { className: 'pa-panel-head' },
        h('div', null,
          h('h2', { className: 'pa-panel-title' }, tx(t, 'notices.title')),
          h('p', { className: 'pa-panel-sub' }, tx(t, 'notices.subtitle'))),
        h('div', { className: 'pa-panel-actions' },
          unread.length ? h('button', { type: 'button', className: 'pa-btn', disabled: props.busy, onClick: function () { void props.runAction({ action: 'ack_all_notices' }) } }, h(Icon, { name: 'check', size: 15 }), tx(t, 'notices.ackAll')) : null,
          h('button', { type: 'button', className: 'pa-btn pa-btn-primary', onClick: props.onNewNotice }, h(Icon, { name: 'plus', size: 16 }), tx(t, 'notices.new'))))
      if (!notices.length) {
        return h('section', { className: 'pa-panel' }, head,
          h('div', { className: 'pa-empty' },
            h(Icon, { name: 'bell', size: 28 }),
            h('h3', { className: 'pa-empty-title' }, tx(t, 'notices.emptyTitle')),
            h('p', { className: 'pa-empty-body' }, tx(t, 'notices.emptyBody')),
            h('div', { className: 'pa-empty-actions' },
              h('button', { type: 'button', className: 'pa-btn pa-btn-primary', onClick: props.onNewNotice }, h(Icon, { name: 'plus', size: 16 }), tx(t, 'notices.new')))))
      }
      const card = function (notice, readOnly) {
        return h(NoticeCard, { key: notice.id, notice: notice, task: notice.taskId ? tasks[notice.taskId] || null : null, t: t, busy: props.busy, runAction: props.runAction, onOpenTask: props.onOpenTask, readOnly: readOnly, messages: props.messages || [] })
      }
      return h('section', { className: 'pa-panel' }, head,
        unread.length ? h(Fragment, null,
          h('div', { className: 'pa-section-label' }, tx(t, 'notices.unread'), h('span', { className: 'pa-count' }, String(unread.length))),
          h('div', { className: 'pa-notice-list' }, unread.map(function (notice) { return card(notice, false) }))
        ) : h('div', { className: 'pa-empty compact' },
          h(Icon, { name: 'check', size: 24 }),
          h('h3', { className: 'pa-empty-title' }, tx(t, 'notices.unread') + ' · 0'),
          h('p', { className: 'pa-empty-body' }, tx(t, 'notices.autoNote'))),
        scheduled.length ? h(Fragment, null,
          h('div', { className: 'pa-section-label' }, tx(t, 'notices.scheduled'), h('span', { className: 'pa-count' }, String(scheduled.length))),
          h('div', { className: 'pa-notice-list' }, scheduled.map(function (notice) { return card(notice, false) }))
        ) : null,
        read.length ? h('details', { className: 'pa-read-group' },
          h('summary', null, tx(t, 'notices.read'), '（' + read.length + '）'),
          h('div', { className: 'pa-notice-list' }, read.map(function (notice) { return card(notice, true) }))
        ) : null
      )
    }

    function DecisionCard(props) {
      const t = props.t
      const decision = props.decision
      const [selected, setSelected] = useState(null)
      const [answer, setAnswer] = useState('')
      const hasOptions = decision.options && decision.options.length > 0
      async function submit(event) {
        event.preventDefault()
        if (hasOptions && !selected) return
        if (!hasOptions && !answer.trim()) return
        await props.runAction({ action: 'resolve_decision', decisionId: decision.id, optionId: hasOptions ? selected : undefined, text: hasOptions ? undefined : answer.trim() })
      }
      const canSubmit = hasOptions ? Boolean(selected) : Boolean(answer.trim())
      return h('form', { className: 'pa-decision', onSubmit: submit },
        h('h3', { className: 'pa-decision-title' }, decision.title),
        decision.context ? h('p', { className: 'pa-decision-context' }, decision.context) : null,
        h('div', { className: 'pa-decision-meta' },
          decision.taskId && props.task ? h('button', { type: 'button', className: 'pa-link', onClick: function () { props.onOpenTask(decision.taskId) } }, tx(t, 'decisions.linkTask', { title: props.task.title })) : h('span', null, tx(t, 'decisions.noTask')),
          h('span', null, decision.id),
          h('span', null, formatDateTime(decision.createdAt))),
        hasOptions ? h('div', { className: 'pa-options', role: 'radiogroup', 'aria-label': decision.title },
          decision.options.map(function (option) {
            const checked = selected === option.id
            return h('button', {
              key: option.id, type: 'button', className: 'pa-option', role: 'radio', 'aria-checked': checked ? 'true' : 'false',
              onClick: function () { setSelected(option.id) },
            },
              h('span', { className: 'pa-radio', 'aria-hidden': 'true' }),
              h('span', { className: 'pa-option-body' },
                h('span', { className: 'pa-option-label' }, option.id.toUpperCase() + ' · ' + option.label),
                option.detail ? h('span', { className: 'pa-option-detail' }, option.detail) : null))
          })) : h('label', { className: 'pa-field', style: { marginTop: '12px' } },
          h('span', { className: 'pa-field-label' }, tx(t, 'decisions.context')),
          h('textarea', { className: 'pa-textarea', value: answer, onChange: function (event) { setAnswer(event.target.value) }, placeholder: tx(t, 'decisions.freePlaceholder'), 'aria-label': tx(t, 'decisions.context'), rows: 3 })),
        h('div', { className: 'pa-decision-submit' },
          hasOptions ? h('span', { className: 'pa-decision-hint' }, tx(t, 'decisions.optionHint')) : null,
          h('button', { type: 'submit', className: 'pa-btn pa-btn-primary', disabled: props.busy || !canSubmit, style: { marginLeft: 'auto' } }, h(Icon, { name: 'check', size: 15 }), props.busy ? tx(t, 'common.saving') : tx(t, 'decisions.submit')))
      )
    }

    function DecisionsTab(props) {
      const t = props.t
      const state = props.state
      const decisions = state.decisions || []
      const open = decisions.filter(function (d) { return d.status === 'open' })
      const history = decisions.filter(function (d) { return d.status === 'resolved' }).slice(0, 20)
      const tasks = {}
      for (let i = 0; i < state.tasks.length; i++) tasks[state.tasks[i].id] = state.tasks[i]
      const head = h('div', { className: 'pa-panel-head' },
        h('div', null,
          h('h2', { className: 'pa-panel-title' }, tx(t, 'decisions.title')),
          h('p', { className: 'pa-panel-sub' }, tx(t, 'decisions.subtitle'))))
      return h('section', { className: 'pa-panel' }, head,
        open.length ? h('div', { className: 'pa-decision-list' },
          open.map(function (decision) {
            return h(DecisionCard, {
              key: decision.id, decision: decision, t: t, busy: props.busy, runAction: props.runAction,
              task: decision.taskId ? tasks[decision.taskId] || null : null, onOpenTask: props.onOpenTask,
            })
          })) : h('div', { className: 'pa-empty compact' },
          h(Icon, { name: 'flag', size: 27 }),
          h('h3', { className: 'pa-empty-title' }, tx(t, 'decisions.emptyTitle')),
          h('p', { className: 'pa-empty-body' }, tx(t, 'decisions.emptyBody'))),
        history.length ? h('section', { className: 'pa-card pa-card-pad' },
          h('div', { className: 'pa-card-head' }, h('h3', { className: 'pa-card-title' }, h(Icon, { name: 'check', size: 16 }), tx(t, 'decisions.history'))),
          h('ul', { className: 'pa-history-list' },
            history.map(function (decision) {
              return h('li', { key: decision.id, className: 'pa-history-item' },
                h('p', { className: 'pa-history-title' }, decision.title),
                h('div', { className: 'pa-history-answer' }, h(Icon, { name: 'check', size: 13 }), h('span', null, tx(t, 'decisions.resolvedAnswer', { answer: decision.answerText || '—' }))),
                h('span', { className: 'pa-history-time' }, decision.id + ' · ' + tx(t, 'decisions.resolvedTime', { time: formatDateTime(decision.resolvedAt) })))
            }))
        ) : null
      )
    }

    function briefWhyChips(t, whyList) {
      return h('span', { className: 'pa-brief-why' },
        (whyList || []).map(function (code) {
          const tone = code === 'overdue' ? 'bad' : ((code === 'due_today' || code === 'no_next_action') ? 'warn' : 'default')
          return h('span', { key: code, className: 'pa-tag', 'data-tone': tone }, tx(t, 'brief.why.' + code))
        }))
    }

    function BriefActionList(props) {
      const t = props.t
      const items = props.items || []
      if (!items.length) return null
      return h('ol', { className: 'pa-brief-action-list' },
        items.map(function (item, index) {
          return h('li', { key: item.id },
            h('button', { type: 'button', className: 'pa-brief-action', onClick: function () { props.onOpenTask(item.id) } },
              h('span', { className: 'pa-brief-rank' }, String(index + 1)),
              h('span', { className: 'pa-brief-action-body' },
                h('span', { className: 'pa-brief-action-title' },
                  h(PriorityBadge, { priority: item.priority }),
                  h('span', null, item.title),
                  briefWhyChips(t, item.why)),
                h('p', { className: 'pa-brief-action-next', 'data-empty': item.nextAction ? 'false' : 'true' },
                  item.nextAction || tx(t, 'tasks.detail.noNextShort'))),
              h('span', { className: 'pa-brief-action-due' }, item.due ? h(TaskDue, { task: item, t: t }) : null))
          )
        }))
    }

    function BriefTaskList(props) {
      const t = props.t
      const items = props.items || []
      if (!items.length) return h('p', { className: 'pa-empty-body', style: { margin: 0 } }, props.empty || tx(t, 'tasks.detail.empty'))
      return h('ul', { className: 'pa-brief-list' },
        items.slice(0, props.limit || 6).map(function (item) {
          return h('li', { key: item.id },
            h('button', { type: 'button', className: 'pa-brief-mini-task', onClick: function () { props.onOpenTask(item.id) } },
              h(PriorityBadge, { priority: item.priority }),
              h('span', { className: 'pa-brief-mini-title' }, item.title),
              item.due ? h('span', { className: 'pa-due', 'data-overdue': item.overdue ? 'true' : 'false' }, h(Icon, { name: 'calendar', size: 12 }), dueLabel(t, item.due)) : null))
        }))
    }

    function DailyBrief(props) {
      const t = props.t
      const d = props.daily
      const c = d.counts || {}
      const stats = [
        { label: tx(t, 'brief.daily.actionable'), value: c.actionable || 0, tone: 'accent' },
        { label: tx(t, 'brief.daily.overdue'), value: c.overdue || 0, tone: c.overdue ? 'bad' : 'default' },
        { label: tx(t, 'brief.daily.review'), value: c.review || 0, tone: c.review ? 'warn' : 'default' },
        { label: tx(t, 'brief.daily.decisions'), value: c.openDecisions || 0, tone: c.openDecisions ? 'warn' : 'default' },
      ]
      return h(Fragment, null,
        h('div', { className: 'pa-brief-stats' },
          stats.map(function (stat) { return h('div', { key: stat.label, className: 'pa-brief-stat', 'data-tone': stat.tone }, h('span', { className: 'pa-brief-stat-label' }, stat.label), h('span', { className: 'pa-brief-stat-value' }, String(stat.value))) })),
        h('p', { className: 'pa-brief-meta' }, h(Icon, { name: 'calendarCheck', size: 13 }), tx(t, 'brief.generated', { time: formatTime(props.generatedAt) }), h('span', null, '·'), d.date),
        h('section', { className: 'pa-card pa-card-pad' },
          h('div', { className: 'pa-card-head' },
            h('div', null,
              h('h3', { className: 'pa-card-title' }, h(Icon, { name: 'check', size: 16 }), tx(t, 'brief.daily.top')),
              h('p', { className: 'pa-brief-meta', style: { marginTop: '3px' } }, tx(t, 'brief.daily.topHint'))),
            h('span', { className: 'pa-brief-meta' }, tx(t, 'brief.count', { n: d.topActions.length }))),
          d.topActions.length ? h(BriefActionList, { items: d.topActions, t: t, onOpenTask: props.onOpenTask }) : h('div', { className: 'pa-empty compact' },
            h(Icon, { name: 'check', size: 24 }),
            h('h3', { className: 'pa-empty-title' }, tx(t, 'brief.daily.topEmpty')),
            h('p', { className: 'pa-empty-body' }, tx(t, 'brief.daily.topEmptyHint')))),
        h('div', { className: 'pa-two-col' },
          h('section', { className: 'pa-card pa-card-pad' },
            h('div', { className: 'pa-card-head' }, h('h3', { className: 'pa-card-title' }, h(Icon, { name: 'flag', size: 16 }), tx(t, 'brief.daily.attention'))),
            h('p', { className: 'pa-brief-meta', style: { marginBottom: '8px' } }, tx(t, 'brief.daily.attentionHint')),
            h('div', { style: { marginTop: '9px' } },
              h('p', { className: 'pa-section-label', style: { marginTop: 0 } }, tx(t, 'brief.daily.overdueTitle')),
              h(BriefTaskList, { items: d.overdue, t: t, onOpenTask: props.onOpenTask, empty: tx(t, 'brief.daily.overdueEmpty') })),
            h('div', { style: { marginTop: '12px' } },
              h('p', { className: 'pa-section-label', style: { marginTop: 0 } }, tx(t, 'brief.daily.reviewTitle')),
              h(BriefTaskList, { items: d.review, t: t, onOpenTask: props.onOpenTask, empty: tx(t, 'brief.daily.reviewEmpty') }))),
          h('section', { className: 'pa-card pa-card-pad' },
            h('div', { className: 'pa-card-head' }, h('h3', { className: 'pa-card-title' }, h(Icon, { name: 'message', size: 16 }), tx(t, 'brief.daily.messages', { d: c.openDecisions || 0, u: c.unread || 0 }))),
            h('p', { className: 'pa-empty-body', style: { margin: 0 } }, tx(t, 'brief.daily.messagesHint')),
            h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' } },
              h('button', { type: 'button', className: 'pa-btn pa-btn-soft pa-btn-sm', onClick: function () { props.onTab('decisions') } }, h(Icon, { name: 'flag', size: 13 }), tx(t, 'brief.daily.openDecisions')),
              h('button', { type: 'button', className: 'pa-btn pa-btn-sm', onClick: function () { props.onTab('notices') } }, h(Icon, { name: 'bell', size: 13 }), tx(t, 'brief.daily.openNotices')))))
      )
    }

    function WeeklyBrief(props) {
      const t = props.t
      const w = props.weekly
      const c = w.counts || {}
      const stats = [
        { label: tx(t, 'brief.weekly.completed'), value: c.completedThisWeek || 0, tone: 'good' },
        { label: tx(t, 'brief.weekly.due'), value: c.dueThisWeek || 0, tone: 'accent' },
        { label: tx(t, 'brief.weekly.doing'), value: c.doing || 0, tone: 'accent' },
        { label: tx(t, 'brief.weekly.overdue'), value: c.overdue || 0, tone: c.overdue ? 'bad' : 'default' },
      ]
      const statuses = ['doing', 'review', 'next', 'inbox', 'paused', 'done']
      const total = Math.max(1, c.total || 0)
      return h(Fragment, null,
        h('div', { className: 'pa-brief-stats' },
          stats.map(function (stat) { return h('div', { key: stat.label, className: 'pa-brief-stat', 'data-tone': stat.tone }, h('span', { className: 'pa-brief-stat-label' }, stat.label), h('span', { className: 'pa-brief-stat-value' }, String(stat.value))) })),
        h('p', { className: 'pa-brief-meta' }, h(Icon, { name: 'calendar', size: 13 }), tx(t, 'brief.weekly.range', { start: shortDateKey(w.weekStart), end: shortDateKey(w.weekEnd) }), h('span', null, '·'), tx(t, 'brief.weekly.created', { n: c.createdThisWeek || 0 })),
        h('section', { className: 'pa-card pa-card-pad' },
          h('div', { className: 'pa-card-head' }, h('h3', { className: 'pa-card-title' }, h(Icon, { name: 'spark', size: 16 }), tx(t, 'brief.weekly.top'))),
          w.topActions.length ? h(BriefActionList, { items: w.topActions, t: t, onOpenTask: props.onOpenTask }) : h('p', { className: 'pa-empty-body', style: { margin: 0 } }, tx(t, 'brief.daily.topEmpty'))),
        h('div', { className: 'pa-two-col' },
          h('section', { className: 'pa-card pa-card-pad' },
            h('div', { className: 'pa-card-head' }, h('h3', { className: 'pa-card-title' }, h(Icon, { name: 'inbox', size: 16 }), tx(t, 'brief.weekly.distribution'))),
            h('div', { className: 'pa-brief-bars' },
              statuses.map(function (status) {
                const count = w.byStatus ? (w.byStatus[status] || 0) : 0
                return h('div', { key: status, className: 'pa-brief-bar-row' },
                  h('span', null, tx(t, 'status.' + status)),
                  h('span', { className: 'pa-brief-bar-track' }, h('span', { className: 'pa-brief-bar-fill', style: { width: Math.round(count / total * 100) + '%' } })),
                  h('span', { className: 'pa-brief-bar-count' }, String(count)))
              }))),
          h('section', { className: 'pa-card pa-card-pad' },
            h('div', { className: 'pa-card-head' }, h('h3', { className: 'pa-card-title' }, h(Icon, { name: 'check', size: 16 }), tx(t, 'brief.weekly.completedList'))),
            h(BriefTaskList, { items: w.completedThisWeek, t: t, onOpenTask: props.onOpenTask, empty: tx(t, 'brief.weekly.completedEmpty'), limit: 8 }))),
        h('section', { className: 'pa-card pa-card-pad' },
          h('div', { className: 'pa-card-head' }, h('h3', { className: 'pa-card-title' }, h(Icon, { name: 'calendar', size: 16 }), tx(t, 'brief.weekly.dueList'))),
          h(BriefTaskList, { items: w.dueThisWeek, t: t, onOpenTask: props.onOpenTask, empty: tx(t, 'brief.weekly.dueEmpty'), limit: 8 })),
        h('p', { className: 'pa-brief-meta' }, h(Icon, { name: 'info', size: 13 }), tx(t, 'brief.weekly.note'))
      )
    }

    function QuadrantsView(props) {
      const t = props.t
      const q = props.quadrants
      return h(Fragment, null,
        h('p', { className: 'pa-brief-meta' }, h(Icon, { name: 'info', size: 13 }), tx(t, 'brief.quadrant.rule')),
        h('div', { className: 'pa-quadrant-grid' },
          (q.groups || []).map(function (group) {
            const all = group.tasks || []
            return h('section', { key: group.key, className: 'pa-quadrant', 'data-quadrant': group.key },
              h('div', { className: 'pa-quadrant-head' },
                h('div', null,
                  h('h3', { className: 'pa-quadrant-title' }, tx(t, 'brief.quadrant.' + group.key)),
                  h('p', { className: 'pa-quadrant-hint' }, tx(t, 'brief.quadrant.hint.' + group.key))),
                h('span', { className: 'pa-quadrant-count' }, String(all.length))),
              all.length ? h('ul', { className: 'pa-quadrant-list' },
                all.slice(0, 12).map(function (item) {
                  return h('li', { key: item.id },
                    h('button', { type: 'button', className: 'pa-brief-mini-task', onClick: function () { props.onOpenTask(item.id) } },
                      h(PriorityBadge, { priority: item.priority }),
                      h('span', { className: 'pa-brief-mini-title' }, item.title),
                      item.due ? h('span', { className: 'pa-due', 'data-overdue': item.overdue ? 'true' : 'false' }, h(Icon, { name: 'calendar', size: 12 }), dueLabel(t, item.due)) : null))
                }),
                all.length > 12 ? h('button', { type: 'button', className: 'pa-link pa-brief-more', onClick: function () { props.onTab('tasks') } }, tx(t, 'brief.quadrant.more', { n: all.length - 12 })) : null
              ) : h('p', { className: 'pa-quadrant-empty' }, tx(t, 'brief.quadrant.empty')))
          }))
      )
    }

    function BriefTab(props) {
      const t = props.t
      const state = props.state
      const [view, setView] = useState('daily')
      const briefs = state.briefs
      const views = [['daily', 'brief.daily'], ['weekly', 'brief.weekly'], ['quadrants', 'brief.quadrants']]
      const head = h('div', { className: 'pa-panel-head' },
        h('div', null,
          h('h2', { className: 'pa-panel-title' }, tx(t, 'brief.title')),
          h('p', { className: 'pa-panel-sub' }, tx(t, 'brief.subtitle'))))
      if (!state.counts || !state.counts.total) {
        return h('section', { className: 'pa-panel' }, head,
          h('div', { className: 'pa-empty' },
            h(Icon, { name: 'calendarCheck', size: 28 }),
            h('h3', { className: 'pa-empty-title' }, tx(t, 'brief.empty')),
            h('div', { className: 'pa-empty-actions' },
              h('button', { type: 'button', className: 'pa-btn pa-btn-primary', onClick: props.onNewTask }, h(Icon, { name: 'plus', size: 16 }), tx(t, 'tasks.new')))))
      }
      let body = null
      if (!briefs) body = h('div', { className: 'pa-empty compact' }, h('p', { className: 'pa-empty-body' }, tx(t, 'brief.empty')))
      else if (view === 'daily') body = h(DailyBrief, { t: t, daily: briefs.daily, onOpenTask: props.onOpenTask, onTab: props.onTab, generatedAt: briefs.generatedAt })
      else if (view === 'weekly') body = h(WeeklyBrief, { t: t, weekly: briefs.weekly, onOpenTask: props.onOpenTask })
      else body = h(QuadrantsView, { t: t, quadrants: briefs.quadrants, onOpenTask: props.onOpenTask, onTab: props.onTab })
      return h('section', { className: 'pa-panel' }, head,
        h('div', { className: 'pa-brief-segment', role: 'group', 'aria-label': tx(t, 'brief.viewLabel') },
          views.map(function (entry) {
            return h('button', {
              key: entry[0], type: 'button', className: 'pa-brief-seg-btn',
              'aria-pressed': view === entry[0] ? 'true' : 'false',
              onClick: function () { setView(entry[0]) },
            }, tx(t, entry[1]))
          })),
        body
      )
    }

    function AssistantTab(props) {
      const t = props.t
      const state = props.state
      const [text, setText] = useState('')
      const inputRef = useRef(null)
      const scrollRef = useRef(null)
      const messages = state.messages || []
      const offline = Boolean(state.console && state.console.ready === false)
      const starters = ['assistant.starter1', 'assistant.starter2', 'assistant.starter3']
      useEffect(function () {
        const el = scrollRef.current
        if (el) el.scrollTop = el.scrollHeight
      }, [messages.length, props.chatPending])
      useEffect(function () {
        if (props.focusSignal) {
          try { inputRef.current?.focus() } catch (_) {}
        }
      }, [props.focusSignal])
      async function submit(event) {
        event.preventDefault()
        const trimmed = text.trim()
        if (!trimmed || props.busy) return
        const ok = await props.onSend(trimmed)
        if (ok) setText('')
      }
      function onKeyDown(event) {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
          event.preventDefault()
          if (text.trim() && !props.busy) {
            if (event.currentTarget.form) event.currentTarget.form.requestSubmit()
          }
        }
      }
      function useStarter(key) {
        setText(tx(t, key))
        try { inputRef.current?.focus() } catch (_) {}
      }
      return h('section', { className: 'pa-panel' },
        h('div', { className: 'pa-panel-head' },
          h('div', null,
            h('h2', { className: 'pa-panel-title' }, tx(t, 'assistant.title')),
            h('p', { className: 'pa-panel-sub' }, tx(t, 'assistant.subtitle')))),
        offline ? h('div', { className: 'pa-banner', 'data-tone': 'error' },
          h(Icon, { name: 'info', size: 16 }), h('div', { className: 'pa-banner-text' }, tx(t, 'assistant.offline'))) : null,
        h('div', { className: 'pa-chat' },
          h('div', { className: 'pa-chat-scroll', ref: scrollRef, role: 'log', 'aria-live': 'polite' },
            !messages.length && !props.chatPending ? h('div', { className: 'pa-chat-welcome' },
              h('div', { className: 'pa-float' }, h(BrandGlyph, { size: 66, label: '小芽' })),
              h('h3', null, tx(t, 'assistant.emptyTitle')),
              h('p', null, tx(t, 'assistant.emptyBody')),
              h('div', { className: 'pa-starters' },
                starters.map(function (key) {
                  return h('button', { key: key, type: 'button', className: 'pa-btn pa-starter', onClick: function () { useStarter(key) } }, tx(t, key))
                }))
            ) : null,
            messages.map(function (message, index) {
              return h('div', { key: (message.seq === undefined ? 'm' : message.seq) + '-' + index, className: 'pa-msg', 'data-role': message.role },
                message.role === 'assistant'
                  ? h('span', { className: 'pa-msg-avatar' }, h(BrandGlyph, { size: 28, label: '' }))
                  : h('span', { className: 'pa-msg-avatar' }, tx(t, 'assistant.you')),
                h('div', { className: 'pa-msg-bubble' + (message.role === 'assistant' ? ' pa-md-content' : '') },
                  message.context ? h('span', { className: 'pa-msg-context' }, messageContextLabel(t, message.context)) : null,
                  message.role === 'assistant' ? h(Markdown, { text: message.text }) : message.text))
            }),
            props.chatPending ? h('div', { className: 'pa-msg', 'data-role': 'assistant' },
              h('span', { className: 'pa-msg-avatar' }, h(BrandGlyph, { size: 28, label: '' })),
              h('div', { className: 'pa-msg-bubble', 'aria-label': tx(t, 'assistant.thinking') },
                h('span', { className: 'pa-thinking', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')))) : null
          ),
          h('form', { className: 'pa-chat-compose', onSubmit: submit },
            props.chatContext ? h('div', { className: 'pa-chat-context' },
              h('span', null, tx(t, 'assistant.context', { title: props.chatContext.title || props.chatContext.label })),
              h('span', { className: 'pa-context-pill' },
                props.chatContext.label,
                h('button', { type: 'button', className: 'pa-context-remove', onClick: props.onClearContext, 'aria-label': tx(t, 'assistant.clearContext') }, h(Icon, { name: 'x', size: 12 })))) : null,
            h('div', { className: 'pa-compose-row' },
              h('textarea', {
                ref: inputRef, className: 'pa-textarea pa-compose-input', value: text, rows: 1,
                onChange: function (event) { setText(event.target.value) }, onKeyDown: onKeyDown,
                placeholder: tx(t, 'assistant.placeholder'), 'aria-label': tx(t, 'assistant.placeholder'),
                disabled: offline || props.busy, maxLength: 8000,
              }),
              h('button', { type: 'submit', className: 'pa-btn pa-btn-primary pa-send-btn', disabled: offline || props.busy || !text.trim(), 'aria-label': tx(t, 'assistant.send'), title: tx(t, 'assistant.ctrlEnter') },
                h(Icon, { name: 'send', size: 17 }))),
            h('div', { className: 'pa-chat-foot' },
              h('div', null, tx(t, 'assistant.note')),
              h('div', { className: 'pa-chat-format' }, h(Markdown, { text: tx(t, 'assistant.formatLegend') })))
          )
        )
      )
    }

    function App(props) {
      const t = props.t
      const [state, setState] = useState(null)
      const [loading, setLoading] = useState(true)
      const [refreshing, setRefreshing] = useState(false)
      const [loadError, setLoadError] = useState(null)
      const [banner, setBanner] = useState(null)
      const [actionBusy, setActionBusy] = useState(null)
      const [tab, setTab] = useState('overview')
      const [selectedTaskId, setSelectedTaskId] = useState(null)
      const [revealSignal, setRevealSignal] = useState(0)
      const [taskEditor, setTaskEditor] = useState(null)
      const [artifactModal, setArtifactModal] = useState(null)
      const [noticeModal, setNoticeModal] = useState(false)
      const [settingsOpen, setSettingsOpen] = useState(false)
      const [chatContext, setChatContext] = useState(null)
      const [chatFocusSignal, setChatFocusSignal] = useState(0)
      const [chatPending, setChatPending] = useState(false)
      const requestSeq = useRef(0)
      const pendingSeenSeq = useRef(null)

      const load = useCallback(async function (silent) {
        const seq = ++requestSeq.current
        if (!silent) setLoading(true)
        setRefreshing(true)
        try {
          const response = await fetch(STATE_ROUTE, { cache: 'no-store', headers: { accept: 'application/json' } })
          if (!response.ok) throw new Error('HTTP ' + response.status)
          const payload = await response.json()
          if (!payload || payload.schema !== 'personal-agent/ui@1') throw new Error('Unexpected state payload')
          if (seq !== requestSeq.current) return
          setState(payload)
          setLoadError(null)
        } catch (error) {
          if (seq !== requestSeq.current) return
          setLoadError(String(error && error.message ? error.message : error))
        } finally {
          if (seq === requestSeq.current) { setLoading(false); setRefreshing(false) }
        }
      }, [])

      useEffect(function () {
        void load(false)
        const timer = setInterval(function () {
          if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
          void load(true)
        }, 5000)
        return function () { clearInterval(timer) }
      }, [load])

      useEffect(function () {
        if (!banner) return
        const timer = setTimeout(function () { setBanner(null) }, 9000)
        return function () { clearTimeout(timer) }
      }, [banner])

      useEffect(function () {
        if (!chatPending) return
        const messages = (state && state.messages) || []
        const last = messages[messages.length - 1]
        if (last && last.role === 'assistant' && last.seq !== pendingSeenSeq.current) {
          setChatPending(false)
        }
      }, [state, chatPending])

      useEffect(function () {
        if (!chatPending) return
        const timer = setTimeout(function () { setChatPending(false) }, 120000)
        return function () { clearTimeout(timer) }
      }, [chatPending])

      const runAction = useCallback(async function (payload) {
        setBanner(null)
        setActionBusy(payload.action || 'action')
        try {
          const response = await fetch(ACTION_ROUTE, {
            method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' },
            body: JSON.stringify(payload),
          })
          let body = null
          try { body = await response.json() } catch (_) {}
          if (!response.ok || !body || body.ok !== true) {
            const error = new Error(body && body.message ? body.message : 'HTTP ' + response.status)
            error.payload = body || {}
            throw error
          }
          await load(true)
          return body
        } catch (error) {
          const payload = error.payload || {}
          const text = payload.code === 'UNKNOWN_ACTION' ? tx(t, 'host.outdatedAction') : errorText(t, payload.message ? payload : { message: error.message })
          setBanner({ tone: 'error', text: text })
          return null
        } finally {
          setActionBusy(null)
        }
      }, [load, t])

      const busy = actionBusy !== null

      function openTask(id) {
        setTab('tasks')
        setSelectedTaskId(id)
        setRevealSignal(function (n) { return n + 1 })
      }
      function toggleTask(id) {
        setSelectedTaskId(function (prev) { return prev === id ? null : id })
      }
      function askTask(task) {
        setChatContext({ kind: 'task', id: task.id, taskId: task.id, title: task.title, label: task.title })
        setChatFocusSignal(function (n) { return n + 1 })
        setTab('assistant')
      }
      function openNewTask() { setTaskEditor({ task: null }) }
      async function toggleMode() {
        if (!state) return
        await runAction({ action: 'set_mode', mode: state.mode === 'active' ? 'paused' : 'active' })
      }
      const mascotRunning = Boolean(state && state.mascot && state.mascot.running)
      const mascotTheme = (state && state.mascot && state.mascot.theme) || (state && state.settings && state.settings.mascotTheme) || 'sprout'
      const hostOutdated = Boolean(state && (!state.health || state.health.hostVersion !== VERSION))
      async function toggleMascot() {
        if (hostOutdated) {
          setBanner({ tone: 'error', text: tx(t, 'host.restartRequired') })
          return
        }
        await runAction({
          action: mascotRunning ? 'mascot_stop' : 'mascot_start',
          theme: mascotTheme, lang: clientLang(t),
        })
      }
      async function sendMessageWithContext(text, context) {
        const messages = (state && state.messages) || []
        const last = messages[messages.length - 1]
        pendingSeenSeq.current = last ? last.seq : null
        const result = await runAction({
          action: 'ask_assistant', text: text,
          context: context || null,
        })
        if (result) { setChatPending(true); return true }
        return false
      }
      async function sendMessage(text) {
        return sendMessageWithContext(text, chatContext)
      }
      async function askArtifact(artifact, instruction) {
        const task = (state && state.tasks || []).find(function (item) { return item.id === artifact.taskId })
        const taskTitle = task ? task.title : artifact.taskId
        const context = { kind: 'task', id: artifact.taskId, taskId: artifact.taskId, label: taskTitle, title: taskTitle }
        setChatContext(context)
        setChatFocusSignal(function (n) { return n + 1 })
        setArtifactModal(null)
        setTab('assistant')
        return sendMessageWithContext(
          '请修改这份产物（' + (artifact.path || artifact.name) + '）：\n' + instruction,
          context)
      }

      if (loading && !state) {
        return h(Fragment, null,
          h('style', { dangerouslySetInnerHTML: { __html: STYLES } }),
          h('div', { className: 'pa-page' },
            h('div', { className: 'pa-loading', role: 'status', 'aria-live': 'polite' },
              h('span', { className: 'pa-loader-orbit', 'aria-hidden': 'true' }),
              h('h2', null, tx(t, 'loading.title')),
              h('p', null, tx(t, 'loading.body')))))
      }
      if (!state) {
        return h(Fragment, null,
          h('style', { dangerouslySetInnerHTML: { __html: STYLES } }),
          h('div', { className: 'pa-page' },
            h('div', { className: 'pa-loading', role: 'alert' },
              h(Icon, { name: 'info', size: 30 }),
              h('h2', null, tx(t, 'error.title')),
              h('p', null, loadError || tx(t, 'error.noSession')),
              h('button', { type: 'button', className: 'pa-btn pa-btn-primary', onClick: function () { void load(false) } }, h(Icon, { name: 'refresh', size: 15 }), tx(t, 'error.retry')))))
      }

      const counts = state.counts || {}
      const tabs = [
        { id: 'overview', key: 'tab.overview', icon: 'spark' },
        { id: 'brief', key: 'tab.brief', icon: 'calendarCheck' },
        { id: 'tasks', key: 'tab.tasks', icon: 'inbox', count: counts.active || 0, tone: 'accent' },
        { id: 'notices', key: 'tab.notices', icon: 'bell', count: counts.unread || 0, tone: 'hot' },
        { id: 'decisions', key: 'tab.decisions', icon: 'flag', count: counts.openDecisions || 0, tone: 'hot' },
        { id: 'assistant', key: 'tab.assistant', icon: 'message' },
      ]
      let content = null
      if (tab === 'overview') content = h(Overview, {
        t: t, state: state, busy: busy, runAction: runAction,
        onNewTask: openNewTask, onTab: setTab, onOpenTask: openTask, onAskTask: askTask, onResume: toggleMode,
      })
      else if (tab === 'brief') content = h(BriefTab, {
        t: t, state: state, onOpenTask: openTask, onTab: setTab, onNewTask: openNewTask,
      })
      else if (tab === 'tasks') content = h(TasksTab, {
        t: t, state: state, busy: busy, runAction: runAction,
        selectedTaskId: selectedTaskId, revealSignal: revealSignal,
        onToggleTask: toggleTask, onEdit: function (task) { setTaskEditor({ task: task }) },
        onAsk: askTask, onNewTask: openNewTask,
        messages: state.messages || [], onOpenArtifact: setArtifactModal,
      })
      else if (tab === 'notices') content = h(NoticesTab, {
        t: t, state: state, busy: busy, runAction: runAction,
        onOpenTask: openTask, onNewNotice: function () { setNoticeModal(true) },
        messages: state.messages || [],
      })
      else if (tab === 'decisions') content = h(DecisionsTab, {
        t: t, state: state, busy: busy, runAction: runAction, onOpenTask: openTask,
      })
      else content = h(AssistantTab, {
        t: t, state: state, busy: busy, chatPending: chatPending,
        onSend: sendMessage, chatContext: chatContext,
        onClearContext: function () { setChatContext(null) }, focusSignal: chatFocusSignal,
      })

      const page = h(Fragment, null,
        h('style', { dangerouslySetInnerHTML: { __html: STYLES } }),
        h('div', { className: 'pa-page' },
          h('div', { className: 'pa-scroll' },
            h('div', { className: 'pa-content' },
              h('header', { className: 'pa-header' },
                h('div', { className: 'pa-brand' },
                  h('div', { className: 'pa-brand-glyph' }, h(BrandGlyph, { size: 50, label: tx(t, 'brand.title') })),
                  h('div', { className: 'pa-brand-text' },
                    h('span', { className: 'pa-eyebrow' }, tx(t, 'brand.eyebrow')),
                    h('h1', { className: 'pa-title' }, tx(t, 'brand.title')),
                    h('p', { className: 'pa-tagline' }, tx(t, 'brand.tagline')))),
                h('div', { className: 'pa-header-side' },
                  h('div', { className: 'pa-header-meta' },
                    h('span', { className: 'pa-mode-pill', 'data-mode': state.mode },
                      h('span', { className: 'pa-status-dot', 'aria-hidden': 'true' }),
                      tx(t, state.mode === 'active' ? 'mode.active' : 'mode.paused')),
                    h('span', null, tx(t, 'header.updated', { time: formatTime(state.generatedAt) }))),
                  h('div', { className: 'pa-header-actions' },
                    h('button', { type: 'button', className: 'pa-btn pa-btn-sm', disabled: busy, onClick: function () { void toggleMode() }, title: tx(t, state.mode === 'active' ? 'header.pause' : 'header.resume') },
                      h(Icon, { name: state.mode === 'active' ? 'pause' : 'play', size: 14 }),
                      h('span', { className: 'pa-btn-label-hide' }, tx(t, state.mode === 'active' ? 'header.pause' : 'header.resume'))),
                    h('button', {
                      type: 'button', className: 'pa-btn pa-btn-sm pa-mascot-btn',
                      'data-running': mascotRunning ? 'true' : 'false', disabled: busy,
                      onClick: function () { void toggleMascot() },
                      title: tx(t, mascotRunning ? 'mascot.stopTitle' : 'mascot.startTitle'),
                      'aria-label': tx(t, mascotRunning ? 'mascot.stopTitle' : 'mascot.startTitle'),
                    }, h(Icon, { name: 'spark', size: 14 }),
                    h('span', { className: 'pa-btn-label-hide' }, tx(t, mascotRunning ? 'mascot.stop' : 'mascot.start'))),
                    h('button', { type: 'button', className: 'pa-btn pa-btn-sm pa-icon-btn', onClick: function () { void load(true) }, disabled: refreshing, 'aria-label': tx(t, 'header.refresh'), title: tx(t, 'header.refresh') },
                      refreshing ? h(Spinner, { size: 15 }) : h(Icon, { name: 'refresh', size: 16 })),
                    h('button', { type: 'button', className: 'pa-btn pa-btn-sm pa-icon-btn', onClick: function () { setSettingsOpen(true) }, 'aria-label': tx(t, 'header.settings'), title: tx(t, 'header.settings') }, h(Icon, { name: 'settings', size: 16 })),
                    h('button', { type: 'button', className: 'pa-btn pa-btn-primary pa-btn-sm', onClick: openNewTask }, h(Icon, { name: 'plus', size: 15 }), tx(t, 'header.newTask')))
                )),
              loadError ? h(ErrorBanner, { t: t, error: loadError, onClose: function () { setLoadError(null) } }) : null,
              banner ? h(ErrorBanner, { t: t, tone: banner.tone, error: banner.text, onClose: function () { setBanner(null) } }) : null,
              hostOutdated ? h('div', { className: 'pa-banner pa-restart-banner', 'data-tone': 'warn', role: 'status' },
                h(Icon, { name: 'refresh', size: 16 }),
                h('div', { className: 'pa-banner-text' }, tx(t, 'host.restartRequired'))) : null,
              h('nav', { className: 'pa-tabs', role: 'tablist', 'aria-label': tx(t, 'tab.label') },
                tabs.map(function (item) {
                  const selected = tab === item.id
                  return h('button', {
                    key: item.id, type: 'button', role: 'tab', className: 'pa-tab', 'aria-selected': selected ? 'true' : 'false',
                    onClick: function () { setTab(item.id) },
                  },
                    h(Icon, { name: item.icon, size: 15 }),
                    h('span', null, tx(t, item.key)),
                    item.count ? h('span', { className: 'pa-tab-count', 'data-tone': item.tone || 'default' }, String(item.count)) : null)
                })),
              h('main', { role: 'tabpanel' }, content)
            )
          ),
          taskEditor ? h(Modal, {
            t: t, title: tx(t, taskEditor.task ? 'tasks.form.editTitle' : 'tasks.form.createTitle'),
            subtitle: tx(t, taskEditor.task ? 'tasks.form.editSub' : 'tasks.form.createSub'),
            onClose: function () { setTaskEditor(null) },
          }, h(TaskForm, {
            t: t, task: taskEditor.task, busy: busy, runAction: runAction,
            onClose: function () { setTaskEditor(null) },
          })) : null,
          artifactModal ? h(Modal, {
            t: t, wide: true, title: tx(t, 'artifacts.modalTitle'),
            subtitle: artifactModal.name + ' · ' + tx(t, 'artifacts.round', { round: artifactModal.round }),
            onClose: function () { setArtifactModal(null) },
          }, h(ArtifactModal, {
            t: t, artifact: artifactModal, onClose: function () { setArtifactModal(null) },
            onAskModify: askArtifact, onSaved: function () { void load(true) },
          })) : null,
          noticeModal ? h(Modal, {
            t: t, title: tx(t, 'notices.form.title'), subtitle: tx(t, 'notices.form.sub'),
            onClose: function () { setNoticeModal(false) },
          }, h(NoticeForm, {
            t: t, tasks: state.tasks, busy: busy, runAction: runAction,
            onClose: function () { setNoticeModal(false) },
          })) : null,
          settingsOpen ? h(Modal, {
            t: t, wide: true, title: tx(t, 'settings.title'), subtitle: tx(t, 'settings.subtitle'),
            onClose: function () { setSettingsOpen(false) },
          }, h(SettingsModal, {
            t: t, state: state, busy: busy, runAction: runAction,
            onClose: function () { setSettingsOpen(false) },
          })) : null
        )
      )
      return page
    }

    function PluginUpdateAction(props) {
      const t = props.t
      const target = Boolean(props.subject && props.subject.kind === 'bundle' && props.subject.pkg && props.subject.pkg.name === PLUGIN_PACKAGE)
      const [check, setCheck] = useState(null)
      const [checking, setChecking] = useState(true)
      const [nonce, setNonce] = useState(0)
      const [dialogOpen, setDialogOpen] = useState(false)
      const [applying, setApplying] = useState(false)
      const [result, setResult] = useState(null)
      const mounted = useRef(true)

      useEffect(function () {
        if (!target) return undefined
        let cancelled = false
        setChecking(true)
        fetch(ACTION_ROUTE, {
          method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({ action: 'plugin_update_check', force: nonce > 0 }),
        }).then(function (response) {
          return response.json().then(function (body) { return { response: response, body: body } })
        }).then(function (res) {
          if (cancelled) return
          if (res.body && res.body.ok === true) setCheck(res.body)
          else setCheck({ ok: false, code: (res.body && res.body.code) || (res.response.ok ? 'UPDATE_CHECK_FAILED' : 'UPDATE_CHECK_FAILED'), detail: res.body && res.body.detail ? res.body.detail : undefined })
          setChecking(false)
        }).catch(function () {
          if (!cancelled) { setCheck({ ok: false, code: 'UPDATE_CHECK_FAILED' }); setChecking(false) }
        })
        return function () { cancelled = true }
      }, [target, nonce])

      useEffect(function () {
        mounted.current = true
        return function () { mounted.current = false }
      }, [])

      useEffect(function () {
        if (!dialogOpen) return undefined
        const onKey = function (event) { if (event.key === 'Escape' && !applying) setDialogOpen(false) }
        window.addEventListener('keydown', onKey)
        return function () { window.removeEventListener('keydown', onKey) }
      }, [dialogOpen, applying])

      async function applyUpdate() {
        if (applying) return
        setApplying(true)
        setResult(null)
        let body
        try {
          const response = await fetch(ACTION_ROUTE, {
            method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' },
            body: JSON.stringify({ action: 'plugin_update_apply' }),
          })
          try { body = await response.json() } catch (_) { body = null }
          if (!body) body = { ok: false, code: 'UPDATE_FAILED' }
        } catch (_) {
          body = { ok: false, code: 'UPDATE_FAILED', detail: 'connection lost while Plugin Manager applied the update' }
        }
        if (!mounted.current) return
        setApplying(false)
        setResult(body)
        if (body && body.ok === true && body.updated === true) {
          setCheck({ ok: true, status: 'current', currentVersion: body.to, latest: (check && check.latest) || null, canApply: false, reason: null, mode: null })
        }
      }

      if (!target) return null
      const available = Boolean(check && check.ok && check.status === 'available')
      const canApply = Boolean(available && check.canApply)
      let message = null
      let messageTone = 'muted'
      if (checking && !check) message = tx(t, 'update.checking')
      else if (check && !check.ok) { message = errorText(t, check); messageTone = 'error' }
      else if (check && available) {
        if (!check.canApply) {
          message = check.reason === 'LOCAL_LINK'
            ? tx(t, 'update.availableButLocal', { version: check.latest.version })
            : tx(t, 'update.availableButUnmanaged', { version: check.latest.version })
          messageTone = 'warn'
        }
      } else if (check && check.ok) message = tx(t, 'update.upToDate', { version: check.currentVersion || VERSION })
      const time = check && check.latest ? check.latest.publishedAt || check.latest.tag : ''
      let modal = null
      if (dialogOpen && check && check.latest) {
        const success = result && result.ok === true && result.updated === true
        const failed = result && !success
        const title = success
          ? tx(t, result.restartRequired ? 'update.restartTitle' : 'update.doneTitle')
          : failed ? tx(t, 'update.failedTitle') : tx(t, 'update.confirmTitle')
        const targetVersion = check.latest.version
        modal = h('div', {
          className: 'pa-update-overlay', role: 'presentation',
          onMouseDown: function (event) { if (event.target === event.currentTarget && !applying) setDialogOpen(false) },
        },
          h('div', { className: 'pa-update-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pa-update-dialog-title' },
            h('div', { className: 'pa-update-dialog-head' },
              h('div', null,
                h('h3', { className: 'pa-update-dialog-title', id: 'pa-update-dialog-title' }, title),
                h('p', { className: 'pa-update-dialog-sub' }, tx(t, 'update.confirmSub'))),
              h('button', { type: 'button', className: 'pa-update-close', disabled: applying, 'aria-label': tx(t, 'update.cancel'), title: tx(t, 'update.cancel'), onClick: function () { if (!applying) setDialogOpen(false) } }, h(Icon, { name: 'x', size: 15 }))),
            h('div', { className: 'pa-update-verse-row' },
              h('span', null, tx(t, 'update.currentLabel')),
              h('span', { className: 'pa-update-version' }, 'v' + check.currentVersion),
              h('span', { className: 'pa-update-arrow', 'aria-hidden': 'true' }, '→'),
              h('span', { className: 'pa-update-version', 'data-new': 'true' }, 'v' + targetVersion)),
            success ? h('p', null, tx(t, result.restartRequired ? 'update.restartBody' : 'update.doneBody', { version: result.to || targetVersion }))
              : failed ? h(Fragment, null,
                h('p', null, errorText(t, result)),
                result.restored ? h('p', null, tx(t, 'update.restored')) : null,
                result.restored === false && result.restoreDetail ? h('p', null, tx(t, 'update.restoreFailed')) : null,
                result.detail ? h('div', { className: 'pa-update-detail' }, result.detail) : null)
              : h(Fragment, null,
                h('p', null, tx(t, 'update.confirmBody', { version: targetVersion })),
                h('p', null, tx(t, 'update.note')),
                h('a', { className: 'pa-update-link', href: check.latest.url, target: '_blank', rel: 'noreferrer noopener' }, tx(t, 'update.releaseNotes') + ' ↗')),
            h('div', { className: 'pa-update-dialog-actions' },
              success || failed
                ? h('button', { type: 'button', className: 'pa-update-btn pa-update-btn-primary', onClick: function () { setDialogOpen(false); setResult(null) } }, tx(t, 'update.close'))
                : h(Fragment, null,
                  h('button', { type: 'button', className: 'pa-update-btn', disabled: applying, onClick: function () { if (!applying) setDialogOpen(false) } }, tx(t, 'update.cancel')),
                  h('button', { type: 'button', className: 'pa-update-btn pa-update-btn-primary', disabled: applying, onClick: function () { void applyUpdate() } },
                    h('span', { className: applying ? 'pa-update-spin' : '', style: { display: 'inline-flex' } }, h(Icon, { name: 'refresh', size: 13 })),
                    applying ? tx(t, 'update.applying') : tx(t, 'update.confirmButton'))))))
      }
      return h(Fragment, null,
        h('style', { dangerouslySetInnerHTML: { __html: UPDATE_STYLES } }),
        h('div', { className: 'pa-update-action' },
          canApply
            ? h('button', {
              type: 'button', className: 'pa-update-btn pa-update-btn-primary', disabled: applying || checking,
              title: time ? tx(t, 'update.releasedAt', { time }) : tx(t, 'update.confirmSub'),
              onClick: function () { setResult(null); setDialogOpen(true) },
            }, h(Icon, { name: 'refresh', size: 13 }), tx(t, 'update.applyTo', { version: check.latest.version }))
            : h(Fragment, null,
              message ? h('span', { className: 'pa-update-note', 'data-tone': messageTone, role: check && !check.ok ? 'status' : undefined }, message) : null,
              h('button', {
                type: 'button', className: 'pa-update-btn', disabled: checking || applying,
                onClick: function () { setNonce(function (n) { return n + 1 }) },
              }, h('span', { className: checking ? 'pa-update-spin' : '', style: { display: 'inline-flex' } }, h(Icon, { name: 'refresh', size: 13 })), checking ? tx(t, 'update.checking') : tx(t, 'update.check'))),
          modal))
    }

    function apply(ctx) {
      ctx.effect(function () {
        return ctx.locale.register(NS, { zh: ZH, en: EN })
      }, 'personal-agent: dictionaries')
      const t = ctx.locale.bind(NS)

      ctx.slots.inject('sidebar.panellist', function () {
        return ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 24,
          locale: NS,
          label: function () { return t('panel.label') },
        }, SidebarIcon)
      })

      ctx.slots.inject('main', function () {
        return ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, App)
      })

      // Add an explicit update control to this bundle's page in DSH Plugins.
      // Other bundle/row/item detail pages receive the same props and ignore it.
      ctx.slots.inject('plugins.detail.actions', function () {
        return ctx.slots.register({
          name: 'plugins.detail.actions',
          id: 'personal-agent-update',
          order: 20,
          locale: NS,
        }, PluginUpdateAction)
      })
    }

    return {
      inject: ['slots', 'locale'], apply: apply,
      __testExports: {
        parseMarkdown: parseMarkdown, parseInlineMarkdown: parseInlineMarkdown,
        renderMarkdownBlocks: renderMarkdownBlocks,
      },
    }
  },
})
