// Finds what Panda lets through without a word: names that are not Verdant's,
// tokens it could not resolve, and colors missing from one of the themes.
import { themeVars } from '../../packages/verdant-design/src/panda.mjs'
import { highContrastTokens, themeOverrideAttr, themeTokens } from '../../packages/verdant-design/src/theme-values.mjs'

const DARK = '(prefers-color-scheme:dark)'
const MORE = '(prefers-contrast:more)'
const ROOT = ':where(:root,:host)'
const SYSTEM = `html:not([${themeOverrideAttr}])`
const chosen = (theme) => `html[${themeOverrideAttr}=${theme}]`

// Every place a color has to be set, and which values it should have there.
const modes = [
  { name: 'light', selector: ROOT, media: [], set: 'explicit', theme: 'light' },
  { name: 'dark', selector: ROOT, media: [DARK], set: 'explicit', theme: 'dark' },
  { name: 'chosen light', selector: chosen('light'), media: [], set: 'explicit', theme: 'light' },
  { name: 'chosen dark', selector: chosen('dark'), media: [], set: 'explicit', theme: 'dark' },
  { name: 'light, increased contrast', selector: SYSTEM, media: [MORE], set: 'highContrast', theme: 'light' },
  { name: 'dark, increased contrast', selector: SYSTEM, media: [MORE, DARK], set: 'highContrast', theme: 'dark' },
  { name: 'chosen light, increased contrast', selector: chosen('light'), media: [MORE], set: 'highContrast', theme: 'light' },
  { name: 'chosen dark, increased contrast', selector: chosen('dark'), media: [MORE], set: 'highContrast', theme: 'dark' },
]

const mediaAround = (node) => {
  const around = []
  for (let { parent } = node; parent; { parent } = parent) if (parent.name === 'media') around.unshift(parent.params)
  return around
}

const repeated = (names) => [...new Set(names.filter((name, index) => names.indexOf(name) !== index))]

// Properties whose values come from tokens. Panda writes an unknown token as
// it was typed, which leaves a bare word or a number with no unit.
const TOKEN_PROPERTY = /^(color|background|background-color|border-color|outline-color|gap|padding|padding-block|padding-inline|margin|border-radius|font-size|line-height|font-family|box-shadow)$/
const KEYWORDS = new Set(['inherit', 'transparent', 'none', 'currentcolor', 'graytext', 'fieldtext', 'buttontext', 'buttonface', 'highlight', 'highlighttext'])
const isResolved = (part) => /^(var\(|#[\da-f]{3,8}$|0$|-?[\d.]+(px|rem|em|%)$)/i.test(part) || KEYWORDS.has(part.toLowerCase())

/** Names that would end up as one variable or one class. */
export const findCollisions = ({ tokens, colorVar, classNames }) => [
  ...repeated(Object.keys(tokens).map((token) => colorVar(token))).map((name) => `more than one token is named ${name}`),
  ...repeated(classNames).map((name) => `more than one component is named ${name}`),
]

const variablesIn = (root, { selector, media }) => {
  const variables = new Set()
  root.walkRules((rule) => {
    if (rule.selectors.includes(selector) && mediaAround(rule).join() === media.join()) rule.walkDecls(/^--/, ({ prop }) => { variables.add(prop) })
  })
  return variables
}

const checkModes = (root, colorVar) => {
  const expected = themeVars(colorVar)
  // Whatever changes with the system also has to follow an explicit choice.
  const changesWithSystem = variablesIn(root, modes.find(({ name }) => name === 'dark'))
  return modes.flatMap((mode) => {
    const required = new Set(Object.keys(expected[mode.set][mode.theme]))
    if (mode.set === 'explicit') changesWithSystem.forEach((variable) => required.add(variable))
    return [...required.difference(variablesIn(root, mode))].map((variable) => `${variable} is not set for ${mode.name}`)
  })
}

const checkTokenValues = () => [themeTokens, highContrastTokens].flatMap((tokens) => (
  Object.entries(tokens).flatMap(([name, values]) => (
    ['light', 'dark'].filter((mode) => !/^#[\da-f]{6}$/i.test(values[mode] ?? '')).map((mode) => `${name} has no ${mode} color`)
  ))
))

const checkRule = (rule, prefix) => rule.selectors.flatMap((selector) => {
  const setsOnlyVariables = rule.nodes.every((node) => node.prop?.startsWith('--'))
  const unknown = [...selector.matchAll(/\.([a-z][\w-]*)/gi)].filter(([, name]) => !name.startsWith(`${prefix}-`)).map(([, name]) => `class ${name} has no ${prefix}- prefix`)
  const reachesHost = !selector.includes(`.${prefix}-`) && !setsOnlyVariables
  return reachesHost ? [...unknown, `"${selector}" can match the site's own elements`] : unknown
})

const checkDeclaration = ({ prop, value }, prefix, declared) => {
  const problems = [...value.matchAll(/var\((--[\w-]+)/g)].filter(([, name]) => !declared.has(name)).map(([, name]) => `${prop} uses ${name}, which is never set`)
  if (prop.startsWith('--') && !prop.startsWith(`--${prefix}-`)) problems.push(`variable ${prop} has no ${prefix}- prefix`)
  if (/undefined|NaN|\[object/.test(value)) problems.push(`${prop} is "${value}"`)
  if (TOKEN_PROPERTY.test(prop) && !value.split(/\s+/).every(isResolved)) problems.push(`${prop} is "${value}", which is not a token`)
  return problems
}

/** Every problem in a parsed stylesheet, as sentences. An empty list means it can be written. */
export const findProblems = (root, { prefix, colorVar }) => {
  const declared = new Set()
  root.walkDecls(/^--/, ({ prop }) => { declared.add(prop) })
  const problems = [...checkTokenValues(), ...checkModes(root, colorVar)]
  root.walkRules((rule) => { problems.push(...checkRule(rule, prefix)) })
  root.walkDecls((declaration) => { problems.push(...checkDeclaration(declaration, prefix, declared)) })
  root.walkAtRules(({ name }) => { if (name !== 'media') problems.push(`@${name} is not expected`) })
  return [...new Set(problems)]
}
