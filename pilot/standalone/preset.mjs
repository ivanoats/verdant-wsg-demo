// The Verdant preset, changed to share a page with a site's own CSS: nothing
// reaches an element that has no Verdant class, except plain links in a card.
import { createVerdantPreset } from '../../packages/verdant-design/src/preset.mjs'
import { themeOverrideAttr, themeResolvedAttr } from '../../packages/verdant-design/src/theme-values.mjs'

export const PREFIX = 'vd'
const preset = createVerdantPreset({ prefix: PREFIX })
const { button, card, fieldInput, fieldCheck, fieldChoice } = preset.theme.extend.recipes
const { body, ...otherGlobals } = preset.globalCss

const withBase = (recipe, base) => ({ ...recipe, base: { ...recipe.base, ...base } })

// Repeating the class makes a color rule outrank a site's `a:hover`,
// `button:hover` or `.nav a`. Any of those can otherwise hide a button's label.
const outrankHost = (styles) => ({ '&&': styles })
const { primary, secondary } = button.variants.variant

const text = (size, styles) => ({ fontSize: size, lineHeight: size, margin: '0', ...styles })
// Also from Panda's reset: a long address wraps instead of leaving the card.
const overflowWrap = 'break-word'

/** The components in the file, by Panda recipe name. */
export const recipes = {
  button: {
    ...withBase(button, {
      // Panda's reset gave buttons these two.
      fontFamily: 'sans', margin: '0',
      '&:any-link': { textDecoration: 'none' },
    }),
    variants: {
      variant: {
        primary: outrankHost(primary),
        // The preset leaves this one see-through. Its label changes with the
        // theme, so on a page that doesn't it needs its own surface behind it.
        secondary: outrankHost({ ...secondary, background: 'surface.200' }),
      },
    },
  },
  // The preset sets text styles on <body>. Here each card carries them.
  card: withBase(card, { color: body.color, fontFamily: body.fontFamily, fontSize: body.fontSize, lineHeight: body.lineHeight }),
  fieldInput: withBase(fieldInput, { margin: '0' }),
  fieldCheck,
  // `inherit` keeps a site's `label` or `h2` color out of a card, and still
  // follows the page when the element is used outside one.
  fieldChoice: withBase(fieldChoice, { color: 'inherit' }),

  // What the Panda version of the form writes with css() and stack().
  form: { className: 'form', base: { display: 'flex', flexDirection: 'column', gap: '4', maxWidth: '480px', margin: '0' } },
  formTitle: { className: 'formTitle', base: text('displaySm', { fontWeight: '600', color: 'inherit', overflowWrap, textWrap: 'balance' }) },
  field: { className: 'field', base: { display: 'flex', flexDirection: 'column', gap: '1' } },
  fieldLabel: { className: 'fieldLabel', base: text('label', { fontWeight: '600', color: 'inherit' }) },
  fieldHelp: { className: 'fieldHelp', base: text('bodySm', { color: 'ink.muted', overflowWrap }) },
  fieldError: { className: 'fieldError', base: text('bodySm', { color: 'critical', overflowWrap }) },
  actions: { className: 'actions', base: { display: 'flex', flexWrap: 'wrap', gap: '3' } },
}

const classOf = (name) => `.${PREFIX}-${recipes[name].className}`
const components = Object.keys(recipes).map(classOf).join(', ')
// The ones that paint a surface or a native control. A site's own control next
// to them keeps its color-scheme.
const surfaces = ['button', 'card', 'fieldInput', 'fieldCheck'].map(classOf).join(', ')
// Only links with no class, so a site's own link styles and Verdant's button
// stay out of it. The attribute also lets this outrank a site's `a:hover`.
const cardLink = `${classOf('card')} a:not([class])`
const focusable = [classOf('button'), classOf('fieldCheck'), cardLink].map((selector) => `${selector}:focus-visible`).join(', ')
const allFocusable = `${focusable}, ${classOf('fieldInput')}:focus-visible`

const isOverride = (selector) => selector.startsWith('html') && selector.includes(themeOverrideAttr)
const isUnused = (selector) => selector.startsWith('@keyframes') || selector.includes('switchTrack')

// Where each of the preset's global rules goes. Anything new in the preset
// stops the build, because it could restyle the site around the form.
const scope = ([selector, styles]) => {
  if (isUnused(selector)) return []
  if (isOverride(selector) || selector.startsWith(`.${PREFIX}-`)) return [[selector, styles]]
  if (selector.startsWith('@media')) {
    const nested = scopeAll(styles)
    return Object.keys(nested).length ? [[selector, nested]] : []
  }
  const moved = {
    html: surfaces,
    // The preset follows the attribute that the theme script sets. Here an
    // explicit choice has to work without a script.
    [`html[${themeResolvedAttr}="light"]`]: `html[${themeOverrideAttr}="light"] :is(${surfaces})`,
    [`html[${themeResolvedAttr}="dark"]`]: `html[${themeOverrideAttr}="dark"] :is(${surfaces})`,
    a: cardLink,
    'a:hover': `${cardLink}:hover`,
    // In increased contrast this only widens the ring, for fields as well.
    ':focus-visible': styles.outline ? focusable : allFocusable,
  }[selector]
  if (!moved) throw new Error(`The preset has a global rule for "${selector}". Decide in pilot/standalone/preset.mjs what the standalone CSS does with it.`)
  return [[moved, styles]]
}
export const scopeAll = (rules) => Object.fromEntries(Object.entries(rules).flatMap(scope))

export const standalonePreset = {
  ...preset,
  globalCss: {
    // Panda's reset also set this, on every element.
    [components]: { boxSizing: 'border-box' },
    ...scopeAll(otherGlobals),
  },
  theme: {
    extend: {
      ...preset.theme.extend,
      // Without the shadow: the preset has no light or dark choice for it, and
      // nothing here uses it.
      semanticTokens: { colors: preset.theme.extend.semanticTokens.colors },
      recipes,
    },
  },
}
