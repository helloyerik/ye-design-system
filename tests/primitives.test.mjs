// Static canon checks on the React primitives + ui.css (no DOM needed).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const css = readFileSync(new URL('../packages/ui-react/src/ui.css', import.meta.url), 'utf8')
const src = readFileSync(new URL('../packages/ui-react/src/primitives.tsx', import.meta.url), 'utf8')
const rule = (sel) => (css.match(new RegExp('^' + sel.replace(/[.[\]]/g, '\\$&') + ' \\{([^}]*)\\}', 'm')) || [])[1] || ''
test('no shadows anywhere', () => assert.doesNotMatch(css, /box-shadow:(?!\s*none)/))
test('pill radius only on controls', () => {
  for (const m of css.matchAll(/^([^{]+)\{[^}]*var\(--ye-radius-pill\)/gm)) assert.match(m[1], /ye-(pill|chip|toast-action|toast-pill|tab|loading|field|search|seg)/, m[1])
})
test('surfaces never use pill radius', () => {
  for (const s of ['.ye-sheet', '.ye-card', '.ye-card-cover', '.ye-listitem', '.ye-toast', '.ye-topbar']) {
    assert.doesNotMatch(rule(s), /--ye-radius-pill/, s)
  }
  assert.match(rule('.ye-sheet'), /border-radius: var\(--ye-radius-r3\)/)
  assert.match(rule('.ye-card-cover'), /border-radius: var\(--ye-radius-r2\)/)
  assert.match(rule('.ye-listitem'), /border-radius: var\(--ye-radius-r1\)/)
})
test('controls >= 48', () => {
  for (const s of ['.ye-pill', '.ye-textbtn', '.ye-toast-action']) assert.match(rule(s), /min-height: var\((--ye-[a-z-]+, var\()?--ye-size-touch\)/, s)
  assert.match(rule('.ye-iconbtn'), /--ye-iconbtn-box: var\(--ye-iconbtn-size, var\(--ye-size-touch\)\)/)
  assert.match(rule('.ye-iconbtn'), /width: var\(--ye-iconbtn-box\)/)
})
test('fill OR outline: chip outlined at rest; filled when on (border = same colour)', () => {
  assert.match(rule('.ye-chip'), /border: 1px solid/)
  assert.match(rule('.ye-chip'), /background: transparent/)
  assert.match(rule('.ye-chip.is-on'), /border-color: var\(--ye-fg\)/)
  assert.match(rule('.ye-chip.is-on'), /background: var\(--ye-fg\)/)
  for (const k of ['primary', 'secondary', 'danger']) {
    assert.doesNotMatch(rule('.ye-pill-' + k), /border/, k)
    assert.match(rule('.ye-pill-' + k), /background:/, k)
  }
  assert.match(rule('.ye-pill'), /border: 0/)
  assert.match(rule('.ye-iconbtn'), /border: 0/)
  assert.match(rule('.ye-card'), /border: 0/)
  assert.match(rule('.ye-sheet'), /border: 0/)
})
test('content-edge: TopBar IconBtn optical margin; ListItem clickable pad compensates', () => {
  assert.match(rule('.ye-topbar'), /padding: 8px var\(--ye-space-gutter\)/)
  assert.match(rule('.ye-topbar > .ye-iconbtn:first-child'), /margin-inline-start: calc\(\(var\(--ye-iconbtn-box\) - var\(--ye-size-icon\)\) \/ -2\)/)
  assert.match(rule('.ye-topbar-actions > .ye-iconbtn:last-child'), /margin-inline-end: calc\(\(var\(--ye-iconbtn-box\) - var\(--ye-size-icon\)\) \/ -2\)/)
  assert.match(rule('.ye-listitem'), /padding: 4px 0/)
  assert.match(rule('button.ye-listitem'), /margin-inline: calc\(var\(--ye-listitem-pad-x\) \* -1\)/)
  assert.match(rule('button.ye-listitem'), /padding: 4px var\(--ye-listitem-pad-x\)/)
  assert.match(rule('.ye-tabbar'), /padding: 0/)
})
test('focus-visible outlines on interactive primitives', () => {
  assert.match(css, /\.ye-iconbtn:focus-visible/)
  assert.match(css, /\.ye-pill:focus-visible/)
  assert.match(css, /\.ye-chip:focus-visible/)
  assert.match(css, /button\.ye-listitem:focus-visible/)
  assert.match(css, /\.ye-tab:focus-visible/)
  assert.match(css, /\.ye-card:focus-visible/)
  assert.match(css, /outline: 2px solid var\(--ye-fg\)/)
})
test('typography: topbar h1, sheet title h2, card title body/h2 weight', () => {
  assert.match(rule('.ye-topbar-title h1'), /font-size: var\(--ye-type-h1-size\)/)
  assert.match(rule('.ye-sheet-title'), /font-size: var\(--ye-type-h2-size\)/)
  assert.match(rule('.ye-card-title'), /font-size: var\(--ye-type-body-size\)/)
  assert.match(rule('.ye-pill'), /font-size: var\(--ye-type-body-size\)/)
  assert.match(src, /kind\?: 'title' \| 'h1' \| 'h2' \| 'body' \| 'caption' \| 'muted'/)
})
test('desktop compact variant: −8px height, ≥36 floor, fine pointer only', () => {
  const m = css.match(/@media \(min-width: 900px\) and \(pointer: fine\) \{([\s\S]*?)\n\}/); assert.ok(m)
  assert.match(m[1], /--ye-ctl-h: calc\(var\(--ye-size-touch\) - 8px\)/); assert.match(m[1], /max\(36px/)
  assert.match(m[1], /--ye-iconbtn-box: var\(--ye-iconbtn-size, var\(--ye-ctl-h\)\)/)
})
test('fields: outline at rest (transparent), search filled (no border), textarea r1', () => {
  assert.match(rule('.ye-field'), /background: transparent; border: 1px solid var\(--ye-field-line\)/)
  assert.match(rule('.ye-search'), /background: var\(--ye-search-fill\); border: 0/)
  assert.match(css, /textarea\.ye-field[^{]*\{[^}]*border-radius: var\(--ye-radius-r1\)/)
})
test('app hooks keep canon defaults', () => {
  assert.match(rule('.ye-pill-primary'), /var\(--ye-pill-primary-bg, var\(--ye-fg\)\)/)
  assert.match(rule('.ye-chip-input'), /background: var\(--ye-chip-input-bg, var\(--ye-tone2\)\)/)
  assert.match(rule('.ye-chip-input'), /border:\s*0/) // fill only — no drawn outline

})
test('app rail: compact 40 px tiles on desktop, current = fill only, apps never get invented URLs', () => {
  assert.match(rule('.ye-rail'), /--ye-rail-tile: var\(--ye-ctl-h, var\(--ye-size-touch\)\)/)
  assert.match(rule('.ye-rail-item.is-current'), /background: var\(--ye-tone2\)/); assert.doesNotMatch(rule('.ye-rail-item.is-current'), /border/)
  const apps = readFileSync(new URL('../packages/ui-react/src/apps.tsx', import.meta.url), 'utf8')
  for (const m of apps.matchAll(/url: ('[^']*'|null)/g)) assert.match(m[1], /^(null|'https:\/\/[a-z0-9-]+\.(vercel\.app|yerik\.xyz)')$/)
})
test('app rail: tooltips clear later app columns (rail z-index above content, below scrim)', () => {
  assert.match(rule('.ye-rail'), /position: sticky; top: 0; z-index: 20;/)
  assert.match(rule('.ye-scrim'), /z-index: 50/)
})
test('app rail: solid --ye-fg glyphs (no opacity/tint), state = fill only, one breakpoint, fixed bottom order', () => {
  const railRules = [...css.matchAll(/^(\.ye-rail[^{]*)\{([^}]*)\}/gm)].filter((m) => !m[1].includes('::after') && !m[1].includes(':hover::'))
  for (const [, sel, body] of railRules) {
    assert.doesNotMatch(body, /opacity: (?!1;)/, sel)
    assert.doesNotMatch(body, /color: var\(--ye-dim\)/, sel)
  }
  assert.match(rule('.ye-rail-item'), /color: var\(--ye-fg\)/)
  assert.doesNotMatch(rule('.ye-rail-item:hover'), /border|outline/)
  assert.match(css, /@media \(max-width: 899\.98px\) \{ \.ye-rail \{ display: none; \} \}/)
  const apps = readFileSync(new URL('../packages/ui-react/src/apps.tsx', import.meta.url), 'utf8')
  assert.match(apps, /RAIL_MEDIA = '\(min-width: 900px\)'/)
  assert.match(apps, /\{settings && <RailButton[\s\S]*\{account\}[\s\S]*\{bottom\}/)
})
