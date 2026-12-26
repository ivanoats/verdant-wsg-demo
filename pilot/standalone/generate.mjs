// Writes the standalone CSS into the npm package from the Verdant preset, and the
// example page beside this file: `npm run pilot:css`. The results are committed.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'
import { pandaNames } from '../../packages/verdant-design/src/panda.mjs'
import { themeTokens } from '../../packages/verdant-design/src/theme-values.mjs'
import { renderPage } from '../account-settings/markup.mjs'
import { unlayer } from '../account-settings/unlayer.mjs'
import { findCollisions, findProblems } from './check.mjs'
import { PREFIX, recipes } from './preset.mjs'

export const STANDALONE = fileURLToPath(new URL('.', import.meta.url))
export const PACKAGE_CSS = fileURLToPath(new URL('../../packages/verdant-design/css/', import.meta.url))
const panda = fileURLToPath(new URL('../../node_modules/@pandacss/dev/bin.js', import.meta.url))
const { colorVar } = pandaNames(PREFIX)

const named = (name) => `${PREFIX}-${name}`
export const standaloneClasses = {
  card: `${named('card')} ${named('form')}`,
  heading: named('formTitle'),
  field: named('field'),
  label: named('fieldLabel'),
  input: named('fieldInput'),
  help: named('fieldHelp'),
  error: named('fieldError'),
  choice: named('fieldChoice'),
  check: named('fieldCheck'),
  actions: named('actions'),
  primary: `${named('btn')} ${named('btn--variant_primary')}`,
  secondary: `${named('btn')} ${named('btn--variant_secondary')}`,
}

const runPanda = () => {
  const folder = mkdtempSync(join(tmpdir(), 'verdant-standalone-'))
  try {
    const outfile = join(folder, 'styles.css')
    execFileSync(process.execPath, [panda, 'cssgen', '--minify', '--lightningcss', '--silent', '--cwd', STANDALONE, '--outfile', outfile], { stdio: 'inherit' })
    return readFileSync(outfile, 'utf8')
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}

const removeEmpty = (root) => {
  root.walk((node) => {
    for (let empty = node; empty.nodes?.length === 0 && empty.parent;) {
      const { parent } = empty
      empty.remove()
      empty = parent
    }
  })
}

// Panda and Lightning CSS add rules of their own: a marker, defaults for
// utilities this file has none of, and a stand-in for light-dark().
const removeToolRules = (root) => {
  root.walkRules((rule) => { if (rule.selector === '*,:before,:after,::backdrop') rule.remove() })
  root.walkDecls(/^--(made-with-panda|lightningcss-(light|dark))$/, (declaration) => { declaration.remove() })
  removeEmpty(root)
}

const onlyVariables = (root) => {
  const variables = root.clone()
  variables.walkDecls((declaration) => { if (!declaration.prop.startsWith('--')) declaration.remove() })
  removeEmpty(variables)
  return variables
}

/** The files, by path. Throws rather than return CSS with something missing. */
export const generate = () => {
  const root = postcss.parse(unlayer(runPanda()))
  removeToolRules(root)
  const classNames = Object.values(recipes).map(({ className }) => named(className))
  const problems = [...findCollisions({ tokens: themeTokens, colorVar, classNames }), ...findProblems(root, { prefix: PREFIX, colorVar })]
  if (problems.length) throw new Error(`The standalone CSS has problems:\n- ${problems.join('\n- ')}`)
  return {
    [join(PACKAGE_CSS, 'verdant.css')]: `${root}\n`,
    [join(PACKAGE_CSS, 'variables.css')]: `${onlyVariables(root)}\n`,
    [join(STANDALONE, 'example.html')]: renderPage({ title: 'Account settings, standalone CSS', stylesheet: 'verdant.css', classes: standaloneClasses }),
  }
}

if (import.meta.main) {
  for (const [path, content] of Object.entries(generate())) {
    writeFileSync(path, content)
    console.log(`${relative(process.cwd(), path)}: ${Buffer.byteLength(content)} bytes`)
  }
}
