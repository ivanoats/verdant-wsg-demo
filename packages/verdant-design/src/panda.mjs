// Everything Panda-specific about the shared values: how Panda nests tokens and
// how it names the CSS variables and classes it writes. Nothing here imports
// Panda, so /theme can export these names without it installed.
import { highContrastTokens, shadowTokens, themeTokens } from './theme-values.mjs'

// The same rule Panda uses, so a prefix such as `myApp` also matches.
const dashCase = (name) => name.replace(/\./g, '-').replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

/**
 * The names Panda generates for a `prefix` option, which is a string or
 * `{ cssVar, className }`. Without one they are Panda's plain names.
 */
export const pandaNames = (prefix) => {
  const { cssVar, className } = typeof prefix === 'string' ? { cssVar: prefix, className: prefix } : prefix ?? {}
  return {
    colorVar: (name) => `--${cssVar ? `${dashCase(cssVar)}-` : ''}colors-${dashCase(name)}`,
    className: (name) => (className ? `${className}-${name}` : name),
  }
}

export const themeVarName = pandaNames().colorVar

const nestToken = (root, key, value, hasChildren) => {
  const parts = key.includes('.') ? key.split('.') : hasChildren ? [key, 'DEFAULT'] : [key]
  let cursor = root
  for (const part of parts.slice(0, -1)) {
    cursor[part] ||= {}
    cursor = cursor[part]
  }
  cursor[parts.at(-1)] = value
}

const semanticTokens = (values) => Object.entries(values).reduce((nested, [name, value]) => {
  const hasChildren = Object.keys(values).some((candidate) => candidate.startsWith(`${name}.`))
  nestToken(nested, name, { value: { base: value.light, _dark: value.dark } }, hasChildren)
  return nested
}, {})

export const semanticColorTokens = semanticTokens(themeTokens)
export const semanticShadowTokens = semanticTokens(shadowTokens)

const varsByMode = (values, colorVar) => Object.fromEntries(['light', 'dark'].map((mode) => [
  mode, Object.fromEntries(Object.entries(values).map(([name, value]) => [colorVar(name), value[mode]])),
]))

/** The variables an explicit Light or Dark choice sets, and the stronger ones for increased contrast. */
export const themeVars = (colorVar = themeVarName) => ({
  explicit: varsByMode(themeTokens, colorVar),
  highContrast: varsByMode(highContrastTokens, colorVar),
})

export const { explicit: explicitThemeVars, highContrast: highContrastVars } = themeVars()
