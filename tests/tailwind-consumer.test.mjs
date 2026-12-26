// Follows pilot/tailwind/README.md in an empty project with only Tailwind
// installed. Needs the npm registry, so it runs apart from the unit tests.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { buildTailwind, copyExample } from '../pilot/tailwind/build.mjs'
import packageJson from '../package.json' with { type: 'json' }

const run = promisify(execFile)
const { tailwindcss, '@tailwindcss/cli': cli } = packageJson.devDependencies

test('the example builds in a project with Tailwind and no Panda', async () => {
  const project = await mkdtemp(join(tmpdir(), 'verdant-tailwind-consumer-'))
  try {
    await writeFile(join(project, 'package.json'), '{ "private": true }')
    await run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', `tailwindcss@${tailwindcss}`, `@tailwindcss/cli@${cli}`], { cwd: project })
    copyExample(project)
    await run('npx', ['--no-install', '@tailwindcss/cli', '-i', 'app.css', '-o', 'tailwind.css', '--minify'], { cwd: project })
    assert.equal(await readFile(join(project, 'tailwind.css'), 'utf8'), buildTailwind().css)
    const { packages } = JSON.parse(await readFile(join(project, 'package-lock.json'), 'utf8'))
    assert.deepEqual(Object.keys(packages).filter((name) => /pandacss|verdant/.test(name)), [])
  } finally {
    await rm(project, { recursive: true, force: true })
  }
})
