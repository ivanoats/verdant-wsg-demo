# Mapping styles to Verdant

For Verdant 0.2.0. The installed package is the authority: `src/tokens.mjs` and `src/theme.mjs`.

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

If a site relies on many of these, adding `@pandacss/preset-panda` before Verdant (Panda 2) keeps them working. The cost is a second scale that new code can drift back to.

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

Verdant has no fainter text than `ink.muted`. Where a design had three levels of gray, use size or position for the third.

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
| Checkbox or radio | Native control with `accentColor: 'accent'` |
| Combobox, menu, dialog | No recipe. Keep the existing component and style it with tokens |
| Page wrapper, column, grid | `container()`, `stack({ gap })`, `grid({ columns })` |

Things to look for afterwards:

- Several fields in one narrow row. The recipe's 12px padding and 16px text can cut off a date or time. Reduce the padding, use `bodySm`, or let the row wrap.
- A row of small buttons. `button` has 16px side padding; set `paddingInline: '0'` with `flex: '1'` for equal segments.
- Icons in buttons. `button` sets no gap, so add `gap: '2'`.
- Dense lists. A 44px button makes each row taller. Keep the target size and accept the height.
