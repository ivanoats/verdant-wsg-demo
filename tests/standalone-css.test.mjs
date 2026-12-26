// The standalone CSS is committed, so these fail when it falls behind the
// preset, and check that the generator refuses CSS with something missing.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import postcss from 'postcss'
import { pandaNames } from '../packages/verdant-design/src/panda.mjs'
import { findCollisions, findProblems } from '../pilot/standalone/check.mjs'
import { PACKAGE_CSS, generate } from '../pilot/standalone/generate.mjs'
import { scopeAll } from '../pilot/standalone/preset.mjs'

const { colorVar } = pandaNames('vd')
const committed = (name) => readFileSync(join(PACKAGE_CSS, name), 'utf8')
const problemsAfter = (change) => {
  const css = committed('verdant.css')
  const changed = change(css)
  assert.notEqual(changed, css, 'the change has to apply')
  return findProblems(postcss.parse(changed), { prefix: 'vd', colorVar })
}

test('two clean builds match each other and the committed files', () => {
  const files = generate()
  assert.deepEqual(generate(), files)
  for (const [path, content] of Object.entries(files)) {
    assert.equal(readFileSync(path, 'utf8'), content, `${path} is out of date. Run npm run pilot:css and commit the result`)
  }
})

test('the variables file holds only variables, the same ones as the full file', () => {
  const read = (name) => {
    const found = []
    postcss.parse(committed(name)).walkDecls(({ prop, value, important, parent }) => { found.push({ prop, value, important, selector: parent.selector }) })
    return found
  }
  const variables = read('variables.css')
  assert.ok(variables.every(({ prop }) => prop.startsWith('--vd-')))
  assert.deepEqual(variables, read('verdant.css').filter(({ prop }) => prop.startsWith('--')))
})

test('the committed CSS has no problems', () => {
  assert.deepEqual(findProblems(postcss.parse(committed('verdant.css')), { prefix: 'vd', colorVar }), [])
})

for (const [name, change, expected] of [
  ['a token Panda could not resolve', (css) => css.replace('color:var(--vd-colors-ink)', 'color:ink.typo'), /color is "ink\.typo", which is not a token/],
  ['a spacing step that does not exist', (css) => css.replace('gap:var(--vd-spacing-4)', 'gap:5'), /gap is "5", which is not a token/],
  ['a variable that is never set', (css) => css.replaceAll('--vd-radii-sm:4px;', ''), /border-radius uses --vd-radii-sm, which is never set/],
  ['a color with no dark value', (css) => css.replace('--vd-colors-surface-200:#1e1c15;', ''), /--vd-colors-surface-200 is not set for dark/],
  ['a color missing from an explicit choice', (css) => css.replace('--vd-colors-ink:#1c1a15!important;', ''), /--vd-colors-ink is not set for chosen light/],
  ['a color missing from increased contrast', (css) => css.replace('--vd-colors-ink-muted:#d6cfbf!important;', ''), /--vd-colors-ink-muted is not set for chosen dark, increased contrast/],
  ['a variable that only follows the system', (css) => `${css}@media (prefers-color-scheme:dark){:where(:root,:host){--vd-extra:1px}}`, /--vd-extra is not set for chosen light/],
  ['a rule that reaches the site', (css) => `${css}a:hover{color:inherit}`, /"a:hover" can match the site's own elements/],
  ['a class without the prefix', (css) => css.replace('.vd-actions{', '.actions{'), /class actions has no vd- prefix/],
  ['a variable without the prefix', (css) => `${css}.vd-card{--gap:1px}`, /variable --gap has no vd- prefix/],
]) {
  test(`generation refuses ${name}`, () => {
    assert.match(problemsAfter(change).join('\n'), expected)
  })
}

test('generation refuses names that collide', () => {
  const tokens = { 'ink.muted': {}, inkMuted: {}, ink: {} }
  assert.deepEqual(findCollisions({ tokens, colorVar, classNames: ['vd-field', 'vd-field'] }), [
    'more than one token is named --vd-colors-ink-muted',
    'more than one component is named vd-field',
  ])
})

test('a new global rule in the preset has to be given a place', () => {
  assert.throws(() => scopeAll({ table: { width: '100%' } }), /global rule for "table"/)
  assert.throws(() => scopeAll({ '@media print': { body: { color: 'ink' } } }), /global rule for "body"/)
})
