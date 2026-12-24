# Verdant on a plain HTML and CSS site

This replaces steps 3 and 4 of the skill. Do steps 1 and 2 first: the owner needs the warnings, and without `before.json` there is nothing to compare at the end. There is no production build to measure, so serve the site's folder with a server that compresses, as `npx serve` does. `python3 -m http.server` does not, and makes the HTML and CSS look heavier than readers get. `npx serve` redirects `/tools.html?state=dialog` to `/tools` and drops the query, so leave `.html` out of the addresses you measure.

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
  // List only the recipes the pages use. fieldCheck and fieldChoice need 0.3.
  staticCss: { recipes: { button: ['*'], card: ['*'], fieldInput: ['*'], fieldCheck: ['*'], fieldChoice: ['*'] } },
})
```

```bash
npm pkg set scripts.css="panda cssgen --minify --outfile verdant.css"
npm run css
```

If the site has a brand color, add the overrides from [Keeping a brand color](mapping.md#keeping-a-brand-color) to this config. They work the same way here.

Leave `optimize.removeUnusedTokens` off. Panda cannot see that your own CSS uses the variables, and would remove them.

This example comes to between 3 and 4 KiB compressed.

- Add `node_modules/` and `styled-system/` to `.gitignore`. A site with no `package.json` often has no `.gitignore` either.
- Commit `verdant.css`, so the host still needs no build. Run `npm run css` again after changing the config or updating Verdant.
- If the host publishes the whole folder, check that it does not upload `node_modules/`.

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

In the site's own CSS, replace values with variables: `var(--colors-ink-muted)`, `var(--spacing-4)`, `var(--radii-md)`, `var(--font-sizes-body-sm)` with `var(--line-heights-body-sm)`. The names are the token names with dots and capitals turned into hyphens. Media queries cannot read variables, so write breakpoints there as plain lengths.

Use the addresses the site already uses. If its pages link `css/style.css` without a leading slash, link `css/verdant.css` the same way, or the pages break when opened from a subfolder.

`css()`, `cx()` and the `container`, `stack` and `grid` patterns are not available here. Where the skill or the mapping suggests them, write the rule in `site.css`.

### Styles to write yourself

Verdant's reset removes the browser's defaults and gives most text elements nothing in their place. Headings come out the size of body text, lists lose their bullets, and paragraphs have no space between them. Set these first, then adjust the sizes to the site:

```css
h1, h2, h3, h4 { font-weight: 700; margin-bottom: var(--spacing-3); }
h1 { font-size: var(--font-sizes-display-lg); line-height: var(--line-heights-display-lg); }
h2 { font-size: var(--font-sizes-display-md); line-height: var(--line-heights-display-md); }
h3, h4 { font-size: var(--font-sizes-display-sm); line-height: var(--line-heights-display-sm); }
p, ul, ol { margin-bottom: var(--spacing-4); }
ul { list-style: disc; padding-left: var(--spacing-6); }
ol { list-style: decimal; padding-left: var(--spacing-6); }
```

Bullets then appear in menus too, so set `list-style: none; padding: 0` on those lists.

These need a rule as well:

- **Tables, badges, alerts, tabs and pagination.** Verdant has no recipe for them. Use the color roles in [mapping.md](mapping.md#color).
- **Text over a photo.** The tokens change with the theme and the photo does not. Keep a fixed dark shade over the photo, fixed white text and a white focus ring, and give `.btn--variant_secondary` `background: var(--colors-surface-200)` there, because it is transparent.
- **A button beside a field.** `.fieldInput` is 100% wide and squeezes the button until its label wraps. Set `flex: none` on the button.
- **Errors marked by a class.** `.fieldInput` turns red when the field has `aria-invalid="true"`. Many older scripts add a class such as `.error` to a wrapper instead. Style that class with `border: 2px solid var(--colors-critical)`, and tell the user that screen readers are not told about the error.

## Cascade layers

Verdant's CSS is in cascade layers, and any CSS outside a layer beats it whatever the specificity. An old `button { background: blue }` in `site.css` will override `.btn`. Look for these two first, because many hand-written sites have both:

- **A reset such as `* { margin: 0; padding: 0 }`.** Outside a layer it beats every recipe, so checkboxes, cards and buttons lose their padding. Delete it. Verdant's own reset does the same job.
- **Classes named `.btn` or `.card`.** Verdant uses these names too. The old rules restyle Verdant's buttons and cards, so delete them, or rename the old class where a page still needs it.

The simplest way to convert one page at a time is to give converted pages `verdant.css` and a new `site.css`, and leave the old stylesheet linked from the others. Delete it when no page uses it.

If a page has to use both, put the old stylesheet in a layer between Verdant's base styles and its recipes, from a file linked before `verdant.css`. The first file to name the layers sets their order:

```css
/* legacy.css, linked before verdant.css */
@layer reset, base, tokens, legacy, recipes, utilities;
@import url('old.css') layer(legacy);
```

The address in `@import` is relative to `legacy.css`, so match it to where the old file is.

Do not put `legacy` first. Earlier layers lose, so Verdant's reset would remove the old stylesheet's margins, padding and heading sizes. Old and new rules for `.btn` and `.card` still mix in this setup, so rename the old ones.

## Find what to convert

There are no Panda calls to typecheck, so search instead. Colors and sizes also sit in `style` attributes, `<style>` blocks and scripts:

```bash
grep -rnE '#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|font-family|font-size: *[0-9.]+px|style=|<style|fonts\.googleapis' --include='*.html' --include='*.css' --include='*.js' --include='*.mjs' --include='*.cjs' --exclude-dir=node_modules --exclude=verdant.css .
```

Before you rename or remove a class, search the scripts for it. A menu, dialog or form check often depends on it.

A misspelled variable fails silently, like an unknown token. This lists every variable `site.css` uses that nothing defines, and should print nothing:

```bash
comm -23 <(grep -ohE 'var\(--[a-zA-Z0-9-]+' site.css | sed 's/var(//' | sort -u) <(grep -ohE -e '--[a-zA-Z0-9-]+:' verdant.css site.css | tr -d ':' | sort -u)
```

If converted pages still link another stylesheet that defines variables, add that file after the second `site.css`. Leave it out otherwise, so that a variable left behind in the old stylesheet is reported.

Then continue with step 5 of the skill. Hand-written sites often use a `<div>` or `<span>` with a click handler as a menu button, a close button or an accordion heading. The keyboard cannot reach these and axe does not report them. Restyle them, leave their behavior alone, and list them in your report.
