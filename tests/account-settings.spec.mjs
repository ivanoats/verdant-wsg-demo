// The portability pilot's account settings form (docs/portable-verdant-plan.md).
// Panda is the reference. The next two are the same form with Panda's prefix
// option, inside and outside cascade layers, then the standalone CSS, which
// tests/standalone-css.spec.mjs covers further. On a site that uses
// Tailwind there are two: utilities, and the standalone CSS linked next to them
// (tests/tailwind.spec.mjs). A later version joins by adding its name to STYLED.
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
import { highContrastTokens, themeTokens } from '../packages/verdant-design/src/theme.mjs'
import { highContrastMinimum } from '../packages/verdant-design/src/tokens.mjs'
import { byteLimits, colorPairs, controls, focusOffsets, focusRing, minimumTarget, targets } from '../pilot/account-settings/expected.mjs'
import { hostOf, measure } from '../pilot/account-settings/measure.mjs'
import { serveFixture } from '../pilot/account-settings/serve.mjs'
import { contrast } from '../scripts/lib/contrast.mjs'

const ORIGIN = 'http://127.0.0.1:4174'
const STYLED = ['panda', 'prefixed', 'unlayered', 'standalone', 'tailwind', 'tailwind-linked']
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const MINIMUM = { text: 4.5, functional: 3 }

// Each theme arrives two ways: from the system, and from an explicit choice
// made while the system asks for the other one.
const THEMES = ['light', 'dark'].flatMap((theme) => (
  ['no-preference', 'more'].flatMap((level) => [
    { theme, contrast: level, system: theme },
    { theme, contrast: level, system: theme === 'light' ? 'dark' : 'light', override: theme },
  ])
))
const nameOf = ({ theme, contrast: level, override }) => (
  `${theme}${level === 'more' ? ', increased contrast' : ''}${override ? ', chosen against the system' : ''}`
)

const open = async (page, version, mode = { system: 'light', contrast: 'no-preference' }) => {
  await page.emulateMedia({ colorScheme: mode.system, contrast: mode.contrast, reducedMotion: 'reduce' })
  await page.goto(`${ORIGIN}/${version}.html`)
  if (mode.override) {
    await page.evaluate((theme) => {
      document.documentElement.setAttribute('data-theme-override', theme)
      document.documentElement.setAttribute('data-theme-resolved', theme)
    }, mode.override)
  }
}

const toHex = (color) => {
  const channels = color.match(/^rgb\((\d+), (\d+), (\d+)\)$/)
  if (!channels) throw new Error(`Expected an opaque color, got ${color}`)
  return `#${channels.slice(1).map((value) => Number(value).toString(16).padStart(2, '0')).join('')}`
}
const tokenValue = (name, { theme, contrast: level }) => (
  (level === 'more' && highContrastTokens[name]?.[theme]) || themeTokens[name][theme]
)

// The color drawn, and the first opaque background behind it. Fills, borders
// and rings are seen against what surrounds the element.
const readPair = (page, { element, property }) => page.locator(element).evaluate((target, name) => {
  const backgroundBehind = (node) => {
    const { backgroundColor } = getComputedStyle(node)
    return backgroundColor === 'rgba(0, 0, 0, 0)' && node.parentElement ? backgroundBehind(node.parentElement) : backgroundColor
  }
  return {
    drawn: getComputedStyle(target)[name],
    behind: backgroundBehind(name === 'color' ? target : target.parentElement),
  }
}, property)

const reach = {
  hover: (page, element) => page.locator(element).hover(),
  focus: async (page, element) => {
    await page.locator(element).focus()
    // Scripted focus only counts as keyboard focus after a key press.
    await page.keyboard.press('Shift')
  },
  checked: (page, element) => page.locator(element).check(),
}

for (const version of ['unstyled', ...STYLED]) {
  test(`${version} form exposes the expected roles, names, descriptions and states`, async ({ page }) => {
    await open(page, version)
    const form = page.getByRole('form', { name: 'Account settings', exact: true })
    await expect(form.locator('input, button')).toHaveCount(controls.length)
    for (const { id, role, name, description, readOnly = false, disabled = false, invalid = false } of controls) {
      const control = form.locator(`#${id}`)
      await expect(control).toHaveRole(role)
      await expect(control).toHaveAccessibleName(name)
      await expect(control).toHaveAccessibleDescription(description)
      await expect(control).toBeEnabled({ enabled: !disabled })
      if (role === 'textbox') {
        await expect(control).toHaveJSProperty('readOnly', readOnly)
        expect(await control.getAttribute('aria-invalid'), `${id} aria-invalid`).toBe(invalid ? 'true' : null)
      }
    }
  })

  test(`${version} form works from the keyboard in page order`, async ({ page }) => {
    await open(page, version)
    const focused = () => page.evaluate(() => document.activeElement.id)
    const visited = []
    for (const { tab } of controls) {
      if (!tab) continue
      await page.keyboard.press('Tab')
      visited.push(await focused())
    }
    expect(visited).toEqual(controls.filter(({ tab }) => tab).map(({ id }) => id))
    await page.keyboard.press('Tab')
    expect(await focused(), 'focus leaves the form').toBe('host-date')

    const updates = page.locator('#updates')
    await updates.focus()
    await page.keyboard.press('Space')
    await expect(updates).toBeChecked()
    await page.locator('#updates-choice span').click()
    await expect(updates).not.toBeChecked()

    await page.evaluate(() => {
      window.actions = []
      document.querySelector('form').addEventListener('submit', (event) => { event.preventDefault(); window.actions.push('save') })
      document.getElementById('cancel').addEventListener('click', () => window.actions.push('cancel'))
    })
    for (const [id, key] of [['save', 'Enter'], ['save', 'Space'], ['cancel', 'Enter'], ['cancel', 'Space']]) {
      await page.locator(`#${id}`).focus()
      await page.keyboard.press(key)
    }
    expect(await page.evaluate(() => window.actions)).toEqual(['save', 'save', 'cancel', 'cancel'])
  })
}

for (const version of STYLED) {
  for (const mode of THEMES) {
    test(`${version} form colors match the tokens and pass contrast in ${nameOf(mode)}`, async ({ page }) => {
      await open(page, version, mode)
      const minimums = mode.contrast === 'more' ? highContrastMinimum : MINIMUM
      for (const pair of colorPairs) {
        await page.mouse.move(0, 0)
        if (pair.state) await reach[pair.state](page, pair.element)
        const { drawn, behind } = await readPair(page, pair)
        expect.soft(toHex(drawn), `${pair.use} color`).toBe(tokenValue(pair.color, mode))
        expect.soft(toHex(behind), `${pair.use} background`).toBe(tokenValue(pair.on, mode))
        expect.soft(contrast(toHex(drawn), toHex(behind)), `${pair.use} contrast`).toBeGreaterThanOrEqual(minimums[pair.category])
      }
      const { violations } = await new AxeBuilder({ page }).include('#account-settings').withTags(WCAG_TAGS).analyze()
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`)).toEqual([])
    })
  }

  for (const level of ['no-preference', 'more']) {
    test(`${version} form shows a focus ring on every control with contrast ${level}`, async ({ page }) => {
      const mode = { theme: 'light', system: 'light', contrast: level }
      await open(page, version, mode)
      const width = level === 'more' ? focusRing.increasedContrastWidth : focusRing.width
      for (const { id, tab } of controls) {
        if (!tab) continue
        await page.keyboard.press('Tab')
        await expect(page.locator(`#${id}`)).toBeFocused()
        const ring = await page.locator(`#${id}`).evaluate((element) => {
          const { outlineWidth, outlineStyle, outlineColor, outlineOffset } = getComputedStyle(element)
          return { width: outlineWidth, style: outlineStyle, color: outlineColor, offset: outlineOffset }
        })
        expect.soft({ ...ring, color: toHex(ring.color) }, `${id} focus ring`).toEqual({
          width: `${width}px`, style: focusRing.style, color: tokenValue(focusRing.color, mode), offset: `${focusOffsets[id]}px`,
        })
      }
    })
  }

  test(`${version} form targets are at least ${minimumTarget}px and fit a 320px screen`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 })
    await open(page, version)
    for (const id of targets) {
      const { width, height } = await page.locator(`#${id}`).boundingBox()
      expect.soft(width, `${id} width`).toBeGreaterThanOrEqual(minimumTarget)
      expect.soft(height, `${id} height`).toBeGreaterThanOrEqual(minimumTarget)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  })

  test(`${version} form keeps its boundaries, states and focus in forced colors`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark', forcedColors: 'active', reducedMotion: 'reduce' })
    await page.goto(`${ORIGIN}/${version}.html`)
    await page.locator('#updates').check()
    const styles = await page.evaluate(() => {
      const read = (id, pseudo) => {
        const { borderTopWidth, borderTopStyle, borderTopColor, backgroundColor, opacity } = getComputedStyle(document.getElementById(id), pseudo)
        return { borderTopWidth, borderTopStyle, borderTopColor, backgroundColor, opacity }
      }
      return { canvas: getComputedStyle(document.body).backgroundColor, email: read('email'), error: read('backup-email'), organization: read('organization'), save: read('save'), cancel: read('cancel'), tick: read('updates', '::before') }
    })
    for (const id of ['email', 'error', 'organization', 'save', 'cancel']) {
      expect.soft(styles[id].borderTopStyle, `${id} border`).toBe('solid')
      expect.soft(styles[id].borderTopColor, `${id} border color`).not.toBe(styles.canvas)
    }
    expect.soft(styles.error.borderTopWidth, 'the error is marked without color').toBe('2px')
    expect.soft(styles.organization.opacity, 'disabled text is not faded twice').toBe('1')
    expect.soft(styles.tick.backgroundColor, 'the tick stays visible').not.toBe(styles.canvas)
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle)).toBe('solid')
  })
}

// Two rules a host page may well have, outside any layer. The standalone CSS
// drops its layers because of the first result here (ADR 0007).
const HOST_RULES = 'button { background: transparent; border: 0; } * { padding: 0; }'
const readBoxes = (page) => page.evaluate(() => Object.fromEntries(['account-settings', 'email', 'updates-choice', 'save', 'cancel'].map((id) => {
  const { backgroundColor, borderTopWidth, borderTopStyle, borderTopColor, paddingTop, paddingLeft } = getComputedStyle(document.getElementById(id))
  return [id, { backgroundColor, borderTopWidth, borderTopStyle, borderTopColor, paddingTop, paddingLeft }]
})))

test('host button and padding rules override Verdant inside cascade layers', async ({ page }) => {
  await open(page, 'prefixed')
  await page.addStyleTag({ content: HOST_RULES })
  const { save, cancel } = await readBoxes(page)
  expect(save).toMatchObject({ backgroundColor: 'rgba(0, 0, 0, 0)', paddingLeft: '0px' })
  expect(cancel).toMatchObject({ borderTopWidth: '0px', paddingLeft: '0px' })
})

for (const version of ['unlayered', 'standalone', 'tailwind-linked']) {
  for (const system of ['light', 'dark']) {
    for (const level of ['no-preference', 'more']) {
      test(`host button and padding rules leave the ${version} form alone in ${system} with contrast ${level}`, async ({ page }) => {
        await open(page, version, { system, contrast: level })
        const before = await readBoxes(page)
        expect(before.save.paddingLeft).toBe('16px')
        await page.addStyleTag({ content: HOST_RULES })
        expect(await readBoxes(page)).toEqual(before)
      })
    }
  }
}

test('the recorded baseline matches a fresh measurement and stays within the size limits', async ({ browser }) => {
  const fixture = await serveFixture()
  try {
    const { versions } = JSON.parse(readFileSync(new URL('../pilot/account-settings/baseline.json', import.meta.url), 'utf8'))
    expect(await measure(browser, fixture), 'If the change is intended, run npm run pilot:baseline and review the difference').toEqual(versions)
    // Two stylesheets are two responses, each compressed on its own.
    expect(versions['tailwind-linked'].css.brotli).toBe(versions['tailwind-site'].css.brotli + versions.standalone.css.brotli)
    expect(versions['tailwind-linked'].css.gzip).toBe(versions['tailwind-site'].css.gzip + versions.standalone.css.gzip)
    for (const [version, { html, css, transferBytes }] of Object.entries(versions)) {
      expect.soft(html.brotli + css.brotli, `${version} files add up to the page`).toBe(transferBytes)
    }
    for (const version of STYLED) {
      expect.soft(versions[version].css.brotli, `${version} CSS bytes`).toBeLessThanOrEqual(byteLimits.css)
      expect.soft(versions[version].transferBytes - versions[hostOf(version)].transferBytes, `${version} bytes added to the page`).toBeLessThanOrEqual(byteLimits.added)
    }
  } finally {
    fixture.close()
  }
})
