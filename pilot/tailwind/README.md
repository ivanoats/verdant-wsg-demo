# Verdant on a Tailwind site

Step 4 of the [portability plan](../../docs/portable-verdant-plan.md): the
account settings form in Tailwind 4 utilities, with Verdant's colors, spacing,
type and themes. It needs no Panda. It is a trial, so it is not in the npm
package and may still change.

| File | What it is |
| --- | --- |
| `verdant-theme.css` | Verdant's names for Tailwind, such as `bg-vd-accent` and `p-vd-4` |
| [`../standalone/verdant-variables.css`](../standalone/verdant-variables.css) | The values behind them, in light, dark and increased contrast |
| `app.css` | The import order |
| `example.html` | The form, ready to copy |
| `classes.mjs` | The same classes by component, and the source of `example.html` |

## Two ways to do it

A Tailwind site can also link the [standalone CSS](../standalone/README.md) and
use its `vd-` classes. Both ways look the same and pass the same tests.

| Added to the Tailwind page, Brotli | Utilities | Standalone CSS, linked |
| --- | --- | --- |
| CSS | 2,216 bytes | 2,227 bytes |
| HTML | 673 bytes | 90 bytes |
| Whole page | 2,889 bytes | 2,317 bytes |
| Requests | 0 | 1 |
| Site rules outside a layer, such as `button {}` | Win, and break the buttons | Lose |
| States to keep in step with Verdant | Yours, copied into your markup | Verdant's, in the file |

**Link the standalone CSS** if you want Verdant's controls as they are. It is
smaller, covers more states and updates by replacing one file. HTML is usually
sent again on every visit, while CSS is cached, so the utilities also cost more
over time. One catch: this file is outside Tailwind's layers, so it beats your
utilities too. To add a margin to a `vd-btn`, put it on a wrapper or write
`mt-4!`.

**Use the utilities** if you want to adjust the design in your markup, or need
Verdant's values in components it doesn't have.

## Use the utilities

You need Tailwind 4 with its reset (Preflight) on, as `@import "tailwindcss"`
has it.

1. Copy `verdant-theme.css` and `verdant-variables.css` next to your main
   stylesheet.
2. Import them after Tailwind and before your own CSS:

   ```css
   @import "tailwindcss";
   @import "./verdant-variables.css";
   @import "./verdant-theme.css";
   ```

3. Copy the form, or the parts you need, from `example.html`.
4. Build your CSS as you do now.

Keep `scheme-vd` on the card. It makes native parts, such as a date picker's
icon, follow the theme, and everything inside inherits it. Put it on a field
that you use outside a card.

Your palette, spacing and reset stay as they are. Every Verdant name has `vd-`
in it, and importing the files without using them adds only the variables.
Don't keep a spare copy of `example.html` in the project: Tailwind scans it and
writes every class in it.

To remove Verdant, delete the two imports and the classes you copied.

### Light, dark and your own switch

The form follows the visitor's system. On a site that is always light, pin it
with `<html data-theme-override="light">`. If your site switches themes with a
`dark` class, set this attribute to `light` or `dark` at the same moment, or the
form follows the system and not your switch. Don't add `dark:` to Verdant
colors, because they already change.

## When your styles and Verdant's meet

| On your site | What happens | What to do |
| --- | --- | --- |
| Element rules outside a layer, such as `button { border: 0 }` or `* { padding: 0 }` | They beat every utility, Tailwind's own included. The Save button loses its fill, Cancel its border, both their padding | Move the rules into `@layer base { … }`. Tested with that fix |
| `a:hover` or `button:hover` in the base layer | Nothing. Labels stay readable, also on links | |
| `@tailwindcss/forms` | A second, blue focus ring, and its own tick over Verdant's | Add `[box-shadow:none]` to fields, and `[box-shadow:none] bg-none` to the checkbox |
| `prefix(tw)` | Works | Put `tw:` before every class, as in `tw:bg-vd-accent` |
| No Preflight | Fields stick out of the card and controls use the wrong font | Not supported. Link the standalone CSS |

The first two rows are covered by tests. The other three were each checked once
by hand, in dark mode, on 2026-12-26 with `@tailwindcss/forms` 0.5.11.

## States that are not covered

The utilities cover what the form uses: rest, hover, focus, pressed, disabled,
read-only, error, checked, increased contrast, forced colors and reduced motion.
These exist in the standalone CSS and have no utility version here:

- Radio buttons, and a checkbox that is partly selected or has an error
- A field marked as correct
- A button that stays pressed (`aria-pressed`), or a link that is disabled with
  `aria-disabled`
- Links in running text

On a touch screen the utilities show no hover colors, because Tailwind limits
`hover:` to devices that can hover. The other two versions may keep them after a
tap.

## Rebuild it

```bash
npm run pilot:tailwind
```

Run it after changing `classes.mjs` or the shared values, and commit the
results. CI fails if they are out of date.

## Tested

Tailwind 4.3.5 in Chromium only, with the same checks as every other version.
The computed styles match the Panda form at rest, on hover and with focus, apart
from the secondary button's background, which is filled as in the standalone
CSS, and the wrapping of very long words. One test installs only Tailwind in an
empty project and gets the same CSS. No screen reader, other browser or real
site has been tried yet.
