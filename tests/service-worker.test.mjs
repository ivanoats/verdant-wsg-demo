import test, { before } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const distFile = (name) => readFileSync(resolve(repoRoot, 'dist', name), 'utf8')
const distJson = (name) => JSON.parse(distFile(name))

before(() => {
  execFileSync('npm', ['run', 'build'], { cwd: repoRoot, stdio: 'pipe' })
})

test('production service worker normalizes pretty routes and falls back to offline content', () => {
  const sw = distFile('sw.js')
  assert.match(sw, /pathname === '\/components' \|\| pathname === '\/components\.html'/)
  assert.match(sw, /cache\.match\('\/offline\.html'\)/)
  assert.match(sw, /var SHELL = \["\/","\/components","\/404\.html","\/offline\.html"/)
})

test('reference pages are cached under one key each once visited, and never precached', () => {
  const sw = distFile('sw.js')
  const source = sw.slice(sw.indexOf('function normalizePage'), sw.indexOf("self.addEventListener('install'"))
  const normalizePage = new Function(`${source}; return normalizePage`)()
  const [, shell] = /var SHELL = (\[.*?\]);/.exec(sw)
  const { cachedOnVisit, routeAliases } = distJson('offline-cache.json')
  for (const route of cachedOnVisit) {
    assert.equal(normalizePage(route), route)
    assert.equal(normalizePage(`${route}/`), route)
    assert.equal(normalizePage(`${route}.html`), route)
    assert.ok(!JSON.parse(shell).includes(route), `${route} should not be in the precache list`)
  }
  for (const [alias, route] of Object.entries(routeAliases)) assert.equal(normalizePage(alias), route)
  assert.equal(normalizePage('/tokens-old'), null)
})

test('every page in the sitemap is built and names verdant-design.org as its address', () => {
  const urls = [...distFile('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url)
  assert.equal(urls.length, 5)
  for (const url of urls) {
    const { origin, pathname } = new URL(url)
    assert.equal(origin, 'https://verdant-design.org')
    const html = distFile(pathname === '/' ? 'index.html' : `${pathname.slice(1)}.html`)
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), `${pathname} canonical`)
    assert.doesNotMatch(html, /__[A-Z_]+__/)
  }
})

test('production service worker keeps cache ownership scoped and removes forced tab reloads', () => {
  const sw = distFile('sw.js')
  assert.match(sw, /k\.indexOf\(CACHE_PREFIX\) === 0 && k !== CACHE/)
  assert.match(sw, /event\.data && event\.data\.type === 'SKIP_WAITING'/)
  assert.doesNotMatch(sw, /tab\.navigate\(tab\.url\)/)
  // Only the legacy cache-first worker is replaced without the prompt.
  assert.match(sw, /var LEGACY_CACHE = \/\^verdant-v\\d\+\$\//)
  assert.match(sw, /LEGACY_CACHE\.test\(k\); \}\)\) return self\.skipWaiting\(\)/)
})

test('generated pages include update controls and the offline fallback page', () => {
  const index = distFile('index.html')
  const components = distFile('components.html')
  const register = distFile(`assets/${/\/assets\/(sw-register\.[^"]+\.js)/.exec(index)[1]}`)
  const offline = distFile('offline.html')
  const manifest = distJson('offline-cache.json')
  assert.deepEqual(manifest.publicRoutes, ['/', '/components'])
  assert.deepEqual(manifest.canonicalCacheKeys, ['/', '/components', '/404.html', '/offline.html'])
  assert.deepEqual(manifest.cachedOnVisit, ['/tokens', '/evidence', '/green-web'])
  assert.equal(manifest.routeAliases['/components.html'], '/components')
  assert.match(index, /href="\/components"/)
  assert.match(components, /<link rel="canonical" href="https:\/\/verdant-design\.org\/components">/)
  assert.match(index, /id="sw-update"/)
  assert.match(index, /aria-live="polite"/)
  assert.match(index, /Update now/)
  assert.match(register, /if \(!shouldRefresh \|\| refreshing\) return;/)
  assert.match(offline, /Offline for now/)
})
