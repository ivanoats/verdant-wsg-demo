// Installs the packed tarball in projects of its own, one per Panda major, so a
// dependency hidden by this workspace's node_modules fails here. Needs the npm
// registry, so it runs apart from the unit tests.
import { after, before, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { pandaNames } from '../packages/verdant-design/src/panda.mjs'
import { themeTokens } from '../packages/verdant-design/src/theme.mjs'

const run = promisify(execFile)
const packageRoot = fileURLToPath(new URL('../packages/verdant-design/', import.meta.url))
const PANDA_VERSIONS = ['1.12.3', '2.8.0']
const PREFIXES = {
  none: undefined,
  // Capitals too: Panda rewrites them in variable names but not in classes.
  both: { cssVar: 'myApp', className: 'myApp' },
}
const EXPECTED = {
  none: { variable: '--colors-', className: '' },
  both: { variable: '--my-app-colors-', className: 'myApp-' },
}

const configFor = (prefix) => `
import { createVerdantPreset, verdantPreset } from '@sustainablewebsites/verdant-design'
const prefix = ${JSON.stringify(prefix)}
export default {
  ...(prefix && { prefix }),
  presets: ['@pandacss/preset-base', prefix ? createVerdantPreset({ prefix }) : verdantPreset],
  include: [],
  outdir: 'styled-system',
  staticCss: { recipes: { button: ['*'], card: ['*'], fieldInput: ['*'], fieldCheck: ['*'], fieldChoice: ['*'], switchTrack: ['*'], themePicker: ['*'] } },
}
`

let workspace
let tarball
before(async () => {
  workspace = await mkdtemp(join(tmpdir(), 'verdant-consumers-'))
  const { stdout } = await run('npm', ['pack', '--json', '--pack-destination', workspace], { cwd: packageRoot })
  tarball = join(workspace, JSON.parse(stdout)[0].filename)
})
after(() => rm(workspace, { recursive: true, force: true }))

describe('packed package', { concurrency: true }, () => {
  for (const version of PANDA_VERSIONS) {
    test(`builds in a project of its own on Panda ${version}`, async (t) => {
      const project = await mkdtemp(join(workspace, 'project-'))
      await writeFile(join(project, 'package.json'), '{ "private": true, "type": "module" }')
      await run('npm', [
        'install', '--ignore-scripts', '--no-audit', '--no-fund',
        tarball, `@pandacss/dev@${version}`, `@pandacss/preset-base@${version}`,
      ], { cwd: project })

      for (const [name, prefix] of Object.entries(PREFIXES)) {
        await t.test(`with prefix: ${name}`, async () => {
          const config = `panda.${name}.config.mjs`
          await writeFile(join(project, config), configFor(prefix))
          await run('npx', ['--no-install', 'panda', 'cssgen', '--config', config, '--outfile', `${name}.css`], { cwd: project })
          const css = await readFile(join(project, `${name}.css`), 'utf8')

          const { variable, className } = EXPECTED[name]
          const colorVars = new Set(css.match(/--[\w-]*?colors-[\w-]+/g))
          assert.deepEqual([...colorVars].filter((found) => !found.startsWith(variable)), [])

          // Panda defines each color as a token, and the explicit choices and
          // increased contrast override it. Both have to use the same name.
          const names = (tokens) => Object.keys(tokens).map((token) => pandaNames(prefix).colorVar(token)).sort()
          const declared = [...css.matchAll(/(--[\w-]*?colors-[\w-]+):\s*[^;}]+/g)]
          const unique = (matches) => [...new Set(matches.map(([, found]) => found))].sort()
          assert.deepEqual(unique(declared.filter(([text]) => !text.includes('!important'))), names(themeTokens))
          assert.deepEqual(unique(declared.filter(([text]) => text.includes('!important'))), names(themeTokens))

          const verdantClasses = new Set([...css.matchAll(/\.((?:\w+-)?(?:btn|card|fieldInput|fieldCheck|fieldChoice|switchTrack|themePicker))\b/g)].map(([, found]) => found))
          assert.deepEqual(
            [...verdantClasses].sort(),
            ['btn', 'card', 'fieldCheck', 'fieldChoice', 'fieldInput', 'switchTrack', 'themePicker'].map((recipe) => `${className}${recipe}`).sort(),
          )
        })
      }
    })
  }
})
