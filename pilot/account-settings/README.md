# Account settings form: the Panda reference

Step 1 of the [portability plan](../../docs/portable-verdant-plan.md). This is
the form that the standalone CSS and Tailwind versions will be compared with.
It is built apart from the site, so none of it reaches `dist/` or the budgets
in `ci/budgets.json`.

| Unstyled | Panda, light | Panda, dark |
| --- | --- | --- |
| ![The form as plain HTML](../../tests/__screenshots__/account-settings-unstyled-light.png) | ![The form in Panda with light colors](../../tests/__screenshots__/account-settings-panda-light.png) | ![The form in Panda with dark colors](../../tests/__screenshots__/account-settings-panda-dark.png) |

| File | What it holds |
| --- | --- |
| `markup.mjs` | One copy of the HTML, shared by every version |
| `classes.mjs` | The Panda classes for each part of the form |
| `panda.prefixed.config.mjs` | The same build with Panda's `prefix` option |
| `unlayer.mjs` | Takes CSS out of its cascade layers |
| `expected.mjs` | Roles, names, descriptions, Tab order, focus rings, target sizes, color pairs and size limits |
| `baseline.json` | Sizes, requests, control heights, host control colors and tool versions |

## Reproduce it

Use the Node version in `.nvmrc`.

```bash
npm ci
npm run build
npm run pilot:serve      # then open http://127.0.0.1:4174/panda.html or /unstyled.html
npx playwright test tests/account-settings.spec.mjs
npm run pilot:baseline   # measures again and rewrites baseline.json
```

CI fails if a fresh measurement differs from `baseline.json`. If the change is
intended, run the last command and review the difference. The screenshots are
`tests/__screenshots__/account-settings-*.png`, made by the `update-screenshots`
label like the gallery's.

The baseline was taken on top of commit `f769eef`. The preset last changed in
`b344886`.

## Cost

Measured on a local server with Brotli at level 11. Bodies only, without
response headers. These are not production figures.

| | Unstyled | Panda | Added |
| --- | --- | --- | --- |
| HTML | 593 bytes | 745 bytes | 152 bytes |
| CSS | 0 | 3,532 bytes | 3,532 bytes |
| Whole page | 593 bytes | 4,277 bytes | 3,684 bytes |
| Requests | 1 | 2 | 1 |
| JavaScript | 0 | 0 | 0 |

Limits for every styled version, agreed on 2026-12-25: 4,096 bytes of
compressed CSS, and 4,608 bytes added to the whole page. The tests enforce
both. On a Tailwind page the CSS limit includes Tailwind's own CSS.

## Two trials for the standalone CSS

Step 2 added two more pages with the same form. `prefixed.html` uses Panda's
`prefix` option. `unlayered.html` is that build with its cascade layers removed.
Both pass every check the reference does.

| | Panda | Prefixed | Prefixed, no layers |
| --- | --- | --- | --- |
| CSS | 3,532 bytes | 3,546 bytes | 3,483 bytes |
| Added to the page | 3,684 bytes | 3,722 bytes | 3,662 bytes |

The standalone CSS has no layers. [ADR 0007](../../docs/adr/0007-portable-verdant.md)
has the test behind that.

## The standalone CSS

`standalone.html` is the form with the file from [`pilot/standalone`](../standalone/README.md).
It is 2,227 bytes and adds 2,327 to the page.

## On a Tailwind site

Three more pages are the form on a site that uses Tailwind.
`tailwind-site.html` is that site without Verdant, `tailwind.html` has the form
in utilities, and `tailwind-linked.html` links the standalone CSS. The last two
are measured against the first. [`pilot/tailwind`](../tailwind/README.md) has
the comparison.

## What the tests check

- Roles, names, descriptions, states, Tab order and activation by keyboard, on
  both the unstyled and Panda versions.
- Every color pair in light and dark, with normal and increased contrast, both
  following the system and chosen against it. Axe runs in each of these.
- The focus ring on every control, 44px targets, a 320px screen and forced
  colors.

CI runs Chromium. The [validation register](../../VALIDATION.md#standalone-css-and-tailwind-4-pilot)
covers the local Firefox and Chromium runs, desktop Safari checks on the
portable forms and remaining screen reader work.

## What the next steps need to know

- **Verdant changes the host's own controls today.** The date input outside the
  form has no Verdant classes. On a dark system, loading the Panda stylesheet
  changes its `color-scheme` from `normal` to `light dark`, its text from black
  to `rgb(241, 237, 226)` and its background from white to transparent. The
  light values change too. `baseline.json` has both. The standalone CSS leaves
  the control as it was.
- **The recipes depend on Panda's reset.** With `preflight: false`, the same
  form's fields grow from 44px to 62px tall and stick out past the card's
  padding, and the buttons fall back to Arial. The recipes set neither
  `box-sizing` nor, on buttons, a font family. The standalone CSS has no reset
  and sets both itself.
