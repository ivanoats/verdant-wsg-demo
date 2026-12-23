# 6. Defer Storybook

Date: 2026-12-23

## Status

Accepted

## Context

[Issue #30](https://github.com/ivanoats/verdant-wsg-demo/issues/30) asked whether Verdant should have Storybook. The first answer, on 2026-09-23, was "not now, revisit when Verdant ships as a component package". `@sustainablewebsites/verdant-design` has since been published to npm, so the question was checked again at version 0.2.0.

The package ships tokens, recipes, layout patterns and a theme script. It does not ship React or web components, so the condition for revisiting has not been met.

## Considered Options

### Option 1: Add Storybook

Storybook 11.1.0 has a plain-HTML setup that would work here. We measured a trial install with `@storybook/html-vite` and one button story on 2026-12-23:

- **Dependencies:** 30 packages installed, 77 MB on disk. The original answer in issue #30 estimated hundreds; that was too high.
- **Page weight:** the static build is 5 MB, including about 1.2 MB of gzipped JavaScript. A visitor would not load every file, but it is far heavier than the gallery.
- **Content:** the stories would mostly wrap `css()` and recipe calls, repeating what `/components` already shows.

### Option 2: Keep the static gallery (Chosen)

`/components` documents seven specimens with states, guidance and copyable code. Playwright covers the two jobs Storybook addons are most often used for:

- **Accessibility checks:** `tests/a11y.spec.mjs` runs axe-core on every page in four color modes.
- **Visual regression:** `tests/visual.spec.mjs` compares a screenshot of each specimen in light, dark and high contrast.

## Decision

We will not add Storybook while Verdant is a preset. We will revisit this if Verdant publishes React components or web components. If we adopt it then, it stays off the public site: run locally or deployed to its own subdomain, with `/components` kept as the lightweight showcase.

## Consequences

- **Positive:** No extra toolchain to update, and one place to document each specimen.
- **Positive:** The public gallery stays consistent with the site's own page-weight message.
- **Negative:** There are no interactive controls for trying recipe options.
- **Negative:** New specimens have to be added to the gallery and the visual tests by hand.
