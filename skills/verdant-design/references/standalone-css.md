# Verdant as one CSS file

Needs Verdant 0.5.0 or later. Check with `npm view @sustainablewebsites/verdant-design version`, and stop if it is older. The file has been tested in Chromium only, and not with a screen reader. Tell the owner.

This replaces steps 3 to 5 of the skill for a site that only needs Verdant's card, buttons and form controls, and has no build step or does not want another one. Do steps 1 and 2 first. For the whole site in Verdant, use [plain-html.md](plain-html.md).

## What changes, and what doesn't

Tell the owner before you start:

- Only elements that get a `vd-` class change, plus links with no class inside a `vd-card`. The rest of the page stays as it is, unlike in a full conversion.
- The converted parts turn dark when the reader's system is dark. On a site with no dark mode, pin them as below.
- Buttons and fields are at least 44px high, and field text is 16px.

## Set up

1. Get `verdant.css` and put it next to the site's own stylesheet. If the site uses npm, install `@sustainablewebsites/verdant-design` and copy `css/verdant.css` from it, or import `@sustainablewebsites/verdant-design/verdant.css` if a bundler handles its CSS. Otherwise download it with `curl -fO https://cdn.jsdelivr.net/npm/@sustainablewebsites/verdant-design@0.5/css/verdant.css`. Serve it from the site, not from the CDN.
2. Link it before that stylesheet, with the kind of address the page already uses:

   ```html
   <link rel="stylesheet" href="verdant.css">
   <link rel="stylesheet" href="site.css">
   ```

3. If the site has no dark mode, add `data-theme-override="light"` to every converted page's `<html>`. If it is always dark, use `dark`.

## Convert one form

Add these classes to the elements the page has. Keep its text, ids, names, order and scripts. Keep old classes that a script uses, and remove the ones that only style.

| Element | Class |
| --- | --- |
| The form or box | `vd-card`, and `vd-form` to stack its parts, up to 480px wide |
| Its heading | `vd-formTitle` |
| A label, its field and its help text | wrap in `vd-field` |
| Label, input or select or textarea, help text | `vd-fieldLabel`, `vd-fieldInput`, `vd-fieldHelp` |
| Error message | `vd-fieldError` |
| Checkbox or radio | `vd-fieldCheck`, inside a `<label class="vd-fieldChoice">` with the text in a `<span>` |
| Main button or link | `vd-btn vd-btn--variant_primary` |
| Other button or link | `vd-btn vd-btn--variant_secondary` |
| The row of buttons | `vd-actions` |

An error needs `aria-invalid="true"` on the field, and the message's id in the field's `aria-describedby`. If the site marks errors with a class only, report it, because screen readers are not told.

## Find what still overrides it

Verdant's rules are one class strong, and button colors two. A site rule with an id, an attribute or two classes wins, such as `input[type=email]`, `.form p` or `#signup button`. Search for them:

```bash
grep -nE '(input|select|textarea|button|label|form)[^{,]*[[#.:]|[#.][a-zA-Z_-]+ [^{]*(input|select|textarea|button|label|p|a)\b' site.css
```

Limit each one that reaches the converted form to the pages or forms that still need it. Do not add `!important`.

If the site uses Tailwind, `verdant.css` also beats Tailwind's utilities, because it is outside their layers. Put margins and widths on a wrapper, or write `mt-4!`.

## Check

Continue with step 6 of the skill, and also:

- Compare the rest of the page with the before screenshots. Nothing outside the form should have moved, except by the form's change in height.
- Hover and focus every button and link in the form, in light, dark and increased contrast.
- Open the page with a dark system. If the site is light only, the form should be light.

To undo it, remove the link, the attribute and the `vd-` classes.
