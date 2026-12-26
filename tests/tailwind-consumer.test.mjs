// Installs the packed package in empty projects without Panda and follows
// docs/STANDALONE-CSS.md and docs/TAILWIND.md. Needs the npm registry, so it
// runs apart from the unit tests.
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { buildTailwind, copyExample } from '../pilot/tailwind/build.mjs'
import packageJson from '../package.json' with { type: 'json' }

const run = promisify(execFile)
const { tailwindcss, '@tailwindcss/cli': cli } = packageJson.devDependencies
const packageRoot = fileURLToPath(new URL('../packages/verdant-design/', import.meta.url))
const NAME = '@sustainablewebsites/verdant-design'

let workspace
let tarball
before(async () => {
  workspace = await mkdtemp(join(tmpdir(), 'verdant-css-consumers-'))
  const { stdout } = await run('npm', ['pack', '--json', '--pack-destination', workspace], { cwd: packageRoot })
  tarball = join(workspace, JSON.parse(stdout)[0].filename)
})
after(() => rm(workspace, { recursive: true, force: true }))

const install = async (...packages) => {
  const project = await mkdtemp(join(workspace, 'project-'))
  await writeFile(join(project, 'package.json'), '{ "private": true }')
  await run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', tarball, ...packages], { cwd: project })
  const lock = JSON.parse(await readFile(join(project, 'package-lock.json'), 'utf8'))
  return { project, installed: Object.keys(lock.packages).filter(Boolean) }
}

test('the CSS files install by themselves, with no Panda and no other package', async () => {
  const { project, installed } = await install()
  assert.deepEqual(installed, [`node_modules/${NAME}`])
  const { resolve } = createRequire(join(project, 'index.js'))
  for (const name of ['verdant.css', 'variables.css', 'tailwind.css']) {
    assert.equal(await readFile(resolve(`${NAME}/${name}`), 'utf8'), await readFile(join(packageRoot, 'css', name), 'utf8'))
  }
})

test('the example builds in a project with Tailwind and no Panda', async () => {
  const { project, installed } = await install(`tailwindcss@${tailwindcss}`, `@tailwindcss/cli@${cli}`)
  assert.deepEqual(installed.filter((path) => path.includes('pandacss')), [])
  copyExample(project)
  await run('npx', ['--no-install', '@tailwindcss/cli', '-i', 'app.css', '-o', 'tailwind.css', '--minify'], { cwd: project })
  assert.equal(await readFile(join(project, 'tailwind.css'), 'utf8'), buildTailwind().css)
})
