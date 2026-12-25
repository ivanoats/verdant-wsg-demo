// Builds the fixture pages into pilot/account-settings/dist, which is ignored
// by git and never part of the public site.
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderPage } from './markup.mjs'

const root = fileURLToPath(new URL('.', import.meta.url))
const panda = fileURLToPath(new URL('../../node_modules/@pandacss/dev/bin.js', import.meta.url))
export const DIST = join(root, 'dist')

const runPanda = (...args) => execFileSync(process.execPath, [panda, ...args, '--cwd', root, '--silent'], { stdio: 'inherit' })

export const build = async () => {
  for (const folder of ['dist', 'styled-system']) rmSync(join(root, folder), { recursive: true, force: true })
  mkdirSync(DIST)
  runPanda('codegen')
  runPanda('cssgen', '--minify', '--lightningcss', '--outfile', join(DIST, 'panda.css'))
  // Imported here because classes.mjs needs the code that codegen just wrote.
  const { pandaClasses } = await import('./classes.mjs')
  writeFileSync(join(DIST, 'unstyled.html'), renderPage({ title: 'Account settings, unstyled' }))
  writeFileSync(join(DIST, 'panda.html'), renderPage({ title: 'Account settings, Panda', stylesheet: 'panda.css', classes: pandaClasses }))
}
