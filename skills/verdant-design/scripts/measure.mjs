// Measures pages before and after a conversion, so the difference is reported
// from numbers rather than impressions.
//
//   node measure.mjs --out before.json --screens shots/before [--setup setup.mjs] URL...
//   node measure.mjs --compare before.json after.json
//
// Needs `playwright` and `@axe-core/playwright`, looked up from the current
// directory. Install them outside the site being converted if it does not
// already use them, and run this script from there.
//
// Every file it reads or writes must be inside the current directory.
//
// A setup module may export:
//   beforeLoad({ context, page })  stub third parties, set cookies
//   afterLoad({ page })            open a menu, fill a form
//
// Results are one lab load per page in Chromium. They are a comparison between
// two builds on one machine, not field data and not a conformance result.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { isAbsolute, join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string' },
    screens: { type: 'string' },
    setup: { type: 'string' },
    compare: { type: 'boolean', default: false },
  },
})

const kib = (bytes) => `${(bytes / 1024).toFixed(1)} KiB`
const pixels = (count) => `${count}px`
const fail = (message) => {
  throw new Error(message)
}

// An agent usually fills in these arguments, so a wrong path must not be able to
// overwrite or run something elsewhere on the machine.
function insideWorkingDirectory(path) {
  const absolute = resolve(process.cwd(), path)
  const fromHere = relative(process.cwd(), absolute)
  if (fromHere.startsWith('..') || isAbsolute(fromHere)) fail(`${path} is outside ${process.cwd()}`)
  return absolute
}

if (values.compare) await compare(positionals)
else await measure(positionals)

async function measure(urls) {
  if (urls.length === 0 || !values.out) {
    fail('Usage: measure.mjs --out result.json [--screens dir] [--setup setup.mjs] URL...')
  }
  const outFile = insideWorkingDirectory(values.out)
  const screensDir = values.screens ? insideWorkingDirectory(values.screens) : null
  const require = createRequire(join(process.cwd(), 'noop.js'))
  const load = async (name) => {
    try {
      return await import(pathToFileURL(require.resolve(name)).href)
    } catch (error) {
      return fail(`Could not load "${name}" from ${process.cwd()}: ${error.message}`)
    }
  }
  const playwright = await load('playwright')
  const chromium = playwright.chromium ?? playwright.default.chromium
  const axeModule = await load('@axe-core/playwright')
  const AxeBuilder = axeModule.AxeBuilder ?? axeModule.default?.AxeBuilder ?? axeModule.default
  const setup = values.setup ? await import(pathToFileURL(insideWorkingDirectory(values.setup)).href) : {}
  if (screensDir) await mkdir(screensDir, { recursive: true })

  const browser = await chromium.launch()
  const pages = []
  try {
    for (const [index, url] of urls.entries()) {
      const result = { url, transfer: null, themes: { light: null, dark: null } }
      // Separate contexts, so the two themes can load at the same time without
      // sharing a cache or changing each other's byte counts.
      await Promise.all(['light', 'dark'].map(async (colorScheme) => {
        const context = await browser.newContext({ colorScheme, viewport: { width: 1280, height: 900 } })
        const page = await context.newPage()
        page.setDefaultTimeout(15_000)
        const transfer = await recordTransfer(context, page)
        await setup.beforeLoad?.({ context, page })
        const response = await page.goto(url, { waitUntil: 'load' })
        if (!response?.ok()) fail(`${url} answered ${response?.status()}`)
        // Pages that poll never go idle, so give up quietly after a while.
        await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => null)
        // Taken before afterLoad, so interaction cost stays out of page weight.
        if (colorScheme === 'light') {
          result.transfer = transfer()
          result.elements = await page.evaluate(() => document.querySelectorAll('*').length)
        }
        await setup.afterLoad?.({ page })

        const axe = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        const summarise = (rules) => rules.map(({ id, impact, nodes }) => ({
          id, impact, count: nodes.length, targets: nodes.slice(0, 8).map((node) => node.target.join(' ')),
        }))
        if (screensDir) await page.screenshot({ path: join(screensDir, `${index + 1}-${colorScheme}.png`) })

        await page.setViewportSize({ width: 320, height: 800 })
        const overflowAt320 = await page.evaluate(widestOverflow)
        const sidewaysScrollersAt320 = await page.evaluate(sidewaysScrollers)
        if (screensDir) await page.screenshot({ path: join(screensDir, `${index + 1}-${colorScheme}-320.png`) })
        result.themes[colorScheme] = {
          violations: summarise(axe.violations),
          // Axe could not decide these. Someone has to look at them.
          needsReview: summarise(axe.incomplete),
          overflowAt320,
          // Fine for a data table or code block. Not fine for ordinary content.
          sidewaysScrollersAt320,
        }
        await context.close()
      }))
      pages.push(result)
    }
  } finally {
    await browser.close()
  }
  await writeFile(outFile, `${JSON.stringify({ measuredAt: new Date().toISOString(), pages }, null, 2)}\n`)
  for (const page of pages) print(page)
}

// Bytes over the wire, by resource type. Playwright's own response sizes leave
// out some cases, so this reads the DevTools events.
async function recordTransfer(context, page) {
  const client = await context.newCDPSession(page)
  const types = new Map()
  const totals = {}
  let requests = 0
  await client.send('Network.enable')
  await client.send('Network.setCacheDisabled', { cacheDisabled: true })
  client.on('Network.responseReceived', ({ requestId, type }) => types.set(requestId, type.toLowerCase()))
  client.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
    const type = types.get(requestId) ?? 'other'
    totals[type] = (totals[type] ?? 0) + encodedDataLength
    requests += 1
  })
  return () => ({ requests, total: Object.values(totals).reduce((sum, bytes) => sum + bytes, 0), byType: { ...totals } })
}

// How far the widest visible element sticks out past the right edge. Reading
// scrollWidth is not enough: `overflow-x: hidden` on the page hides the overflow
// from it while the content is still cut off. Runs in the page.
function widestOverflow() {
  const edge = document.documentElement.clientWidth
  const clips = (element) => {
    for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
      if (getComputedStyle(node).overflowX !== 'visible') return true
    }
    return false
  }
  let widest = 0
  for (const element of document.body.querySelectorAll('*')) {
    const box = element.getBoundingClientRect()
    if (box.width <= 1 || box.height <= 1 || box.right <= edge + widest) continue
    if (element.checkVisibility() && !clips(element)) widest = box.right - edge
  }
  return Math.round(widest)
}

// Containers whose content needs sideways scrolling. `overflow-y: auto` alone
// is enough to make one, so cut-off fields can hide here. Runs in the page.
function sidewaysScrollers() {
  return [...document.body.querySelectorAll('*')]
    .filter((element) => element.scrollWidth > element.clientWidth + 1 && element.clientWidth > 0)
    .filter((element) => ['auto', 'scroll'].includes(getComputedStyle(element).overflowX))
    .map((element) => {
      const name = element.getAttribute('aria-label') || element.id
      const label = name ? ` "${name}"` : ''
      return `<${element.localName}${label}> by ${element.scrollWidth - element.clientWidth}px`
    })
}

function countNodes(rules) {
  return rules.reduce((sum, rule) => sum + rule.count, 0)
}

function print(page) {
  console.log(`\n${page.url}`)
  console.log(`  ${kib(page.transfer.total)} in ${page.transfer.requests} requests, ${page.elements} elements`)
  for (const [type, bytes] of Object.entries(page.transfer.byType).sort((a, b) => b[1] - a[1])) {
    console.log(`    ${type.padEnd(12)} ${kib(bytes)}`)
  }
  for (const [theme, result] of Object.entries(page.themes)) {
    console.log(`  ${theme}: ${countNodes(result.violations)} axe failures, ${countNodes(result.needsReview)} to review by hand, ${result.overflowAt320}px overflow at 320px`)
    for (const scroller of result.sidewaysScrollersAt320) console.log(`    scrolls sideways at 320px: ${scroller}`)
    for (const rule of result.violations) console.log(`    ${rule.id} x${rule.count}: ${rule.targets[0]}`)
  }
}

async function compare(files) {
  if (files.length !== 2) fail('Usage: measure.mjs --compare before.json after.json')
  const [before, after] = await Promise.all(files.map(async (file) => JSON.parse(await readFile(insideWorkingDirectory(file), 'utf8')).pages))
  if (before.length !== after.length) fail('The two files measure a different number of pages.')
  const row = (label, was, now, format = String) => {
    const sign = now > was ? '+' : '-'
    const change = now === was ? 'no change' : `${sign}${format(Math.abs(now - was))}`
    console.log(`| ${label} | ${format(was)} | ${format(now)} | ${change} |`)
  }
  before.forEach((old, index) => {
    const current = after[index]
    console.log(`\n### ${new URL(current.url).pathname}${new URL(current.url).search}\n\n| Measure | Before | After | Change |\n| --- | --- | --- | --- |`)
    row('Transfer', old.transfer.total, current.transfer.total, kib)
    for (const type of new Set([...Object.keys(old.transfer.byType), ...Object.keys(current.transfer.byType)])) {
      row(`Transfer: ${type}`, old.transfer.byType[type] ?? 0, current.transfer.byType[type] ?? 0, kib)
    }
    row('Requests', old.transfer.requests, current.transfer.requests)
    row('Elements', old.elements, current.elements)
    for (const theme of ['light', 'dark']) {
      row(`Axe failures, ${theme}`, countNodes(old.themes[theme].violations), countNodes(current.themes[theme].violations))
      row(`To review by hand, ${theme}`, countNodes(old.themes[theme].needsReview), countNodes(current.themes[theme].needsReview))
      row(`Overflow at 320px, ${theme}`, old.themes[theme].overflowAt320, current.themes[theme].overflowAt320, pixels)
      row(`Sideways scrollers at 320px, ${theme}`, old.themes[theme].sidewaysScrollersAt320.length, current.themes[theme].sidewaysScrollersAt320.length)
    }
  })
}
