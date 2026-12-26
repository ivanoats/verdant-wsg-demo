// Builds the page the way a site would: a folder of its own with the files from
// the README, where Tailwind finds the classes itself. The folder is outside
// this repository, so nothing else here is scanned.
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { TAILWIND, sitePage } from './generate.mjs'

const modules = fileURLToPath(new URL('../../node_modules', import.meta.url))
const VARIABLES = fileURLToPath(new URL('../standalone/verdant-variables.css', import.meta.url))

/** Puts the example's files in a folder: the page, the entry stylesheet and Verdant's two files. */
export const copyExample = (folder) => {
  copyFileSync(join(TAILWIND, 'example.html'), join(folder, 'index.html'))
  copyFileSync(join(TAILWIND, 'app.css'), join(folder, 'app.css'))
  copyFileSync(join(TAILWIND, 'verdant-theme.css'), join(folder, 'verdant-theme.css'))
  copyFileSync(VARIABLES, join(folder, 'verdant-variables.css'))
}

const inProject = (prepare) => {
  const folder = mkdtempSync(join(tmpdir(), 'verdant-tailwind-'))
  try {
    symlinkSync(modules, join(folder, 'node_modules'), 'junction')
    prepare(folder)
    execFileSync(process.execPath, [join(modules, '@tailwindcss/cli/dist/index.mjs'), '--input', 'app.css', '--output', 'out.css', '--minify'], { cwd: folder, stdio: ['ignore', 'ignore', 'pipe'] })
    return { html: readFileSync(join(folder, 'index.html'), 'utf8'), css: readFileSync(join(folder, 'out.css'), 'utf8') }
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}

/** The form in Tailwind with Verdant's theme. `extraCss` is added to the site's own stylesheet. */
export const buildTailwind = (extraCss = '') => inProject((folder) => {
  copyExample(folder)
  if (extraCss) writeFileSync(join(folder, 'app.css'), `${readFileSync(join(folder, 'app.css'), 'utf8')}\n${extraCss}`)
})

/** Verdant imported and nothing using it: what the two files cost by themselves. */
export const buildUnused = () => inProject((folder) => {
  copyExample(folder)
  writeFileSync(join(folder, 'index.html'), sitePage())
})

/** The same site without Verdant, which the Tailwind version is measured against. */
export const buildSite = () => inProject((folder) => {
  writeFileSync(join(folder, 'index.html'), sitePage())
  writeFileSync(join(folder, 'app.css'), '@import "tailwindcss";\n')
})
