// What the standalone CSS promises beyond the checks every version of the form
// passes in tests/account-settings.spec.mjs: it leaves the site around it
// alone, the site leaves it readable, and it needs no script.
import { test, expect } from '@playwright/test'
import { contrast } from '../scripts/lib/contrast.mjs'

const ORIGIN = 'http://127.0.0.1:4174'
const SYSTEMS = ['light', 'dark']
const CONTRASTS = ['no-preference', 'more']

const open = async (page, version, { system = 'light', level = 'no-preference', chosen } = {}) => {
  await page.emulateMedia({ colorScheme: system, contrast: level, reducedMotion: 'reduce' })
  await page.goto(`${ORIGIN}/${version}.html`)
  if (chosen) await page.evaluate((theme) => document.documentElement.setAttribute('data-theme-override', theme), chosen)
}

// Every computed style except Verdant's own variables, which do nothing until
// a rule uses them.
const readStyles = (page, selectors) => page.evaluate((list) => Object.fromEntries(list.map((entry) => {
  const [selector, pseudo] = entry.split('::')
  const styles = getComputedStyle(document.querySelector(selector), pseudo && `::${pseudo}`)
  return [entry, Object.fromEntries([...styles].filter((name) => !name.startsWith('--')).map((name) => [name, styles.getPropertyValue(name)]))]
})), selectors)

const differences = (actual, expected) => Object.entries(expected).flatMap(([element, styles]) => (
  Object.keys(styles).filter((name) => actual[element][name] !== styles[name]).map((name) => `${element} ${name}: ${actual[element][name]}, not ${styles[name]}`)
))

const toHex = (color) => {
  const channels = color.match(/^rgb\((\d+), (\d+), (\d+)\)$/)
  if (!channels) throw new Error(`Expected an opaque color, got ${color}`)
  return `#${channels.slice(1).map((value) => Number(value).toString(16).padStart(2, '0')).join('')}`
}

const readLabel = (page, selector) => page.locator(selector).evaluate((element) => {
  const backgroundBehind = (node) => {
    const { backgroundColor } = getComputedStyle(node)
    if (backgroundColor !== 'rgba(0, 0, 0, 0)') return backgroundColor
    return node.parentElement ? backgroundBehind(node.parentElement) : 'rgb(255, 255, 255)'
  }
  const { color, textDecorationLine } = getComputedStyle(element)
  return { color, background: backgroundBehind(element), textDecorationLine }
})
const expectReadable = async (page, selector, minimum = 4.5) => {
  const { color, background } = await readLabel(page, selector)
  expect.soft(contrast(toHex(color), toHex(background)), `${selector}, ${color} on ${background}`).toBeGreaterThanOrEqual(minimum)
}

const HOST_ELEMENTS = ['html', 'body', 'main', 'h1', 'main > p', 'label[for=host-date]', '#host-date']

for (const system of SYSTEMS) {
  for (const level of CONTRASTS) {
    for (const chosen of [undefined, 'light', 'dark']) {
      test(`the site around the form is untouched on a ${system} system with contrast ${level}${chosen ? `, pinned to ${chosen}` : ''}`, async ({ page }) => {
        const readHost = async () => {
          const styles = await readStyles(page, HOST_ELEMENTS)
          // These follow from the size of the form, which is not the same.
          for (const element of Object.values(styles)) for (const name of ['height', 'block-size', 'perspective-origin', 'transform-origin']) delete element[name]
          return styles
        }
        await open(page, 'unstyled', { system, level })
        const before = await readHost()
        expect(before['#host-date']['color-scheme']).toBe('normal')
        await open(page, 'standalone', { system, level, chosen })
        expect(differences(await readHost(), before)).toEqual([])
      })
    }
  }
}

const FORM_ELEMENTS = [
  '#account-settings', '#account-settings-title', 'label[for=email]', '#username', '#username-help', '#email',
  '#backup-email', '#backup-email-error', '#organization', '#updates-choice', '#updates-choice span', '#save', '#cancel',
]
// The checkbox holds no text, so only its box and tick are compared.
const CHECKBOX = ['#updates', '#updates::before']
const BOX = /^(width|height|margin-.*|padding-.*|border-(top|right|bottom|left)-width|background-color|clip-path|display|opacity|appearance)$/
// Left over from Panda's reset with nothing to show for it on this form. Border
// styles are here because the reset makes every zero-width border solid; the
// widths and colors are compared, and forced colors are tested elsewhere.
const INVISIBLE = /^(tab-size|text-size-adjust|-webkit-font-smoothing|-webkit-tap-highlight-color|appearance|box-sizing|background-position|border-.*-style)$/
const only = (styles, keep) => Object.fromEntries(Object.entries(styles).map(([element, values]) => [element, Object.fromEntries(Object.entries(values).filter(([name]) => keep(name)))]))

for (const system of SYSTEMS) {
  for (const level of CONTRASTS) {
    test(`the form's computed styles match the Panda reference in ${system} with contrast ${level}`, async ({ page }) => {
      const readForm = async (version) => {
        await open(page, version, { system, level })
        await page.locator('#updates').check()
        return {
          ...only(await readStyles(page, FORM_ELEMENTS), (name) => !INVISIBLE.test(name)),
          ...only(await readStyles(page, CHECKBOX), (name) => BOX.test(name)),
        }
      }
      const reference = await readForm('panda')
      // On purpose: the button has the card's color behind it instead of nothing.
      expect(reference['#cancel']['background-color']).toBe('rgba(0, 0, 0, 0)')
      reference['#cancel']['background-color'] = reference['#account-settings']['background-color']
      expect(differences(await readForm('standalone'), reference)).toEqual([])
    })
  }
}

// Rules many sites have. Each one ties with or beats a single class.
const HOST_LINKS = `
  a { color: #0000ee; text-decoration: underline; }
  a:hover, a:focus { color: #234f38; background: #ffffcc; text-decoration: underline; outline: none; }
  button:hover, button:focus { color: #234f38; background: #ffffcc; outline: none; }
  nav a:hover { color: #234f38; }
`
const addLinks = async (page) => {
  await page.evaluate(() => {
    document.querySelector('.vd-actions').insertAdjacentHTML('beforeend', `
      <a id="primary-link" class="vd-btn vd-btn--variant_primary" href="#one">Primary link</a>
      <a id="secondary-link" class="vd-btn vd-btn--variant_secondary" href="#two">Secondary link</a>
      <a id="text-link" href="#three">Text link</a>
      <a id="site-link" class="site-link" href="#four">Site link</a>`)
    document.querySelector('main').insertAdjacentHTML('beforeend', `
      <nav><a id="outside-link" class="vd-btn vd-btn--variant_primary" href="#five">Primary link in a menu</a></nav>
      <p><a id="host-link" href="#six">Site link outside the form</a></p>`)
  })
}

for (const system of SYSTEMS) {
  for (const level of CONTRASTS) {
    for (const host of ['no link styles', 'its own link styles']) {
      test(`button labels stay readable on hover and focus in ${system} with contrast ${level} on a site with ${host}`, async ({ page }) => {
        await open(page, 'standalone', { system, level })
        await addLinks(page)
        const minimum = level === 'more' ? 7 : 4.5
        for (const [link, button] of [['#primary-link', '#save'], ['#outside-link', '#save'], ['#secondary-link', '#cancel']]) {
          // What the button looks like with no site styles is what both should keep.
          const expected = {}
          for (const state of ['rest', 'hover', 'focus']) {
            await page.mouse.move(0, 0)
            await page.evaluate(() => document.activeElement.blur())
            if (state !== 'rest') await page.locator(button)[state]()
            expected[state] = await readLabel(page, button)
          }
          const style = host === 'no link styles' ? null : await page.addStyleTag({ content: HOST_LINKS })
          for (const selector of [link, button]) {
            for (const state of ['rest', 'hover', 'focus']) {
              await page.mouse.move(0, 0)
              await page.evaluate(() => document.activeElement.blur())
              if (state !== 'rest') await page.locator(selector)[state]()
              expect.soft(await readLabel(page, selector), `${selector} ${state}`).toEqual(expected[state])
              await expectReadable(page, selector, minimum)
            }
            await page.keyboard.press('Shift')
            expect.soft(await page.locator(selector).evaluate((element) => getComputedStyle(element).outlineStyle), `${selector} focus ring`).toBe('solid')
          }
          await style?.evaluate((element) => element.remove())
        }
      })
    }
  }
}

test('only links with no class are styled in a card, and none outside it', async ({ page }) => {
  await open(page, 'standalone', { system: 'dark' })
  await addLinks(page)
  await page.addStyleTag({ content: `${HOST_LINKS} .site-link { color: #ff0000; }` })
  const colorOf = async (selector) => (await readLabel(page, selector)).color
  expect(await colorOf('#text-link')).toBe('rgb(127, 207, 163)')
  await page.locator('#text-link').hover()
  expect(await colorOf('#text-link')).toBe('rgb(95, 185, 140)')
  expect(await colorOf('#site-link')).toBe('rgb(255, 0, 0)')
  expect(await colorOf('#host-link')).toBe('rgb(0, 0, 238)')
})

// A site with no dark mode, seen by someone whose system is dark.
const LIGHT_ONLY = 'body { background: #ffffff; color: #222222; font-family: Georgia, serif; } h1, h2, label, p { color: #222222; } a { color: #0000ee; }'
const TEXT = ['#account-settings-title', 'label[for=email]', '#email-help', '#backup-email-error', '#username', '#email', '#updates-choice span', '#save', '#cancel']

for (const chosen of [undefined, 'light']) {
  test(`the form is readable on a light-only site with a dark system${chosen ? ', pinned to light' : ''}`, async ({ page }) => {
    await open(page, 'standalone', { system: 'dark', chosen })
    await page.addStyleTag({ content: LIGHT_ONLY })
    await addLinks(page)
    // Buttons and labels may also be used straight on the page.
    await page.evaluate(() => {
      document.querySelector('main').insertAdjacentHTML('beforeend', `
        <button id="page-button" class="vd-btn vd-btn--variant_secondary" type="button">On the page</button>
        <label id="page-choice" class="vd-fieldChoice"><input class="vd-fieldCheck" type="checkbox"><span>On the page</span></label>`)
    })
    for (const selector of [...TEXT, '#text-link', '#secondary-link', '#page-button', '#page-choice']) await expectReadable(page, selector)
    expect((await readLabel(page, '#email')).background).toBe(chosen ? 'rgb(255, 255, 255)' : 'rgb(30, 28, 21)')
    const schemes = await page.evaluate(() => ['#account-settings', '#email', '#updates', '#save', '#host-date'].map((selector) => getComputedStyle(document.querySelector(selector)).colorScheme))
    expect(schemes).toEqual([...Array(4).fill(chosen ?? 'light dark'), 'normal'])
  })
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the example page loads one stylesheet and follows the system', async ({ page }) => {
    const requests = []
    page.on('request', (request) => requests.push(new URL(request.url()).pathname))
    await open(page, 'standalone')
    expect(requests.filter((path) => path.startsWith('/'))).toEqual(['/standalone.html', '/verdant.css'])
    await expect(page.locator('script')).toHaveCount(0)
    await expect(page.locator('#account-settings')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    await page.emulateMedia({ colorScheme: 'dark' })
    await expect(page.locator('#account-settings')).toHaveCSS('background-color', 'rgb(30, 28, 21)')
    await page.locator('#updates-choice').click()
    await expect(page.locator('#updates')).toBeChecked()
  })
})
