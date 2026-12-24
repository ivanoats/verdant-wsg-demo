---
name: verdant-design
description: Convert an existing website to the Verdant design system (@sustainablewebsites/verdant-design), a PandaCSS preset with low-weight, accessible defaults. Use this whenever the user wants to move, migrate, restyle or convert a site to Verdant, adopt Verdant tokens or recipes, replace Park UI or another Panda preset with Verdant, or add Verdant to a plain HTML and CSS site, even if they only say "use Verdant here". Checks whether the site is a good fit, maps its styles to Verdant, converts one page at a time, and measures accessibility and page weight before and after.
version: 0.1.0
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# Convert a site to Verdant

Verdant is a PandaCSS preset: tokens, a few recipes, three layout patterns and a light, dark and high-contrast theme. It has no components and ships no JavaScript except an optional theme script. A conversion restyles the markup a site already has. It should not change what the site says or does.

Written against Verdant 0.2.0. Verdant is 0.x, so check the installed version. If it is newer, read the [install guide](https://github.com/ivanoats/verdant-wsg-demo/blob/main/docs/INSTALL.md) first, and trust the installed package over this file.

## 1. Check the fit

Read `package.json`, the Panda config, the global stylesheet, the layout and one busy page. Then place the site:

| Site | What to do |
| --- | --- |
| Panda CSS, with or without Park UI or another preset | Good fit. Continue. |
| Plain HTML and CSS | Good fit if the owner accepts a build step for the stylesheet. Give the warnings below and do step 2 as usual, then use [references/plain-html.md](references/plain-html.md) in place of steps 3 and 4. |
| Tailwind, CSS-in-JS, Bootstrap, or a component library that brings its own styles | Poor fit for now. It means rewriting the styling layer. Say so, give a rough count of the files involved, and stop unless the user still wants it. |

Before changing anything, tell the user about the effects they may not expect:

- **Colors change.** Verdant's accent is green. If the site has a brand color, ask whether to keep it. To keep it, follow [Keeping a brand color](references/mapping.md#keeping-a-brand-color). Changing the tokens alone is not enough: the green comes back with an explicit Light/Dark choice or increased contrast.
- **Dark mode turns on.** Verdant follows the reader's system setting. A site that was light only will now have a dark theme, and every page needs checking in it.
- **Controls get bigger.** Buttons and fields are at least 44px high, and field text is 16px.
- **Web fonts go.** Verdant uses system fonts. If a font is part of the brand, ask before removing it.

Work on a branch. If the checkout has uncommitted work, leave it alone and use a separate copy or worktree.

## 2. Measure before

Do this first, because you cannot recover the numbers later.

Build the site for production and serve that build. Dev servers send far more than readers get. Use the project's own test fixtures or offline mode if it has one, so both runs see the same data.

[scripts/measure.mjs](scripts/measure.mjs) records transfer size by type, axe results in both themes, content that overflows, scrolls sideways or is cut off at 320px, and screenshots. It needs `playwright` and `@axe-core/playwright` in the directory you run it from. If the site lacks them, install them in a temporary directory rather than adding them to the site. Match the site's Playwright version if it has one, so an installed browser can be reused.

```bash
node <skill>/scripts/measure.mjs --out before.json --screens shots/before http://localhost:3000/ http://localhost:3000/about
```

An empty form or a closed menu hides most of an app. Pass `--setup` with a module that stubs third-party requests and puts the page in a realistic state; the script's header describes it.

Run the site's own tests now as well. If one is flaky before the conversion, you need to know that before you blame the conversion for it.

## 3. Install

```bash
npm install -D @sustainablewebsites/verdant-design
```

```js
presets: ['@pandacss/preset-base', verdantPreset],
theme: { extend: { breakpoints: { sm: '40rem', md: '48rem', lg: '64rem' } } },
// Panda 2 only
optimize: { removeUnusedTokens: true, removeUnusedKeyframes: true },
```

- This preset list works on Panda 1 and 2. Panda 2 adds no presets of its own, and `'@pandacss/dev/presets'`, common in Panda 1 configs, no longer resolves there.
- Install `@pandacss/preset-base` at the same version as `@pandacss/dev`.
- Keep the `breakpoints`. Verdant's `container` pattern uses `md`, and without it that rule silently does nothing.
- Leave `removeUnusedTokens` off if hand-written CSS reads the variables, such as `var(--colors-accent)`. Panda only sees its own calls.
- Keep `preflight: true`, and the existing `include`, `outdir` and `importMap`.
- Remove the old preset once nothing uses it. Two presets that both define `button` or `card` merge into something neither intended.
- A custom `dark` condition must go under `conditions.extend`.

Run `panda codegen --clean` once after swapping presets, so types from the old one don't linger.

## 4. Find every style that no longer resolves

**An unknown token does not fail the build.** Panda writes the name straight into the stylesheet, as in `color: fg.muted`, and the browser ignores the rule. The page then looks almost right.

To get a complete list, copy the Panda config to a temporary file, add `strictTokens: true`, generate from it, and typecheck:

```bash
npx panda codegen -c panda.strict.config.ts && npx tsc --noEmit
```

Each error is a value Verdant does not define. Work until only deliberate literals are left, such as `100dvh` or `384px`. Then delete the temporary config and run codegen from the real one. Without TypeScript, search the generated CSS for old token names instead.

## 5. Convert one page at a time

Start with the layout and global styles, then one page. Get it working before the next one. Use [references/mapping.md](references/mapping.md) for the token and recipe mapping.

The rules that matter most:

- **Use a recipe where one exists** (`button`, `card`, `fieldInput`, `fieldCheck`, `fieldChoice`, `switchTrack`). Adjust it with `cx(button(), css({ … }))`; `css()` wins over recipes.
- **Always set `lineHeight` with `fontSize`.** Verdant's body line height is a fixed 24px and is inherited, so small text on its own ends up too loose and large text overlaps.
- **Put status text on `surface.200`.** `positive`, `info`, `warning` and `critical` are contrast-checked as text on that surface only.
- **Use `border` for dividers and `border.control` for controls.** `border` is too faint to mark the edge of an input.
- **Drop custom focus styles.** Verdant sets a visible ring everywhere. If an input removes its outline because a wrapper draws the box, put the ring on the wrapper with `_focusWithin`.
- **Keep calls literal.** Pick between whole calls, as in `on ? button({ variant: 'primary' }) : button({ variant: 'secondary' })`.
- **Leave content, labels, ARIA attributes, element order and behavior alone.** If you find a problem in them, report it.
- **Leave data colors alone**, such as chart series and map lines, unless the user asks. They carry meaning, and Verdant has no data palette.

Check whether web fonts are used at all before you discuss them. A font can be loaded without any rule referring to it, and then removing it changes nothing but the download.

Third-party widgets often hard-code a light background and inherit text color. In dark mode that gives light text on white. Set a fixed text color to match the fixed background.

An explicit Light/Dark switch is optional and needs Verdant's theme script. Add it only if the user wants one; the install guide has the markup.

## 6. Check the result

Run the site's lint, typecheck and tests. If tests stub `styled-system`, the stubs may need `cx`, `styled-system/recipes` and `styled-system/patterns`.

Then rebuild, serve and measure the same way as before:

```bash
node <skill>/scripts/measure.mjs --out after.json --screens shots/after http://localhost:3000/ http://localhost:3000/about
node <skill>/scripts/measure.mjs --compare before.json after.json
```

**Look at the screenshots**, in both themes and at 320px. The numbers will not tell you that a time field is cut off or a row wraps badly. Also open menus, dialogs and popups in dark mode and tab through the page once, because the script does neither.

## 7. Report

Give the user the comparison table and the before and after screenshots, and say:

- What got better, what got worse and what did not change. Separate savings that come from Verdant from cleanup you did along the way, such as removing an unused font.
- What you left alone and why, including axe failures inside third-party widgets.
- What still needs a person: axe's "to review by hand" items, a screen reader pass, and any brand color you overrode.

**Do not say that the site conforms to WCAG or the W3C Web Sustainability Guidelines.** Automated checks find only some accessibility problems, and WSG also covers hosting, content and business practice, which a stylesheet cannot change. "Uses a design system whose defaults follow selected WSG guidelines" is accurate.

Do not merge or deploy the conversion unless the user asks.
