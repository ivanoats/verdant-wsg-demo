// Measures the fixture. `npm run pilot:baseline` writes baseline.json, and
// tests/account-settings.spec.mjs fails if a fresh measurement differs from it.
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { gzipSync } from 'node:zlib'
import { chromium } from '@playwright/test'
import { targets } from './expected.mjs'
import { brotli, serveFixture } from './serve.mjs'

const VERSIONS = ['unstyled', 'panda', 'prefixed', 'unlayered', 'standalone', 'tailwind-site', 'tailwind', 'tailwind-linked']
const HOSTS = new Set(['unstyled', 'tailwind-site'])
/** The page a version is measured against: the same one before Verdant. */
export const hostOf = (version) => (version.startsWith('tailwind') ? 'tailwind-site' : 'unstyled')
const VIEWPORT = { width: 1024, height: 900 }
const BASELINE = new URL('baseline.json', import.meta.url)

const sizes = (body) => ({ raw: body.length, gzip: gzipSync(body, { level: 9 }).length, brotli: brotli(body).length })

// Each stylesheet is its own response, so each is compressed on its own.
const totalSizes = (bodies) => bodies.map(sizes).reduce((total, size) => ({
  raw: total.raw + size.raw, gzip: total.gzip + size.gzip, brotli: total.brotli + size.brotli,
}), { raw: 0, gzip: 0, brotli: 0 })

// The host's own date input: what loading Verdant does to a control outside
// the form. Colors are resolved, so they can be compared between versions.
const readHostControl = (page) => page.locator('#host-date').evaluate((element) => {
  const { colorScheme, color, backgroundColor } = getComputedStyle(element)
  return { colorScheme, color, backgroundColor }
})

const readTargets = (page) => page.evaluate((ids) => Object.fromEntries(ids.map((id) => (
  [id, document.getElementById(id).getBoundingClientRect().height]
))), targets)

const visit = async (browser, origin, version, colorScheme) => {
  const context = await browser.newContext({ viewport: VIEWPORT, colorScheme })
  try {
    const page = await context.newPage()
    const requests = []
    page.on('request', (request) => { if (request.url().startsWith(origin)) requests.push(new URL(request.url()).pathname) })
    await page.goto(`${origin}/${version}.html`)
    return { requests, hostControl: await readHostControl(page), targetHeights: await readTargets(page) }
  } finally {
    await context.close()
  }
}

const measureVersion = async (browser, { origin, files }, version) => {
  const [light, dark] = await Promise.all(['light', 'dark'].map((scheme) => visit(browser, origin, version, scheme)))
  const { requests, targetHeights } = light
  const css = requests.filter((path) => path.endsWith('.css')).map((path) => files.get(path).body)
  return {
    requests: requests.length,
    transferBytes: requests.reduce((total, path) => total + files.get(path).compressed.length, 0),
    html: sizes(files.get(`/${version}.html`).body),
    css: totalSizes(css),
    // Without Verdant the heights depend on the machine's fonts, so only the
    // styled controls are worth recording.
    ...(!HOSTS.has(version) && { targetHeights }),
    hostControl: { light: light.hostControl, dark: dark.hostControl },
  }
}

export const measure = async (browser, fixture) => {
  const results = await Promise.all(VERSIONS.map((version) => measureVersion(browser, fixture, version)))
  return Object.fromEntries(VERSIONS.map((version, index) => [version, results[index]]))
}

if (import.meta.main) {
  const require = createRequire(import.meta.url)
  const fixture = await serveFixture()
  const browser = await chromium.launch()
  try {
    const baseline = {
      environment: {
        node: process.version,
        chromium: browser.version(),
        '@pandacss/dev': require('@pandacss/dev/package.json').version,
        '@playwright/test': require('@playwright/test/package.json').version,
        tailwindcss: require('tailwindcss/package.json').version,
        '@sustainablewebsites/verdant-design': require('../../packages/verdant-design/package.json').version,
      },
      versions: await measure(browser, fixture),
    }
    writeFileSync(BASELINE, `${JSON.stringify(baseline, null, 2)}\n`)
    console.log(`Wrote ${BASELINE.pathname}`)
  } finally {
    await browser.close()
    fixture.close()
  }
}
