# @sustainablewebsites/verdant-design

Verdant is a [PandaCSS](https://panda-css.com) preset with defaults aligned to selected [W3C Web Sustainability Guidelines](https://w3c.github.io/sustainableweb-wsg/): system fonts instead of downloaded ones, only the CSS a page actually uses, contrast-verified semantic colour tokens, and dark mode, reduced motion and increased contrast respected out of the box.

It ships tokens, recipes, layout primitives and a theme contract — not a component library. You write your own markup.

Not on Panda? The same package has two other ways in, and neither installs or needs Panda:

- **[One CSS file](https://github.com/ivanoats/verdant-wsg-demo/blob/main/docs/STANDALONE-CSS.md)**, `@sustainablewebsites/verdant-design/verdant.css`: the card, buttons and form controls for any site, about 2.2 KB with Brotli.
- **[Tailwind 4](https://github.com/ivanoats/verdant-wsg-demo/blob/main/docs/TAILWIND.md)**, `@sustainablewebsites/verdant-design/tailwind.css`: Verdant's values as utilities such as `bg-vd-accent`.

## Install the Panda preset

```bash
npm install -D @sustainablewebsites/verdant-design @pandacss/dev @pandacss/preset-base @pandacss/preset-panda
```

```js
// panda.config.ts
import { defineConfig } from '@pandacss/dev'
import { verdantPreset } from '@sustainablewebsites/verdant-design'

export default defineConfig({
  preflight: true,
  presets: ['@pandacss/preset-base', '@pandacss/preset-panda', verdantPreset],
  include: ['./src/**/*.{js,jsx,ts,tsx}'],
  outdir: 'styled-system',
})
```

This works on Panda 1 and 2. On Panda 1, add `@1` to each `@pandacss/*` package.

To make an explicit Light/Dark choice work you also need the theme runtime shipped at
`@sustainablewebsites/verdant-design/theme-toggle.js`. Without it you get `prefers-color-scheme` only.

**[Full installation guide, token reference and known gaps →](https://github.com/ivanoats/verdant-wsg-demo/blob/main/docs/INSTALL.md)**

## What's in it

- **Tokens** — a 7-step spacing scale, 4 radii, 6 type sizes, system `sans`/`mono` stacks. No web fonts.
- **Semantic colours** — `surface.*`, `ink.*`, `accent.*`, `border.*`, status colours and status label colours, each with light and dark values. 23 pairings contrast-verified in both themes; worst text pairing 4.80:1, worst functional 4.35:1.
- **Recipes** — `button`, `card`, `fieldInput` (inputs, selects and textareas), `fieldCheck` and `fieldChoice` (checkboxes and radios), `switchTrack`, `themePicker`, `spinner`, `skeleton`. Error, disabled and read-only looks follow the HTML attributes. 44px minimum targets; animation bounded and gated behind `prefers-reduced-motion`.
- **Patterns** — `container`, `stack`, `grid`, replacing Panda's built-ins so defaults come from Verdant's scale.
- **Theme contract** — System/Light/Dark from one token set, plus a `prefers-contrast: more` set verified at 7:1 text and 4.5:1 boundaries.

## Status

0.x — the API may change between minor versions. The CSS file and Tailwind theme are new, and have been tested in Chromium only, without a screen reader. See [known gaps](https://github.com/ivanoats/verdant-wsg-demo/blob/main/docs/INSTALL.md#known-gaps).

Live demo and reference implementation: [verdant-design.org](https://verdant-design.org/)

## License

ISC
