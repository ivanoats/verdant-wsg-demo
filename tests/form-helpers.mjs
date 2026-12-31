// Shared by the specs that compare versions of the pilot's account settings form.
import { contrast } from '../scripts/lib/contrast.mjs'
import { expect } from '@playwright/test'

export const ORIGIN = 'http://127.0.0.1:4174'
export const SYSTEMS = ['light', 'dark']
export const CONTRASTS = ['no-preference', 'more']

export const open = async (page, version, { system = 'light', level = 'no-preference', chosen } = {}) => {
  await page.emulateMedia({ colorScheme: system, contrast: level, reducedMotion: 'reduce' })
  await page.goto(`${ORIGIN}/${version}.html`)
  if (chosen) await page.evaluate((theme) => { document.documentElement.dataset.themeOverride = theme }, chosen)
}

// Shift alone after a pointer click leaves Firefox in pointer mode.
// Return to the target by keyboard to exercise its actual :focus-visible rule.
export const focusByKeyboard = async (page, selector) => {
  const target = page.locator(selector)
  await target.focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
  await expect(target).toBeFocused()
  await expect(target).toHaveCSS('outline-style', 'solid')
}

// Every computed style except Verdant's own variables, which do nothing until
// a rule uses them.
export const readStyles = (page, selectors) => page.evaluate((list) => Object.fromEntries(list.map((entry) => {
  const [selector, pseudo] = entry.split('::')
  const styles = getComputedStyle(document.querySelector(selector), pseudo && `::${pseudo}`)
  return [entry, Object.fromEntries([...styles].filter((name) => !name.startsWith('--')).map((name) => [name, styles.getPropertyValue(name)]))]
})), selectors)

export const differences = (actual, expected) => Object.entries(expected).flatMap(([element, styles]) => (
  Object.keys(styles).filter((name) => actual[element][name] !== styles[name]).map((name) => `${element} ${name}: ${actual[element][name]}, not ${styles[name]}`)
))

export const toHex = (color) => {
  const channels = color.match(/^rgb\((\d+), (\d+), (\d+)\)$/)
  if (!channels) throw new Error(`Expected an opaque color, got ${color}`)
  return `#${channels.slice(1).map((value) => Number(value).toString(16).padStart(2, '0')).join('')}`
}

export const readLabel = (page, selector) => page.locator(selector).evaluate((element) => {
  const backgroundBehind = (node) => {
    const { backgroundColor } = getComputedStyle(node)
    if (backgroundColor !== 'rgba(0, 0, 0, 0)') return backgroundColor
    return node.parentElement ? backgroundBehind(node.parentElement) : 'rgb(255, 255, 255)'
  }
  const { color, textDecorationLine } = getComputedStyle(element)
  return { color, background: backgroundBehind(element), textDecorationLine }
})
export const expectReadable = async (page, selector, minimum = 4.5) => {
  const { color, background } = await readLabel(page, selector)
  expect.soft(contrast(toHex(color), toHex(background)), `${selector}, ${color} on ${background}`).toBeGreaterThanOrEqual(minimum)
}

export const HOST_ELEMENTS = ['html', 'body', 'main', 'h1', 'main > p', 'label[for=host-date]', '#host-date']

export const FORM_ELEMENTS = [
  '#account-settings', '#account-settings-title', 'label[for=email]', '#username', '#username-help', '#email',
  '#backup-email', '#backup-email-error', '#organization', '#updates-choice', '#updates-choice span', '#save', '#cancel',
]
// The checkbox holds no text, so only its box and tick are compared.
export const CHECKBOX = ['#updates', '#updates::before']
export const BOX = /^(width|height|margin-.*|padding-.*|border-(top|right|bottom|left)-width|background-color|clip-path|display|opacity|appearance)$/
// Left over from Panda's reset with nothing to show for it on this form. Border
// styles are here because the reset makes every zero-width border solid; the
// widths and colors are compared, and forced colors are tested elsewhere.
// Firefox exposes the macOS smoothing hint and separate position axes.
// The buttons have no background image to position.
export const INVISIBLE = /^(tab-size|text-size-adjust|-webkit-font-smoothing|-moz-osx-font-smoothing|-webkit-tap-highlight-color|appearance|box-sizing|background-position(?:-[xy])?|border-.*-style)$/
export const only = (styles, keep) => Object.fromEntries(Object.entries(styles).map(([element, values]) => [element, Object.fromEntries(Object.entries(values).filter(([name]) => keep(name)))]))
