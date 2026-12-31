// The form on a site that uses Tailwind, as utilities (`tailwind`) and with the
// standalone CSS (`tailwind-linked`). Beyond the checks every version passes in
// tests/account-settings.spec.mjs, both look like the Panda reference in every
// state and leave the site around them as it was.
import { test, expect } from '@playwright/test'
import {
  BOX, CHECKBOX, CONTRASTS, FORM_ELEMENTS, HOST_ELEMENTS, INVISIBLE, SYSTEMS,
  differences, expectReadable, focusByKeyboard, only, open, readLabel, readStyles,
} from './form-helpers.mjs'
import { buildTailwind } from '../pilot/tailwind/build.mjs'

const VERSIONS = ['tailwind', 'tailwind-linked']
const MODES = VERSIONS.flatMap((version) => SYSTEMS.flatMap((system) => CONTRASTS.map((level) => ({ version, system, level }))))

for (const { version, system, level } of MODES) {
  for (const chosen of [undefined, 'light', 'dark']) {
    test(`the site around the ${version} form is untouched on a ${system} system with contrast ${level}${chosen ? `, pinned to ${chosen}` : ''}`, async ({ page }) => {
      const readHost = async () => {
        const styles = await readStyles(page, HOST_ELEMENTS)
        // These follow from the size of the form, which is not the same.
        for (const element of Object.values(styles)) for (const name of ['height', 'block-size', 'perspective-origin', 'transform-origin']) delete element[name]
        return styles
      }
      await open(page, 'tailwind-site', { system, level })
      const before = await readHost()
      await open(page, version, { system, level, chosen })
      expect(differences(await readHost(), before)).toEqual([])
    })
  }
}

// Tailwind wraps long words in the whole card. Panda's reset does it for
// paragraphs and headings only.
const SAME_LOOK = /^overflow-wrap$/
const STATES = {
  rest: [],
  hover: ['#save', '#cancel'],
  focus: ['#username', '#email', '#backup-email', '#save', '#cancel'],
}

for (const { version, system, level } of MODES) {
  test(`the ${version} form's computed styles match the Panda reference in ${system} with contrast ${level}`, async ({ page }) => {
    const readForm = async (name) => {
      await open(page, name, { system, level })
      await page.locator('#updates').check()
      const looks = {
        ...only(await readStyles(page, FORM_ELEMENTS), (name) => !INVISIBLE.test(name) && !SAME_LOOK.test(name)),
        ...only(await readStyles(page, CHECKBOX), (name) => BOX.test(name)),
      }
      for (const [state, selectors] of Object.entries(STATES)) {
        for (const selector of selectors) {
          if (state === 'focus') {
            await page.mouse.move(0, 0)
            await focusByKeyboard(page, selector)
          } else {
            await page.locator(selector).hover()
          }
          const [styles] = Object.values(only(await readStyles(page, [selector]), (name) => !INVISIBLE.test(name) && !SAME_LOOK.test(name)))
          looks[`${selector} ${state}`] = styles
        }
      }
      return looks
    }
    const reference = await readForm('panda')
    // On purpose, as in the standalone CSS: the card's color, not nothing.
    for (const [element, styles] of Object.entries(reference)) {
      if (element.startsWith('#cancel')) styles['background-color'] = reference['#account-settings']['background-color']
    }
    expect(differences(await readForm(version), reference)).toEqual([])
  })
}

// The two rules from ADR 0007, and the link rules that hid a button's label.
const BUTTON_RULES = 'button { background: transparent; border: 0; } * { padding: 0; }'
const LINK_RULES = 'a { color: #0000ee; text-decoration: underline; } a:hover, a:focus, button:hover { color: #234f38; background: #ffffcc; }'
const readButtons = (page) => page.evaluate(() => Object.fromEntries(['save', 'cancel'].map((id) => {
  const { backgroundColor, borderTopWidth, paddingLeft } = getComputedStyle(document.getElementById(id))
  return [id, { backgroundColor, borderTopWidth, paddingLeft }]
})))
const useCss = (page, css) => page.route('**/tailwind.css', (route) => route.fulfill({ contentType: 'text/css', body: css }))

test('site rules outside a layer override the utilities', async ({ page }) => {
  await useCss(page, buildTailwind(BUTTON_RULES).css)
  await open(page, 'tailwind')
  const { save, cancel } = await readButtons(page)
  expect(save).toMatchObject({ backgroundColor: 'rgba(0, 0, 0, 0)', paddingLeft: '0px' })
  expect(cancel).toMatchObject({ borderTopWidth: '0px', paddingLeft: '0px' })
})

test('site rules in the base layer leave the buttons alone', async ({ page }) => {
  const readAll = async () => {
    const found = {}
    for (const system of SYSTEMS) {
      for (const level of CONTRASTS) {
        await open(page, 'tailwind', { system, level })
        found[`${system}, contrast ${level}`] = await readButtons(page)
      }
    }
    return found
  }
  const before = await readAll()
  expect(before['light, contrast no-preference'].save.paddingLeft).toBe('16px')
  await useCss(page, buildTailwind(`@layer base { ${BUTTON_RULES} }`).css)
  expect(await readAll()).toEqual(before)
})

for (const system of SYSTEMS) {
  test(`button labels stay readable on links and on hover in ${system}`, async ({ page }) => {
    await useCss(page, buildTailwind(`@layer base { ${LINK_RULES} }`).css)
    await open(page, 'tailwind', { system })
    await page.evaluate(() => {
      for (const [id, text] of [['save', 'Primary link'], ['cancel', 'Secondary link']]) {
        const link = Object.assign(document.createElement('a'), { id: `${id}-link`, href: '#x', textContent: text, className: document.getElementById(id).className })
        document.getElementById(id).after(link)
      }
    })
    for (const id of ['save', 'cancel']) {
      for (const state of ['rest', 'hover', 'focus']) {
        const labels = []
        for (const selector of [`#${id}`, `#${id}-link`]) {
          await page.mouse.move(0, 0)
          await page.evaluate(() => document.activeElement.blur())
          if (state !== 'rest') await page.locator(selector)[state]()
          labels.push(await readLabel(page, selector))
          await expectReadable(page, selector)
        }
        expect.soft(labels[1], `${id} link ${state}`).toEqual(labels[0])
      }
    }
  })

  // The site has no dark mode of its own.
  test(`the form is readable and its native parts match on a ${system} system, pinned to light or not`, async ({ page }) => {
    for (const chosen of [undefined, 'light']) {
      await open(page, 'tailwind', { system, chosen })
      for (const selector of ['#account-settings-title', 'label[for=email]', '#email-help', '#backup-email-error', '#username', '#email', '#updates-choice span', '#save', '#cancel']) await expectReadable(page, selector)
      const schemes = await page.evaluate(() => ['#account-settings', '#email', '#updates', '#save', '#host-date'].map((selector) => getComputedStyle(document.querySelector(selector)).colorScheme))
      expect(schemes).toEqual([...Array(4).fill(chosen ?? 'light dark'), 'normal'])
    }
  })
}
