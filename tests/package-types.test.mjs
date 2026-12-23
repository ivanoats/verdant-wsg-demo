import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const packageRoot = new URL('../packages/verdant-design/', import.meta.url)
const { exports } = JSON.parse(readFileSync(new URL('package.json', packageRoot), 'utf8'))
const require = createRequire(import.meta.url)

const typedEntries = [
  ['.', 'preset'],
  ['./tokens', 'tokens'],
  ['./theme', 'theme'],
]

// The declarations are written by hand, so compare them with what each module
// really exports: a token set added to one and not the other fails here.
for (const [entry, name] of typedEntries) {
  test(`${entry} ships declarations that match its runtime exports`, async () => {
    // `default`, not `import`, so require() keeps resolving the package too.
    assert.deepEqual(exports[entry], { types: `./src/${name}.d.ts`, default: `./src/${name}.mjs` })

    const declarations = readFileSync(new URL(exports[entry].types, packageRoot), 'utf8')
    const declared = [...declarations.matchAll(/^export declare const (\w+)/gm)].map(([, constant]) => constant)
    if (/^export default /m.test(declarations)) declared.push('default')
    const runtime = Object.keys(await import(new URL(exports[entry].default, packageRoot)))
    assert.deepEqual(declared.sort(), runtime.sort())
  })
}

test('the package resolves through both import and require', () => {
  const name = '@sustainablewebsites/verdant-design'
  assert.ok(import.meta.resolve(name).endsWith('/src/preset.mjs'))
  assert.ok(require.resolve(name).endsWith('preset.mjs'))
})

test('theme runtime remains exported unchanged', () => {
  assert.equal(exports['./theme-toggle.js'], './src/theme-toggle.js')
})
