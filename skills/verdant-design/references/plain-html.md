# Verdant on a plain HTML and CSS site

This replaces steps 3 and 4 of the skill. Do steps 1 and 2 first: the owner needs the warnings, and without `before.json` there is nothing to compare at the end.

Panda builds a stylesheet from calls it finds in JavaScript, TypeScript, Vue, Svelte and Astro files. It does not read class names in `.html` files. For hand-written HTML, have it emit the recipes and tokens once and use them by name. The site gains a build step for one CSS file and no JavaScript.

If the HTML comes from JavaScript templates, use `css()` and the recipes in those templates instead and skip this file. The CSS will hold only what the pages use.

## Setup

```bash
npm install -D @pandacss/dev @pandacss/preset-base @sustainablewebsites/verdant-design
```

```js
// panda.config.mjs
import { defineConfig } from '@pandacss/dev'
import { verdantPreset } from '@sustainablewebsites/verdant-design'

export default defineConfig({
  preflight: true,
  presets: ['@pandacss/preset-base', verdantPreset],
  theme: { extend: { breakpoints: { sm: '40rem', md: '48rem', lg: '64rem' } } },
  include: [],
  outdir: 'styled-system',
  // List only the recipes the pages use. fieldCheck and fieldChoice need a
  // version newer than 0.2.
  staticCss: { recipes: { button: ['*'], card: ['*'], fieldInput: ['*'], fieldCheck: ['*'], fieldChoice: ['*'] } },
})
```

```bash
npx panda cssgen --minify --outfile verdant.css
```

Leave `optimize.removeUnusedTokens` off. Panda cannot see that your own CSS uses the variables, and would remove them.

This example comes to about 3 KiB compressed. Add `styled-system/` to `.gitignore`.

## Use

```html
<link rel="stylesheet" href="/verdant.css">
<link rel="stylesheet" href="/site.css">

<a class="btn btn--variant_primary" href="/join">Join</a>
<button class="btn btn--variant_secondary" type="button">Cancel</button>
<div class="card">…</div>
<input class="fieldInput" id="email" type="email">
<label class="fieldChoice"><input class="fieldCheck" type="checkbox" name="updates"><span>Email me updates</span></label>
```

In the site's own CSS, replace values with variables: `var(--colors-ink-muted)`, `var(--spacing-4)`, `var(--radii-md)`, `var(--font-sizes-body-sm)` with `var(--line-heights-body-sm)`. The names are the token names with dots and capitals turned into hyphens.

## Cascade layers

Verdant's CSS is in cascade layers, and any CSS outside a layer beats it whatever the specificity. An old `button { background: blue }` in `site.css` will override `.btn`. So delete each old rule as you convert the element it styles. If you cannot yet, put the old stylesheet in a layer of its own, from a file linked before `verdant.css`. The first file to name the layers sets their order, and earlier layers lose:

```css
/* legacy.css, linked before verdant.css */
@layer legacy, reset, base, tokens, recipes, utilities;
@import url('/old.css') layer(legacy);
```

## Find what to convert

There are no Panda calls to typecheck, so search `site.css` for hex colors, pixel font sizes and `font-family` instead. Then continue with step 5 of the skill.
