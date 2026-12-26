// Builds the fixture pages into pilot/account-settings/dist, which is ignored
// by git and never part of the public site.
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { renderPage } from './markup.mjs'
import { siteClasses } from '../tailwind/classes.mjs'
import { buildSite, buildTailwind } from '../tailwind/build.mjs'
import { PACKAGE_CSS, standaloneClasses } from '../standalone/generate.mjs'
import { unlayer } from './unlayer.mjs'

// Served as committed. tests/standalone-css.test.mjs checks they are current.
const STANDALONE = fileURLToPath(new URL('../standalone/', import.meta.url))

const root = fileURLToPath(new URL('.', import.meta.url))
const panda = fileURLToPath(new URL('../../node_modules/@pandacss/dev/bin.js', import.meta.url))
export const DIST = join(root, 'dist')

// A copy of classes.mjs gets its own folder, so it imports prefixed code.
const PREFIXED = join(root, 'prefixed')

const buildCss = async (cwd, config, name) => {
  const runPanda = (...args) => execFileSync(process.execPath, [panda, ...args, '--cwd', cwd, '--config', join(root, config), '--silent'], { stdio: 'inherit' })
  const stylesheet = join(DIST, name)
  runPanda('codegen')
  runPanda('cssgen', '--minify', '--lightningcss', '--outfile', stylesheet)
  // Imported here because classes.mjs needs the code that codegen just wrote.
  const { pandaClasses } = await import(pathToFileURL(join(cwd, 'classes.mjs')))
  return { css: readFileSync(stylesheet, 'utf8'), classes: pandaClasses }
}

const writePage = (name, title, classes) => (
  writeFileSync(join(DIST, `${name}.html`), renderPage({ title: `Account settings, ${title}`, stylesheet: classes && `${name}.css`, classes }))
)

export const build = async () => {
  for (const folder of ['dist', 'styled-system', 'prefixed']) rmSync(join(root, folder), { recursive: true, force: true })
  mkdirSync(DIST)
  mkdirSync(PREFIXED)
  copyFileSync(join(root, 'classes.mjs'), join(PREFIXED, 'classes.mjs'))
  const reference = await buildCss(root, 'panda.config.mjs', 'panda.css')
  const prefixed = await buildCss(PREFIXED, 'panda.prefixed.config.mjs', 'prefixed.css')
  writeFileSync(join(DIST, 'unlayered.css'), unlayer(prefixed.css))
  writePage('unstyled', 'unstyled')
  writePage('panda', 'Panda', reference.classes)
  writePage('prefixed', 'Panda with a prefix', prefixed.classes)
  writePage('unlayered', 'Panda with a prefix and no layers', prefixed.classes)
  copyFileSync(join(STANDALONE, 'example.html'), join(DIST, 'standalone.html'))
  copyFileSync(join(PACKAGE_CSS, 'verdant.css'), join(DIST, 'verdant.css'))
  // The Tailwind site, before and after adopting Verdant for the form.
  for (const [name, { html, css }] of Object.entries({ 'tailwind-site': buildSite(), tailwind: buildTailwind() })) {
    writeFileSync(join(DIST, `${name}.html`), html)
    writeFileSync(join(DIST, `${name}.css`), css)
  }
  // The other way on the same site: link the standalone CSS next to Tailwind's.
  writeFileSync(join(DIST, 'tailwind-linked.html'), renderPage({
    title: 'Account settings, Tailwind with the standalone CSS',
    stylesheet: ['tailwind-site.css', 'verdant.css'],
    classes: { ...standaloneClasses, ...siteClasses },
  }))
}
