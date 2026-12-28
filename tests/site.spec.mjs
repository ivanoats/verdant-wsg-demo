import { readFile } from 'node:fs/promises'
import { test, expect } from '@playwright/test'
import { highContrastTokens, themeTokens } from '@sustainablewebsites/verdant-design/theme'

// WCAG relative-luminance contrast between two computed rgb()/rgba() colors.
const contrast = ({ foreground, background }) => {
  const parse = (rgb) => rgb.match(/\d+(?:\.\d+)?/g).slice(0, 3).map((value) => Number(value) / 255)
  const channel = (value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
  const luminance = (rgb) => {
    const [r, g, b] = parse(rgb).map(channel)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [light, dark] = [luminance(foreground), luminance(background)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

const underline = (locator) => locator.evaluate((link) => getComputedStyle(link).textDecorationLine)
const expectNoHorizontalScroll = async (page) => {
  const widths = await page.evaluate(() => ({ viewport: window.innerWidth, scroll: document.documentElement.scrollWidth }))
  expect(widths.scroll).toBeLessThanOrEqual(widths.viewport + 1)
}
const rootAttr = (page, name) => page.evaluate((attr) => document.documentElement.getAttribute(attr), name)

test('a11y affordances stay visible at narrow widths', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  await page.goto('/components')

  const field = page.locator('#site-url')
  const describedBy = await field.getAttribute('aria-describedby')
  expect(describedBy).toBeTruthy()
  for (const id of describedBy.trim().split(/\s+/)) {
    await expect(page.locator(`#${id}`)).toBeVisible()
    await expect(page.locator(`#${id}`)).not.toHaveText('')
  }
  await expectNoHorizontalScroll(page)

  // The placeholder is measured against the first opaque background behind the field.
  const placeholder = await field.evaluate((input) => {
    let node = input
    let background = 'rgba(0, 0, 0, 0)'
    while (node && /rgba\(.*,\s*0\)$|transparent/.test(background)) {
      background = getComputedStyle(node).backgroundColor
      node = node.parentElement
    }
    return { foreground: getComputedStyle(input, '::placeholder').color, background }
  })
  expect(contrast(placeholder)).toBeGreaterThanOrEqual(4.5)

  await page.goto('/')
  const proseLink = page.locator('main').getByRole('link', { name: 'W3C Web Sustainability Guidelines', exact: true }).first()
  await expect(proseLink).toBeVisible()
  expect(await underline(proseLink)).toContain('underline')

  await expectNoHorizontalScroll(page)

  await page.keyboard.press('Tab')
  const skipLink = page.getByRole('link', { name: /skip to content/i })
  await expect(skipLink).toBeFocused()
  await expect.poll(() => skipLink.evaluate((link) => link.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0)

  const response = await page.goto('/missing-route')
  expect(response?.status()).toBe(404)
  const recoveryLink = page.getByRole('link', { name: /back to the overview/i })
  await expect(recoveryLink).toBeVisible()
  expect(await underline(recoveryLink)).toContain('underline')
})

test('theme preference persists and system mode tracks OS changes', async ({ page }) => {
  const choice = (value) => page.locator(`input[name="theme-preference"][value="${value}"]`)
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/components')

  await choice('dark').check()
  await expect.poll(() => rootAttr(page, 'data-theme-resolved')).toBe('dark')
  await expect.poll(() => page.evaluate(() => localStorage.getItem('verdant-theme-preference'))).toBe('dark')

  // An explicit choice ignores the OS preference and survives navigation.
  await page.emulateMedia({ colorScheme: 'light' })
  await expect.poll(() => rootAttr(page, 'data-theme-resolved')).toBe('dark')
  await page.goto('/')
  await expect(choice('dark')).toBeChecked()
  expect(await rootAttr(page, 'data-theme-override')).toBe('dark')

  // System hands control back to prefers-color-scheme, live.
  await choice('system').check()
  await expect.poll(() => rootAttr(page, 'data-theme-resolved')).toBe('light')
  expect(await rootAttr(page, 'data-theme-override')).toBeNull()
  expect(await page.evaluate(() => localStorage.getItem('verdant-theme-preference'))).toBeNull()
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect.poll(() => rootAttr(page, 'data-theme-resolved')).toBe('dark')
})

test('motion preview is bounded and reduced-motion safe', async ({ page }) => {
  const spinnerClass = () => page.locator('#demo-spinner').getAttribute('class')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/components')

  const button = page.locator('#motion-preview')
  const status = page.locator('#motion-preview-status')
  await expect(status).toHaveText(/static by default/i)

  await button.click()
  await expect(status).toHaveText(/preview running/i)
  expect(await spinnerClass()).toContain('spinner--preview_true')
  // The preview stops on its own after about four seconds.
  await expect(status).toHaveText(/preview finished/i, { timeout: 8000 })
  expect(await spinnerClass()).not.toContain('spinner--preview_true')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/components')
  await expect(status).toHaveText(/reduced motion is enabled/i)
  await button.click()
  await expect(status).toHaveText(/reduced motion is enabled/i)
  expect(await spinnerClass()).not.toContain('spinner--preview_true')
})

test('increased contrast swaps in stronger tokens and thicker boundaries', async ({ page }) => {
  const tokenValue = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--colors-ink-muted').trim())
  const borderWidth = () => page.locator('#site-url').evaluate((input) => getComputedStyle(input).borderTopWidth)
  const choice = (value) => page.locator(`input[name="theme-preference"][value="${value}"]`)

  await page.emulateMedia({ colorScheme: 'light', contrast: 'more' })
  await page.goto('/components')
  expect(await tokenValue()).toBe(highContrastTokens['ink.muted'].light)
  expect(await borderWidth()).toBe('2px')

  // System mode follows the OS into dark, still with the stronger set.
  await page.emulateMedia({ colorScheme: 'dark', contrast: 'more' })
  await expect.poll(tokenValue).toBe(highContrastTokens['ink.muted'].dark)

  // An explicit theme choice keeps the stronger set for that theme.
  await choice('light').check()
  await expect.poll(tokenValue).toBe(highContrastTokens['ink.muted'].light)

  // Without the preference, the explicit theme's standard values return.
  await page.emulateMedia({ contrast: 'no-preference' })
  await expect.poll(tokenValue).toBe(themeTokens['ink.muted'].light)
  expect(await borderWidth()).toBe('1px')
})

test('the hero links to the green web page', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'What is the green web?' }).click()
  await expect(page).toHaveURL(/\/green-web$/)
  await expect(page.getByRole('heading', { level: 1, name: 'What is the Green Web?' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Get in touch' })).toHaveAttribute('href', 'https://sustainaweb.netlify.app/contact')
  await page.setViewportSize({ width: 320, height: 900 })
  await expectNoHorizontalScroll(page)
})

test('jump links reach every section of the long reference pages', async ({ page }) => {
  for (const path of ['/components', '/tokens']) {
    await page.goto(path)
    const links = page.getByRole('navigation', { name: 'On this page' }).getByRole('link')
    const targets = await links.evaluateAll((nodes) => nodes.map((node) => [node.getAttribute('href').slice(1), node.textContent]))
    const headings = await page.locator('main h2').evaluateAll((nodes) => nodes.map((node) => [node.id, node.textContent]))
    expect(targets.length).toBeGreaterThan(5)
    expect(targets).toEqual(headings)
    await links.last().click()
    await expect(page.locator(`#${targets.at(-1)[0]}`)).toBeInViewport()
  }
})

test('copy buttons copy their own code example, or select it when copying is blocked', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/components')
  const button = page.getByRole('button', { name: 'Copy Panda example for Buttons' })
  const code = await page.locator('figure', { has: button }).locator('code').textContent()
  await button.click()
  await expect(page.locator('#copy-status')).toHaveText('Copied the Panda example for Buttons.')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code)

  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('blocked')) })
  await page.getByRole('button', { name: 'Copy HTML example for Links' }).click()
  await expect(page.locator('#copy-status')).toHaveText(/copying was blocked/i)
  expect(await page.evaluate(() => window.getSelection().toString())).toContain('field guidance')
})

test('a later copy keeps its message when an earlier one would have expired', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.clock.install()
  await page.goto('/components')
  const button = (name) => page.locator('[data-copy]', { hasText: `${name} example for Buttons` })
  const status = page.locator('#copy-status')
  await button('HTML').click()
  await expect(status).toHaveText('Copied the HTML example for Buttons.')
  await page.clock.runFor(3000)
  await button('Panda').click()
  await expect(status).toHaveText('Copied the Panda example for Buttons.')
  await expect(button('HTML')).toHaveText(/^Copy\b/)
  await page.clock.runFor(2000)
  await expect(status).toHaveText('Copied the Panda example for Buttons.')
  await expect(button('Panda')).toHaveText(/^Copied/)
  await page.clock.runFor(2500)
  await expect(status).toHaveText('')
  await expect(button('Panda')).toHaveText(/^Copy\b/)
})

test('the layout HTML example is styled when pasted', async ({ page }) => {
  await page.goto('/components')
  const figure = page.locator('figure', { has: page.locator('[data-copy]', { hasText: 'HTML example for Layout' }) })
  const code = await figure.locator('code').textContent()
  const styles = await page.evaluate((html) => {
    const host = document.createElement('div')
    host.innerHTML = html
    document.body.append(host)
    const style = (selector) => getComputedStyle(host.querySelector(selector))
    return { page: style('main').maxWidth, section: style('section').rowGap, results: style('ul').display }
  }, code)
  expect(styles).toEqual({ page: '1080px', section: '24px', results: 'grid' })
})

test('code examples are readable without scripts, and dead copy buttons stay hidden', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/components')
  await expect(page.locator('main figure code').first()).toBeVisible()
  await expect(page.locator('[data-copy]').first()).toBeHidden()
  await context.close()
})

test('the reference pages fit a 320px screen and are reachable from the header', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  await page.goto('/')
  for (const name of ['Tokens', 'Evidence']) {
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name }).click()
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
    await expectNoHorizontalScroll(page)
  }
})

test('text follows the browser font-size setting', async ({ page }) => {
  await page.goto('/')
  const size = (selector) => page.locator(selector).first().evaluate((node) => Number.parseFloat(getComputedStyle(node).fontSize))
  const before = { body: await size('body'), title: await size('h1') }
  // Rem units resolve against the root, which is what the browser setting changes.
  await page.evaluate(() => document.documentElement.style.setProperty('font-size', '32px'))
  expect(await size('body')).toBe(before.body * 2)
  expect(await size('h1')).toBe(before.title * 2)
  await page.setViewportSize({ width: 375, height: 900 })
  await expectNoHorizontalScroll(page)
})

const boxStyle = (locator) => locator.evaluate((el) => {
  const { borderTopColor, borderTopWidth, backgroundColor, opacity } = getComputedStyle(el)
  const mark = getComputedStyle(el, '::before')
  return { border: borderTopColor, width: borderTopWidth, background: backgroundColor, opacity, mark: mark.content === 'none' ? null : mark.backgroundColor }
})
const rgb = (hex) => `rgb(${[1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(', ')})`

for (const theme of ['light', 'dark']) {
  test(`field states come from the package recipes in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('/components')
    const color = (name) => rgb(themeTokens[name][theme])
    const plain = await boxStyle(page.locator('#site-url'))
    // Required and empty is not an error until the page says so.
    expect(plain.border).toBe(color('border.control'))
    expect(await boxStyle(page.locator('#site-url-error'))).toMatchObject({ border: color('critical'), width: '2px' })
    expect(await boxStyle(page.locator('#site-url-readonly'))).toMatchObject({ border: color('positive'), background: color('surface.100') })
    expect((await boxStyle(page.locator('#site-url-disabled'))).opacity).toBe('0.55')
    // Selects and disabled inputs match :read-only but must not look read-only.
    for (const id of ['#scan-schedule', '#scan-notes', '#site-url-disabled']) {
      expect((await boxStyle(page.locator(id))).background).toBe(color('surface.200'))
    }
  })
}

test('checkboxes and radios show each state and keep a 44px target', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto('/components')
  const gallery = page.locator('section[aria-labelledby="choice-specimen-title"]')
  const color = (name) => rgb(themeTokens[name].light)
  for (const row of await gallery.locator('label').all()) {
    expect((await row.boundingBox()).height).toBeGreaterThanOrEqual(44)
  }
  const checkbox = gallery.getByRole('checkbox', { name: 'Accessibility checks' })
  expect((await boxStyle(checkbox)).mark).toBeNull()
  await gallery.getByText('Accessibility checks').click()
  await expect(checkbox).toBeChecked()
  expect(await boxStyle(checkbox)).toMatchObject({ border: color('accent'), background: color('accent'), mark: color('accent.ink') })
  await checkbox.evaluate((el) => { el.checked = false; el.indeterminate = true })
  expect((await boxStyle(checkbox)).mark).toBe(color('accent.ink'))
  // An error outranks the checked look, and a radio takes it from its group.
  await checkbox.evaluate((el) => { el.setAttribute('aria-invalid', 'true') })
  expect(await boxStyle(checkbox)).toMatchObject({ border: color('critical'), width: '2px' })
  const radio = gallery.getByRole('radio', { name: 'Summary' })
  await radio.evaluate((el) => {
    const group = el.closest('fieldset')
    group.setAttribute('role', 'radiogroup')
    group.setAttribute('aria-invalid', 'true')
  })
  expect(await boxStyle(radio)).toMatchObject({ border: color('critical'), width: '2px' })
  // A radio group with nothing chosen matches :indeterminate; it must stay empty.
  await radio.evaluate((el) => { el.checked = false })
  expect((await boxStyle(radio)).mark).toBeNull()
})

test('checkboxes and radios stay readable in forced colors', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
  await page.goto('/components')
  const gallery = page.locator('section[aria-labelledby="choice-specimen-title"]')
  const on = await boxStyle(gallery.getByRole('checkbox', { name: 'Page weight' }))
  const radio = await boxStyle(gallery.getByRole('radio', { name: 'Summary' }))
  const disabled = await boxStyle(gallery.getByRole('checkbox', { name: 'Always included' }))
  for (const state of [on, radio, disabled]) {
    expect(state.border).not.toBe(state.background)
    expect(state.mark).not.toBe(state.background)
    expect(state.opacity).toBe('1')
  }
  expect(disabled.border).not.toBe(on.border)
  expect(disabled.mark).not.toBe(on.mark)
})

test('the live switch on the components page responds to its label', async ({ page }) => {
  await page.goto('/components')
  const toggle = page.getByRole('switch', { name: 'Email alerts', exact: true })
  await page.locator('label[for="theme-switch"]').click()
  await expect(toggle).toHaveAttribute('aria-checked', 'true')
})

test('the home page switch works by keyboard and label, and the theme control by keyboard', async ({ page }) => {
  await page.goto('/')
  const toggle = page.getByRole('switch', { name: 'Email me a weekly report' })
  await toggle.press('Space')
  await expect(toggle).toHaveAttribute('aria-checked', 'true')
  await page.getByText('Email me a weekly report').click()
  await expect(toggle).toHaveAttribute('aria-checked', 'false')

  await page.locator('#theme-pref-system').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#theme-pref-light')).toBeChecked()
  await expect.poll(() => rootAttr(page, 'data-theme-override')).toBe('light')
})

test('the selected theme option looks the same hovered or not', async ({ page }) => {
  // Phones keep the hover state after a tap, so there it is the everyday look.
  await page.goto('/')
  for (const theme of ['dark', 'light']) {
    const option = page.locator(`#theme-pref-${theme}`)
    const textColor = () => option.evaluate((el) => getComputedStyle(el.nextElementSibling).color)
    await option.check()
    await expect.poll(() => rootAttr(page, 'data-theme-override')).toBe(theme)
    await option.hover()
    const hovered = await textColor()
    await page.locator('h1').hover()
    expect(hovered).toBe(await textColor())
  }
})

test('switches stay visible, with distinct states, in forced colors', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
  await page.goto('/components')
  const look = (labelId) => page.locator(`[role=switch][aria-labelledby="${labelId}"]`).evaluate((el) => {
    const track = getComputedStyle(el, '::before')
    const knob = getComputedStyle(el.querySelector('.knob'))
    return {
      canvas: getComputedStyle(document.body).backgroundColor,
      border: track.borderTopStyle === 'solid' ? track.borderTopColor : null,
      track: track.backgroundColor,
      knob: knob.backgroundColor,
    }
  })
  const off = await look('switch-state-off')
  const on = await look('switch-state-on')
  const disabled = await look('switch-state-disabled')
  for (const state of [off, on, disabled]) {
    expect(state.border).not.toBeNull()
    expect(state.border).not.toBe(state.canvas)
    expect(state.knob).not.toBe(state.track)
  }
  expect(on.track).not.toBe(off.track)
  expect(disabled.border).not.toBe(off.border)
  // The "on" sample uses the "on" variant, which must not outrank the disabled look.
  await page.locator('[role=switch][aria-labelledby="switch-state-on"]').evaluate((el) => { el.disabled = true })
  const onDisabled = await look('switch-state-on')
  expect(onDisabled.border).toBe(disabled.border)
  expect(onDisabled.track).toBe(disabled.border)
  expect(onDisabled.knob).not.toBe(onDisabled.track)
})

test('the home page install snippet matches the install guide', async ({ page }) => {
  const guide = await readFile(new URL('../docs/INSTALL.md', import.meta.url), 'utf8')
  const command = guide.match(/^npm install -D .*$/m)[0]
  const presets = guide.match(/^ {2}presets: .*$/m)[0]
  await page.goto('/')
  const snippet = await page.locator('section[aria-labelledby="start-title"] pre').textContent()
  expect(snippet).toContain(command)
  expect(snippet).toContain(presets)
})

const cachedPages = (page) => page.evaluate(async () => {
  const paths = []
  for (const name of await caches.keys()) {
    for (const request of await (await caches.open(name)).keys()) paths.push(new URL(request.url).pathname)
  }
  return paths
})

for (const path of ['/tokens', '/evidence', '/green-web', '/tokens.html']) {
  test(`${path} reloads offline after a direct first visit`, async ({ page, context }) => {
    const route = path.replace('.html', '')
    await page.goto(path)
    const title = await page.title()
    await expect.poll(() => cachedPages(page)).toContain(route)
    // Only the page being read is kept, not the other reference pages.
    const others = ['/tokens', '/evidence', '/green-web'].filter((other) => other !== route)
    expect((await cachedPages(page)).filter((cached) => others.includes(cached))).toEqual([])

    await context.setOffline(true)
    await page.reload()
    await expect(page).toHaveTitle(title)
  })
}

test('a reference page visited after the worker is running opens offline, by either address', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.waitForFunction(() => navigator.serviceWorker.controller)
  await page.goto('/evidence')
  await expect.poll(() => cachedPages(page)).toContain('/evidence')

  await context.setOffline(true)
  for (const path of ['/evidence', '/evidence.html']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: 'Evidence' })).toBeVisible()
  }
  // A page nobody visited falls back to the offline page.
  await page.goto('/tokens')
  await expect(page).toHaveTitle(/offline/i)
})

test('the gallery theme picker opens and closes without changing the site theme', async ({ page }) => {
  await page.goto('/components')
  const picker = page.locator('#demo-theme-picker')
  const summary = picker.locator('summary')
  await expect(picker.getByText('Dark')).toBeHidden()

  await summary.click()
  await picker.getByText('Dark').click()
  await expect(picker.getByRole('radio', { name: 'Dark' })).toBeChecked()
  expect(await page.evaluate(() => document.documentElement.dataset.themePreference)).toBe('system')

  await page.keyboard.press('Escape')
  await expect(picker).not.toHaveAttribute('open')
  await expect(summary).toBeFocused()

  await summary.click()
  await page.locator('#theme-picker-specimen-title').click()
  await expect(picker).not.toHaveAttribute('open')
})
