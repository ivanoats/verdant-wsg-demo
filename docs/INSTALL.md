# Installing Verdant

There are three ways to use Verdant, all from one npm package:

| Your site | Use |
| --- | --- |
| Panda CSS, or a new site that wants the whole system | The preset, on this page |
| Any other site, with or without a build step, that wants a card, buttons and a form | [One CSS file](STANDALONE-CSS.md) |
| Tailwind 4 | [The CSS file or Tailwind utilities](TAILWIND.md) |

The rest of this page is about the [PandaCSS](https://panda-css.com) preset. You install one package, add it to your Panda config, and get the token set, component recipes, layout primitives and theme contract that the [demo site](https://verdant-design.org/) is built from.

It is deliberately small. There is no component library to import, no runtime, and no JavaScript shipped to the browser except one optional theme script. You write your own markup and call Panda's `css()`, patterns and recipes.

> **Status: 0.x.** The API may change between minor versions. [Known gaps](#known-gaps) lists what is not settled yet.

## Convert an existing site with an AI coding tool

Install the [`verdant-design` skill](../skills/verdant-design/SKILL.md) separately from the npm preset. Run this command from your site's project directory before changing any styles.

```bash
npx skills add ivanoats/verdant-wsg-demo --skill verdant-design
```

Then ask your agent, “Use the `verdant-design` skill to convert this site to Verdant.”

The skill checks whether Verdant fits your site, maps existing styles to tokens and recipes, and compares accessibility and page weight before and after conversion.

The skill supports sites built with Panda CSS, plain HTML and CSS, or Tailwind 4. On Tailwind it converts a card, buttons and a form, not the whole site. If you use a component library such as Chakra UI, the agent estimates how many files need rewriting and asks before proceeding.

## Requirements

- Node 20 or newer (Panda 2 needs 22 or newer)
- PandaCSS 1 or 2 (an optional peer dependency, so npm does not install it for you). The demo site runs on 1.12; the setup below also generates correctly on 2.8
- A build step. Panda extracts CSS statically, so it needs to see your source

## 1. Install

```bash
npm install -D @sustainablewebsites/verdant-design @pandacss/dev @pandacss/preset-base @pandacss/preset-panda
```

This installs Panda 2. All `@pandacss/*` packages must share a major version, so on a project that is still on Panda 1, add `@1` to each of them.

## 2. Register the preset

```js
// panda.config.ts
import { defineConfig } from '@pandacss/dev'
import { verdantPreset } from '@sustainablewebsites/verdant-design'

export default defineConfig({
  preflight: true,
  presets: ['@pandacss/preset-base', '@pandacss/preset-panda', verdantPreset],

  // Where Panda looks for css()/recipe()/pattern() calls
  include: ['./src/**/*.{js,jsx,ts,tsx}'],
  outdir: 'styled-system',
})
```

Keep Panda's presets first. `preset-base` supplies the utilities and conditions, such as `padding` and `_hover`, and `preset-panda` the default theme. Verdant extends them rather than replacing them, and it overrides the built-in `container`, `stack` and `grid` patterns so their defaults come from Verdant's spacing scale.

Verdant sets Panda's `dark` condition to `prefers-color-scheme: dark`. If you combine it with another preset that sets `dark`, such as Park UI, put `verdantPreset` last. To use a different condition, set it under `extend` in your own config; a plain `conditions: { dark: … }` is overridden by the preset:

```js
conditions: { extend: { dark: '.dark &' } },
```

> **Upgrading from Panda 1?** Earlier versions of this guide used `'@pandacss/dev/presets'`. Panda 2 no longer has that entry, and codegen stops with `Failed to resolve preset`. Replace it with the two presets above, which work on both versions.

### Using a class and variable prefix

If your config sets Panda's `prefix`, give Verdant the same value. This needs version 0.4.0 or later.

```js
import { createVerdantPreset } from '@sustainablewebsites/verdant-design'

const prefix = 'vd'

export default defineConfig({
  prefix,
  presets: ['@pandacss/preset-base', '@pandacss/preset-panda', createVerdantPreset({ prefix })],
  // …the rest as above
})
```

Panda 1 gives a preset no way to see the prefix, so Verdant asks for it on both versions. With the plain `verdantPreset`, a prefixed build looks right until someone picks Light or Dark or asks for more contrast, and then nothing changes. Panda's object form, `{ cssVar, className }`, works too. Panda's `hash` option is not supported, because it replaces the names those styles rely on.

### Leave out Panda's default theme

If you only use Verdant's own tokens, drop `'@pandacss/preset-panda'` and add the breakpoints that Verdant's patterns use:

```js
presets: ['@pandacss/preset-base', verdantPreset],
theme: { extend: { breakpoints: { sm: '40rem', md: '48rem', lg: '64rem' } } },
```

Panda's default palette and scales are otherwise written into your stylesheet as unused CSS variables. In a one-file test on Panda 2.8, leaving them out took the CSS from 8.6 to 3.9 KiB gzipped. Keep `'@pandacss/preset-base'`: Panda 2 does not add it for you, and without it conditions such as `_hover` stop working.

The demo's own [`panda.config.ts`](../panda.config.ts) leaves the default theme out too, and adds back the few default tokens its pages need.

Then run codegen as usual:

```bash
panda codegen
```

## 3. Add the theme runtime

**This step is required if you want the Light/Dark control to work.** Without it you still get automatic theming through `prefers-color-scheme`, but an explicit user choice cannot take effect.

The preset's `globalCss` keys off a `data-theme-override` attribute on `<html>`. Something has to set that attribute, and it has to happen before first paint or users see a flash of the wrong theme. The package ships a script that does it:

```html
<!-- in <head>, BEFORE your stylesheet, not deferred -->
<script src="/verdant-theme-toggle.js"></script>
<link rel="stylesheet" href="/styles.css">
```

Copy it into whatever directory you serve static files from:

```bash
cp node_modules/@sustainablewebsites/verdant-design/src/theme-toggle.js public/verdant-theme-toggle.js
```

The script looks for radio inputs named `theme-preference` and keeps them in sync with the stored choice. Give it markup like this anywhere on the page:

```html
<fieldset aria-label="Theme preference">
  <legend>Theme</legend>
  <label for="theme-pref-system">
    <input type="radio" id="theme-pref-system" name="theme-preference" value="system" checked>
    <span>System</span>
  </label>
  <label for="theme-pref-light">
    <input type="radio" id="theme-pref-light" name="theme-preference" value="light">
    <span>Light</span>
  </label>
  <label for="theme-pref-dark">
    <input type="radio" id="theme-pref-dark" name="theme-preference" value="dark">
    <span>Dark</span>
  </label>
</fieldset>
```

For a compact version behind one button, put the same fieldset in a `<details>` styled with the `themePicker` recipe. Add `data-theme-picker` and the script also closes it on Escape, or when the reader clicks or tabs elsewhere. The [gallery](https://verdant-design.org/components) has the full markup.

The preference is stored in `localStorage` under `verdant-theme-preference`. Choosing System removes the key and falls back to the media query. If `localStorage` is unavailable the script degrades to System rather than throwing.

### The attributes it sets

| Attribute on `<html>` | Values | Purpose |
| --- | --- | --- |
| `data-theme-preference` | `system` \| `light` \| `dark` | What the user chose |
| `data-theme-resolved` | `light` \| `dark` | What that resolves to now; also drives `color-scheme` |
| `data-theme-override` | `light` \| `dark`, absent for System | What `globalCss` keys off |

If you would rather set these yourself, you can skip the script entirely — write those attributes with your own framework's theming code and the CSS will follow.

## What you get

### Tokens

Spacing is a 7-step scale, not a full ramp. Values outside it are a deliberate opt-out, not a supported token.

| Category | Tokens |
| --- | --- |
| Spacing | `1` 4px, `2` 8px, `3` 12px, `4` 16px, `6` 24px, `8` 32px, `12` 48px |
| Radii | `sm` 4px, `md` 8px, `lg` 16px, `full` 999px |
| Fonts | `sans` (system UI stack), `mono` (system mono stack) |
| Font sizes | `displayLg` 32/40, `displayMd` 24/32, `displaySm` 20/28, `body` 16/24, `bodySm` 14/20, `label` 13/16 (px at the default 16px root) |

Font sizes and line heights are published in `rem`, so text follows the reader's browser font-size setting. If your site changes the root font size, Verdant's type scales with it.

**There are no web fonts, and adding one is a decision with a cost.** The `sans` stack is system-only so a page costs zero font bytes and has no font-swap reflow.

### Semantic colours

Colours are semantic, never raw hex: `surface.100`, `surface.200`, `ink`, `ink.muted`, `ink.placeholder`, `accent`, `accent.strong`, `accent.ink`, `border`, `border.control`, `focusRing`, `positive`, `positive.ink`, `info`, `info.ink`, `warning`, `warning.ink`, `critical`, `critical.ink`, plus a decorative `foliage.*` set for illustration.

Every token carries a light and a dark value, so `_dark` is handled for you. **Use the semantic name and theming is automatic; hard-code a hex and it breaks in dark mode.**

Use each `*.ink` token as the label color on its matching solid status fill. For a neutral fifth step in a five-level scale, use `ink` on `surface.200`; both are verified in light, dark and increased-contrast modes.

23 foreground/background pairings are verified in both themes on every build. The worst text pairing measures **4.80:1** against a 4.5:1 floor, and the worst functional pairing (borders, focus rings) **4.35:1** against a 3:1 floor. Under `prefers-contrast: more` a stronger token set swaps in, verified at 7:1 for text and 4.5:1 for boundaries.

Without an explicit theme override, both the standard and increased-contrast colours follow Panda's `dark` condition (a `prefers-color-scheme: dark` media query by default). If another preset or your configuration replaces it with a selector, both colour sets follow that selector. Explicit `data-theme-override` choices still take precedence.

The `foliage.*` illustration colours are decorative and are **not** contrast-verified. Do not use them for text.

### Recipes

| Recipe | Variants | Notes |
| --- | --- | --- |
| `button` | `variant: primary \| secondary` | 44px minimum target; moves 1px while pressed; toggle look follows `aria-pressed` |
| `card` | — | Raised surface, token border and radius |
| `fieldInput` | `status: success` | For `input`, `select` and `textarea`. 44px minimum; styled placeholder, focus, read-only, error and disabled states |
| `fieldCheck` | — | For `type="checkbox"` and `type="radio"`; checked, mixed, error and disabled states |
| `fieldChoice` | — | The label around a `fieldCheck` and its text; makes the row a 44px target |
| `switchTrack` | `on: true` | Visual state follows `aria-checked`, including in forced colors |
| `themePicker` | — | On a `<details>`: a 44px button that opens the System/Light/Dark choices; needs the [theme script](#3-add-the-theme-runtime) |
| `spinner` | `preview: true` | Animates only under `prefers-reduced-motion: no-preference`, and only in `preview` |
| `skeleton` | `preview: true` | Same bounded-motion rule |

```js
import { button, card } from '../styled-system/recipes'
const primary = button({ variant: 'primary' })
```

#### Form states

Error, read-only and disabled looks follow the HTML, so what people see can't drift from what assistive technology announces:

| State | How to set it |
| --- | --- |
| Error | `aria-invalid="true"` on the control. For radios, put it on the group: `<fieldset role="radiogroup" aria-invalid="true">` |
| Success | `fieldInput({ status: 'success' })`, because HTML has no attribute for it |
| Disabled, read-only | The `disabled` and `readonly` attributes |
| Mixed checkbox | The `indeterminate` property, from JavaScript |

A border color is never enough on its own. Add a message and link it to the control with `aria-describedby`:

```js
import { css } from '../styled-system/css'
import { fieldInput, fieldCheck, fieldChoice } from '../styled-system/recipes'

const errorText = css({ fontSize: 'bodySm', lineHeight: 'bodySm', color: 'critical' })

const form = `
<label for="email">Email</label>
<input class="${fieldInput()}" id="email" type="email" aria-invalid="true" aria-describedby="email-error">
<p class="${errorText}" id="email-error">Add the part after the @ sign.</p>

<label class="${fieldChoice()}">
  <input class="${fieldCheck()}" type="checkbox" name="updates">
  <span>Email me about updates</span>
</label>`
```

An empty required field is not styled as an error until you set `aria-invalid`. Selects keep the browser's own arrow.

Motion is opt-in by design. The animated variants are bounded to a finite number of iterations rather than looping forever, so a loading state does not animate indefinitely.

### Layout patterns

`container` (1080px max, responsive token padding), `stack` (flex with a token gap) and `grid` (fixed or auto-fit columns). Grid tracks use `minmax(0, 1fr)`, and auto-fit tracks cap their minimum at `100%`, so a wide fallback font cannot push a column past a 320px viewport.

```js
import { container, stack, grid } from '../styled-system/patterns'
const page = container()
const column = stack({ gap: '6' })
const cards = grid({ columns: { base: 1, md: 3 } })
```

### Global CSS

Registering the preset also applies: a `body` baseline, underlined links with accent colours, a consistent 2px `:focus-visible` ring, `color-scheme` wiring, the `prefers-contrast: more` token swap with thicker control borders, and the keyframes the recipes use. Set `preflight: true` for the reset these assume.

## Browser support

Any browser supporting CSS custom properties, cascade layers and `:focus-visible` — Chrome/Edge 99+, Firefox 97+, Safari 15.4+. `prefers-contrast` and `prefers-reduced-motion` degrade silently where unsupported; you get the standard theme rather than an error.

Cascade layers are load-bearing. The preset relies on `!important` in an earlier layer beating normal declarations in a later one to make explicit theme choices win over Panda's token layer.

## Keeping pages light

The preset emits only what you reference. Two things to preserve that:

- **Do not add a `staticCss` block** unless you need it. Force-generating a wide utility surface defeats static extraction and ships CSS nobody uses.
- **Keep `css()` calls literal.** Panda extracts by reading source, so `css({ padding: '4' })` works and `css(propsFromSomewhere)` does not.

For reference, the demo site ships about 15 KiB for initial render, Brotli-compressed, including all CSS.

## Known gaps

Honest limits in 0.x:

- The preset styles form controls, not whole forms. Labels, hints, error text and the `aria-describedby` and `aria-invalid` wiring are yours to add; the [gallery's](https://verdant-design.org/components) snippets are a starting point. There is no recipe for file, range or color inputs.
- The preset gives links an underline and accent colour but no visited or active styling. The gallery's link specimen has a visited style you can copy.
- Release notes and a package changelog are generated by [release-please](RELEASING.md) for new releases.
- Contrast is verified for the 23 documented pairings, not for every possible token combination.
- The theme runtime is a static file whose constants mirror `src/theme-values.mjs`. They are kept in sync by a test, but there is no single generated source.

## Working on the preset itself

The preset lives in this repository as an npm workspace, and the demo site consumes it the same way an external project would:

```bash
git clone https://github.com/ivanoats/verdant-wsg-demo.git
cd verdant-wsg-demo
npm install          # links packages/verdant-design into node_modules
npm run dev          # http://localhost:4321, rebuilds on save
npm run verify:ci    # build + byte budgets + unit and browser tests
```

Editing anything under `packages/` triggers `panda codegen` on the next dev rebuild, so token changes show up without restarting.

## License

ISC. See [LICENSE](../LICENSE).
