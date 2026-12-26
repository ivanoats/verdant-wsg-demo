// The published theme runtime (packages/verdant-design/src/theme-toggle.js) is a
// static file, so its constants are copies of the ones in src/theme.mjs. These
// tests fail if the two ever drift apart — which would silently break an
// explicit Light/Dark choice for anyone consuming the preset.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  themeOverrideAttr,
  themePreferenceAttr,
  themePreferenceControlName,
  themePreferenceStorageKey,
  themeResolvedAttr,
  themeTokens,
} from '../packages/verdant-design/src/theme.mjs'
import { verifiedPairings } from '../packages/verdant-design/src/tokens.mjs'

const runtime = readFileSync('packages/verdant-design/src/theme-toggle.js', 'utf8')
const constant = (name) => {
  const match = runtime.match(new RegExp(`(?:const|let|var) ${name} = (.+);`))
  assert.ok(match, `${name} not found in the published theme runtime`)
  // The runtime is plain JS, so object literals use bare keys — quote them
  // before parsing rather than eval'ing the file.
  return JSON.parse(match[1].replace(/([{,]\s*)(\w+):/g, '$1"$2":'))
}

test('published theme runtime uses the theme module attribute names', () => {
  assert.equal(constant('STORAGE_KEY'), themePreferenceStorageKey)
  assert.equal(constant('OVERRIDE_ATTR'), themeOverrideAttr)
  assert.equal(constant('PREFERENCE_ATTR'), themePreferenceAttr)
  assert.equal(constant('RESOLVED_ATTR'), themeResolvedAttr)
  assert.equal(constant('CONTROL_NAME'), themePreferenceControlName)
})

test('published theme runtime uses the theme module surface colours', () => {
  assert.deepEqual(constant('THEME_COLOR'), {
    light: themeTokens['surface.100'].light,
    dark: themeTokens['surface.100'].dark,
  })
})

test('status ink tokens are paired with their solid status fills', () => {
  const statusInkNames = ['positive.ink', 'info.ink', 'warning.ink', 'critical.ink']

  for (const name of statusInkNames) {
    assert.ok(themeTokens[name], `${name} is a public theme token`)
    assert.ok(themeTokens[name].light)
    assert.ok(themeTokens[name].dark)
    assert.ok(verifiedPairings.some((pairing) => (
      pairing.foreground === name && pairing.background === name.slice(0, -4)
    )), `${name} is checked against its status fill`)
  }
})

// Another preset may set `dark` under conditions.extend (Park UI does), which
// beats a plain value whatever the preset order. Generate real CSS to check
// that Verdant's dark theme still follows the operating system beside one.
test('dark tokens follow the OS when an earlier preset extends the dark condition', () => {
  const directory = mkdtempSync(join(tmpdir(), 'verdant-conditions-'))
  const preset = new URL('../packages/verdant-design/src/preset.mjs', import.meta.url)
  const cli = fileURLToPath(new URL('../node_modules/@pandacss/dev/bin.js', import.meta.url))
  const config = join(directory, 'panda.config.mjs')
  const output = join(directory, 'styles.css')
  try {
    writeFileSync(config, `
      import { verdantPreset } from ${JSON.stringify(fileURLToPath(preset))}
      const other = { name: 'other', conditions: { extend: { dark: '.dark &' } } }
      export default {
        presets: [other, verdantPreset],
        include: [],
        outdir: ${JSON.stringify(join(directory, 'styled-system'))},
      }
    `)
    execFileSync(process.execPath, [cli, 'cssgen', '--config', config, '--outfile', output], { stdio: 'pipe' })
    const css = readFileSync(output, 'utf8')
    const darkSurface = `--colors-surface-100: ${themeTokens['surface.100'].dark};`
    assert.match(css, new RegExp(`@media \\(prefers-color-scheme: dark\\) \\{\\s*:where\\(:root, :host\\) \\{\\s*${darkSurface}`))
    assert.doesNotMatch(css, /\.dark \{/)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

// The standalone CSS and Tailwind outputs read the values from projects that
// don't have Panda. A copy outside this workspace can't resolve it either.
test('tokens and theme load without Panda installed', () => {
  const directory = mkdtempSync(join(tmpdir(), 'verdant-values-'))
  const load = (entry) => execFileSync(process.execPath, ['--input-type=module', '--eval', `await import('./src/${entry}.mjs')`], { cwd: directory, stdio: 'pipe' })
  try {
    cpSync('packages/verdant-design/src', join(directory, 'src'), { recursive: true })
    for (const entry of ['theme-values', 'theme', 'tokens']) load(entry)
    assert.throws(() => load('preset'), /Cannot find package '@pandacss\/dev'/)
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})
