# Standalone CSS

Step 3 of the [portability plan](../../docs/portable-verdant-plan.md): Verdant's
card, buttons and form controls as one CSS file. A site links it and builds
nothing. It is a trial, so it is not in the npm package and may still change.

| File | What it is |
| --- | --- |
| `verdant.css` | Variables and components, 2,227 bytes with Brotli |
| `verdant-variables.css` | The variables alone, for a site that writes its own components |
| `example.html` | The account settings form, ready to copy |
| `preset.mjs` | What differs from the Panda preset, and why |
| `check.mjs` | Name collisions, unresolved tokens and missing theme colors, each of which stops the build |
| `generate.mjs` | Builds the first three files |

## Use it

Copy `verdant.css` next to your own stylesheet and link both:

```html
<link rel="stylesheet" href="verdant.css">
<link rel="stylesheet" href="site.css">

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

## Rebuild it

```bash
npm run pilot:css
```

Run it after changing the preset and commit the three files. CI fails if they
are out of date. If the preset gains a global rule, the build stops until
`preset.mjs` says where the rule goes.

## Tested

Chromium only, with system and chosen themes and with normal and increased
contrast. The tests cover the site around the form, the match with the Panda
version, light-only pages, link buttons and use without JavaScript. No screen
reader, other browser or real site has been tried yet.
