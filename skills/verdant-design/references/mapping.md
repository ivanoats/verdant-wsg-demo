# Mapping styles to Verdant

For the Panda preset in Verdant 0.5.0. The installed package is the authority: `src/tokens.mjs`, and `src/theme-values.mjs` for colors (`src/theme.mjs` before 0.4.0).

## What Verdant does not define

These come from Panda's own token preset or from the preset you are replacing. With `@pandacss/preset-base` and Verdant alone they no longer resolve, so write a literal value.

| Category | Was | Write |
| --- | --- | --- |
| Sizes | `width: 'full'`, `height: '10'`, `maxHeight: '72'` | `100%`, `40px`, `288px` |
| Font weights | `medium`, `semibold`, `bold` | `500`, `600`, `700` |
| Spacing outside 1, 2, 3, 4, 6, 8, 12 | `0.5`, `1.5`, `2.5`, `5` | The nearest step: `1`, `2`, `3`, `4` or `6` |
| Shadows other than `sm` | `md`, `lg` | `sm`, or a border |
| Color scales | `gray.500`, `blue.9`, `colorPalette.9` | A semantic color below |
| `zIndex` tokens | `modal`, `dropdown` | A number |
| Radii named `l1`, `l2`, `l3` | Park UI's radii | `sm`, `md`, `lg` |

If a site relies on many of these, adding `@pandacss/preset-panda` before Verdant keeps them working. The cost is a second scale that new code can drift back to.

## Color

| Role | Verdant | Park UI |
| --- | --- | --- |
| Page background | `surface.100` | `bg.canvas` |
| Cards, panels, fields | `surface.200` | `bg.default`, `bg.subtle` |
| Text | `ink` | `fg.default` |
| Supporting text | `ink.muted` | `fg.muted`, `fg.subtle` |
| Placeholder | `ink.placeholder` | `fg.subtle` |
| Links, selected state | `accent`, hover `accent.strong` | `colorPalette.9`, `.10`, `.11` |
| Text on accent | `accent.ink` | `colorPalette.contrast` |
| Divider | `border` | `border.default`, `border.subtle` |
| Edge of a control | `border.control` | `border.default` |
| Focus | `focusRing` | `colorPalette.9` |
| Good, neutral, caution, error | `positive`, `info`, `warning`, `critical` | `green`, `blue`, `amber`, `red` at step 11, `fg.error` |
| Text on a solid status fill | `positive.ink`, `info.ink`, `warning.ink`, `critical.ink` | |

Only the pairings in `verifiedPairings` (exported from `@sustainablewebsites/verdant-design/tokens`) are contrast-checked. Never use `foliage.*` or `sunlight` for text or status. They are for illustration.

There is no token for the shade behind a dialog. Use a literal, such as `rgba(0, 0, 0, 0.5)`.

For a header or banner, use `surface.200` with `ink` text and a bottom border. On a solid `accent` bar the focus ring is hard to see, because it is only checked against the surfaces.

Verdant has no fainter text than `ink.muted`. Where a design had three levels of gray, use size or position for the third.

### Keeping a brand color

Verdant sets its accent in three places: the tokens, the explicit Light/Dark choice, and the `prefers-contrast: more` styles. The last two use `!important`, so a site that overrides only the tokens turns green again in those modes, or mixes Verdant's accent with its own `accent.ink`. Override all three in `panda.config`, with the site's colors in place of these:

```js
const brand = {
  light: { accent: '#1d4ed8', strong: '#1e3a8a', ink: '#ffffff' },
  dark: { accent: '#93c5fd', strong: '#60a5fa', ink: '#0b1a33' },
  // prefers-contrast: more
  lightContrast: { accent: '#1e40af', strong: '#172554', ink: '#ffffff' },
  darkContrast: { accent: '#bfdbfe', strong: '#93c5fd', ink: '#0b1a33' },
}
const vars = ({ accent, strong, ink }) => ({
  '--colors-accent': `${accent} !important`,
  '--colors-accent-strong': `${strong} !important`,
  '--colors-accent-ink': `${ink} !important`,
})
const token = (name) => ({ value: { base: brand.light[name], _dark: brand.dark[name] } })

export default defineConfig({
  // …
  theme: {
    extend: {
      semanticTokens: {
        colors: { accent: { DEFAULT: token('accent'), strong: token('strong'), ink: token('ink') } },
      },
    },
  },
  globalCss: {
    extend: {
      'html[data-theme-override="light"]': vars(brand.light),
      'html[data-theme-override="dark"]': vars(brand.dark),
      '@media (prefers-contrast: more)': {
        'html:not([data-theme-override])': { ...vars(brand.lightContrast), _dark: vars(brand.darkContrast) },
        'html[data-theme-override="light"]': vars(brand.lightContrast),
        'html[data-theme-override="dark"]': vars(brand.darkContrast),
      },
    },
  },
})
```

Verdant's contrast checks do not cover the new colors, so check each of the four sets yourself:

- `ink` on `accent` and on `strong`: 4.5:1, or 7:1 in the increased-contrast sets.
- `accent` as text on `surface.100` and `surface.200` in the same theme: 4.5:1, or 7:1.

Then look at the page in all four: light and dark, each with and without increased contrast.

## Type

Set both properties to the same name.

| `fontSize` and `lineHeight` | Size | Often replaces |
| --- | --- | --- |
| `label` | 13/16 | `xs` |
| `bodySm` | 14/20 | `sm` |
| `body` | 16/24 | `md` |
| `displaySm` | 20/28 | `lg`, `xl` |
| `displayMd` | 24/32 | `2xl` |
| `displayLg` | 32/40 | `3xl`, `4xl` |

For anything larger, such as a big number, write a literal in `rem` with a `lineHeight` of `1` to `1.2`: `fontSize: '3rem', lineHeight: '1'`. Pixels would ignore the reader's font size setting.

A paragraph that wraps at `label` size is tight at 16px. Use `bodySm` for it if there is room.

## Recipes and patterns

| Existing element | Use |
| --- | --- |
| Main action | `button()` |
| Any other button | `button({ variant: 'secondary' })` |
| One of a set, such as day or view buttons | `primary` when selected, `secondary` otherwise, with `aria-pressed` kept |
| Text, number, date and time inputs, selects, text areas | `fieldInput()` |
| Raised box | `card()` |
| Element with `role="switch"` | `switchTrack()` with a child of class `knob` |
| Light/dark menu in a header | `themePicker()` on a `<details>`, with the package's theme script |
| Field with an error | `fieldInput()` with `aria-invalid="true"` on the control |
| Checkbox or radio | `fieldCheck()` on the input and `fieldChoice()` on the label around it. Versions up to 0.2 lack both: use the native control with `accentColor: 'accent'` |
| Combobox, menu, dialog | No recipe. Keep the existing component and style it with tokens |
| Page wrapper, column, grid | `container()`, `stack({ gap })`, `grid({ columns })` |

### Recipes with parts

Park UI's `card()`, `dialog()` and similar return an object of class names: `card().root`, `.header`, `.body`, `.title`. Verdant's `card()` returns one class name. Without TypeScript nothing warns you: `card().root` is `undefined`, and the element loses its styles.

| Was | Write |
| --- | --- |
| `styles.root` | `card()`, which already has 16px padding |
| `styles.header`, `.body`, `.footer` | Drop the class. Add spacing between the parts with `marginBottom` or `stack({ gap })` |
| `styles.title`, `.description` | `css()` with a font size and matching line height; `ink.muted` for the description |
| `link()` | Nothing. Verdant styles every `a` |
| Dialog backdrop | `position: 'fixed', inset: '0'`, a `zIndex` and the literal shade above |
| Dialog positioner | `position: 'fixed', inset: '0', display: 'flex', padding: '4', overflowY: 'auto'` and the same `zIndex` |
| Dialog content | `cx(card(), css({ width: '100%', maxWidth: '448px', margin: 'auto' }))` |

`button` has no `size`, and no `ghost`, `outline` or `solid`: use `primary` for `solid` and `secondary` for the rest.

Things to look for afterwards:

- Several fields in one narrow row. The recipe's 12px padding and 16px text can cut off a date or time. Reduce the padding, use `bodySm`, or let the row wrap.
- A row of small buttons. `button` has 16px side padding; set `paddingInline: '0'` with `flex: '1'` for equal segments.
- Icons in buttons. `button` sets no gap, so add `gap: '2'`.
- Dense lists. A 44px button makes each row taller. Keep the target size and accept the height.
