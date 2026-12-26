// What the standalone CSS promises beyond the checks every version of the form
// passes in tests/account-settings.spec.mjs: it leaves the site around it
// alone, the site leaves it readable, and it needs no script.
import { test, expect } from '@playwright/test'
import {
  BOX, CHECKBOX, CONTRASTS, FORM_ELEMENTS, HOST_ELEMENTS, INVISIBLE, SYSTEMS,
  differences, expectReadable, only, open, readLabel, readStyles,
} from './form-helpers.mjs'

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
