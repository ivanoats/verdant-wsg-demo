# Verdant on a Tailwind site

Needs Verdant 0.5.0 or later. Check with `npm view @sustainablewebsites/verdant-design version`, and stop if it is older. The utilities have been tested in Chromium only, and not with a screen reader. Tell the owner.

This replaces steps 3 to 5 of the skill. Do steps 1 and 2 first. It needs Tailwind 4: check with `npm ls tailwindcss`. On Tailwind 3, stop and say so.

## Choose with the owner

| | Link `verdant.css` | Verdant utilities |
| --- | --- | --- |
| Best for | Verdant's controls as they are | Changing the design in the markup, or using Verdant's values in other components |
| Added to a page with one form | About 2.3 KB | About 2.9 KB, of which 0.7 KB is HTML |
| Updates | Update the package | Copy the classes again |

Recommend linking the file unless the owner wants the second. For the first, follow [standalone-css.md](standalone-css.md) and stop here.

## Set up the utilities

1. Find the stylesheet with `@import "tailwindcss"`. If it imports `tailwindcss/utilities.css` without `preflight.css`, the reset is off. Use the linked file instead.
2. Install `@sustainablewebsites/verdant-design`, and import its theme after Tailwind:

   ```css
   @import "tailwindcss";
   @import "@sustainablewebsites/verdant-design/tailwind.css";
   ```

3. If the site has no dark mode, add `data-theme-override="light"` to `<html>`. If it has a switch that sets a `dark` class, set the attribute to `light` or `dark` in the same place.
4. Build, and compare the pages with the before screenshots. Nothing should have changed yet.

## Look for conflicts first

- **Rules outside a layer.** `button { … }` or `* { padding: 0 }` outside `@layer` beats every utility. Move them into `@layer base { … }`. This can change other pages, because utilities there start to win too, so check those pages.
- **`@tailwindcss/forms`.** Add `[box-shadow:none]` to Verdant fields, and `[box-shadow:none] bg-none` to checkboxes. Otherwise a second focus ring and tick appear.
- **A prefix.** With `prefix(tw)`, every class starts with `tw:`, as in `tw:bg-vd-accent`.

## Convert one form

Take the class strings from Verdant's [example page](https://raw.githubusercontent.com/ivanoats/verdant-wsg-demo/main/pilot/tailwind/example.html) and put them on the matching elements. Replace the old utilities on an element instead of adding to them, because two utilities for one property are settled by Tailwind's order and not by yours. If the site has components for buttons and fields, change them there, once. Keep text, ids, names, order and scripts.

- Never build a class name from parts, such as `bg-vd-${tone}`. Tailwind only finds whole names.
- Don't add `dark:` to a `vd-` color. It already changes with the theme.
- Use `[&[readonly]]:` for read-only fields. `read-only:` also matches disabled ones.
- Keep every `contrast-more:`, `forced-colors:` and `focus-visible:` class, even if you see no difference.
- Keep `scheme-vd` on the card, or on a field used outside one.
- Do not leave a copy of the example page in the project. Tailwind reads it and writes its classes.

Radio buttons, partly selected checkboxes, `aria-pressed` and `aria-disabled` have no utilities here. Use the linked file for a form that needs them.

## Check

Build for production and continue with step 6 of the skill. Check every page that shares the stylesheet, not only the converted one. Hover and focus the buttons in light, dark and increased contrast.

To undo it, remove the import, the attribute and the classes you copied.
