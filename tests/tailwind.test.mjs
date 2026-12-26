// The Tailwind theme and example are committed, so these fail when they fall
// behind the shared values. The rest checks what Tailwind makes of them.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import postcss from 'postcss'
import { buildSite, buildTailwind, buildUnused } from '../pilot/tailwind/build.mjs'
import { PACKAGE_CSS } from '../pilot/standalone/generate.mjs'
import { generate } from '../pilot/tailwind/generate.mjs'

const classesIn = (html) => new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap(([, names]) => names.split(' ')))
const utilitiesIn = (css) => {
  const found = new Set()
  postcss.parse(css).walkRules((rule) => {
    for (const [name] of rule.selector.matchAll(/\.(?:\\.|[\w-])+/g)) found.add(name.slice(1).replace(/\\(.)/g, '$1'))
  })
  return found
}

test('the committed theme and example are current', () => {
  for (const [path, content] of Object.entries(generate())) {
    assert.equal(readFileSync(path, 'utf8'), content, `${path} is out of date. Run npm run pilot:tailwind and commit the result`)
  }
})

test('every theme name points at a variable that exists, and every variable has a name', () => {
  const names = (css, pattern) => [...new Set([...css.matchAll(pattern)].map(([, name]) => name))].sort()
  const theme = readFileSync(join(PACKAGE_CSS, 'tailwind.css'), 'utf8')
  const used = names(theme, /var\((--vd-[\w-]+)/g)
  const declared = names(theme + readFileSync(join(PACKAGE_CSS, 'variables.css'), 'utf8'), /(--vd-[\w-]+):/g)
  assert.deepEqual(used, declared)
})

test('Tailwind finds every class on the page and writes no others', () => {
  const { html, css } = buildTailwind()
  assert.deepEqual([...utilitiesIn(css)].sort(), [...classesIn(html)].sort())
})

test('importing the theme without using it adds only the variables', () => {
  const rulesWithoutVariables = (css) => {
    const rules = []
    postcss.parse(css).walkDecls((declaration) => { if (!declaration.prop.startsWith('--vd-')) rules.push(`${declaration.parent.selector} ${declaration}`) })
    return rules
  }
  const { css } = buildUnused()
  assert.ok(css.includes('--vd-colors-accent'))
  assert.deepEqual(rulesWithoutVariables(css), rulesWithoutVariables(buildSite().css))
})
