# Verdant as one CSS file

Verdant's card, buttons and form controls in one stylesheet, for a site with any
build tool or none. It adds about 2.3 KB to a page, Brotli-compressed, and needs
no JavaScript. For the whole design system, with tokens and layout in your own
styles, use the [Panda preset](INSTALL.md). On a Tailwind site, read
[Verdant with Tailwind](TAILWIND.md) first.

Needs version 0.5.0 or later. It is 0.x and new, so read [what has been
tested](#tested).

## Get the file

With npm, install the package and copy the file to where you serve your styles.
Panda is not installed with it.

```bash
npm install -D @sustainablewebsites/verdant-design
cp node_modules/@sustainablewebsites/verdant-design/css/verdant.css public/verdant.css
```

A bundler can import `@sustainablewebsites/verdant-design/verdant.css` instead.

Without npm, download it once and serve it from your own site:

```bash
curl -fO https://cdn.jsdelivr.net/npm/@sustainablewebsites/verdant-design@0.5/css/verdant.css
```

`variables.css`, in the same folder, has the colors, spacing and type sizes alone,
for a site that writes its own components.

## Use it

Link it before your own stylesheet and add the classes:

```html
<link rel="stylesheet" href="/verdant.css">
<link rel="stylesheet" href="/site.css">

<form class="vd-card vd-form">
  <h2 class="vd-formTitle">Newsletter</h2>
  <div class="vd-field">
    <label class="vd-fieldLabel" for="email">Email</label>
    <input class="vd-fieldInput" id="email" type="email" aria-describedby="email-help">
    <p class="vd-fieldHelp" id="email-help">One message a month.</p>
  </div>
  <label class="vd-fieldChoice"><input class="vd-fieldCheck" type="checkbox"><span>Send me events too</span></label>
  <div class="vd-actions">
    <button class="vd-btn vd-btn--variant_primary" type="submit">Sign up</button>
    <a class="vd-btn vd-btn--variant_secondary" href="/">Cancel</a>
  </div>
</form>
```

The [example page](../pilot/standalone/example.html) has a longer form, with a
read-only field, an error and disabled controls.

| Class | For |
| --- | --- |
| `vd-card` | The box around a form or other content |
| `vd-form`, `vd-formTitle` | Stacks a form's parts, up to 480px wide, and its heading |
| `vd-field` | Wraps a label, its field and its help text |
| `vd-fieldLabel`, `vd-fieldInput`, `vd-fieldHelp`, `vd-fieldError` | The parts of a field. `vd-fieldInput` is for inputs, selects and text areas |
| `vd-fieldChoice`, `vd-fieldCheck` | The label around a checkbox or radio, and the control itself |
| `vd-actions` | A row of buttons |
| `vd-btn` with `vd-btn--variant_primary` or `vd-btn--variant_secondary` | A button, or a link that looks like one |

Mark an error with `aria-invalid="true"` on the field, and put the message in a
`vd-fieldError` paragraph named in `aria-describedby`.

Only elements with a `vd-` class are styled, plus links with no class inside a
`vd-card`. To remove Verdant, delete the link and the classes.

## Sites with no dark mode

The components follow the visitor's system. On a site that is always light,
pin them:

```html
<html data-theme-override="light">
```

This also keeps the components' own native parts, such as a select's arrow and
menu, light. It needs no script and leaves your page's `color-scheme` alone.
Use `dark` on a site that is always dark. Increased contrast works either way.

Without the attribute, a visitor with a dark system sees a dark card on the
light page. It stays readable, but it looks out of place. `vd-fieldHelp`,
`vd-fieldError` and the label of a disabled choice have no background of their
own, so on an unpinned site use them only inside a `vd-card`.

A page that already uses Verdant's `theme-toggle.js` needs no changes. The
script sets the same attribute.

## When your styles and Verdant's meet

- **Button colors** win over rules such as `a:hover`, `button:hover`, `.nav a`
  and `.form button`, so a label can't disappear. To recolor a button, set
  the variables on it, as in `.vd-btn { --vd-colors-accent: … }`, and check the
  contrast in both themes.
- **Everything else** is one class strong. `button {}`, `* {}` and `label {}`
  lose to it. `input[type=email]`, `.form p` and any id win. If a field or help
  text looks wrong, look for one of those first.
- **Fonts** are the system's, as in the rest of Verdant. Set `--vd-fonts-sans`
  on `:root`, in a stylesheet linked after this one, to use your own.

## Tested

Automated tests run in Playwright Chromium and Firefox, with system and chosen themes and with
normal and increased contrast. They cover the site around the form, the match
with the Panda version, light-only pages, link buttons and use without
JavaScript.

The [validation register](../VALIDATION.md#standalone-css-and-tailwind-4-pilot)
records the Safari and release Firefox checks and remaining limits. Screen
reader testing and a trial with an outside maintainer remain open.
If something is off on yours, [open an
issue](https://github.com/ivanoats/verdant-wsg-demo/issues).
