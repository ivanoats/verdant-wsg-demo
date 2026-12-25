# Verdant portability implementation plan

Proposed on 2026-12-25 for [ADR 0007](adr/0007-portable-verdant.md).
The [installation guide](INSTALL.md) describes the currently supported package.

## Pilot question

Can a maintainer adopt Verdant on one page without changing build tools,
losing accessible control states or exceeding the site's resource budget?
Use the same small account settings form throughout. Keep the demo on Panda.

Each numbered step below is a candidate pull request. Steps 1–4 make up the
pilot. Stop before publishing packages or promising support for another stack.

## Phase 1 — Establish a baseline and ship a local CSS fixture

### 1. Capture the Panda reference

- Build a fixture with a card, labeled email field, checkbox and label,
  primary save button and secondary cancel button. Include help text, an
  associated error message and disabled and read-only examples.
- Record the expected roles, names, keyboard order, focus treatment, target
  sizes and color pairs. Include a sibling control outside the fixture to
  detect unintended changes to host styles.
- Save screenshots and measurements for the Panda version and matching
  unstyled HTML. Record tool versions, commands and the baseline commit.
  Agree on compressed CSS and total transfer limits before adding adapters.

**Exit when** another contributor can reproduce the baseline and the existing
`npm run verify:ci` checks still pass.

### 2. Separate shared values from Panda transformations

- Start in `packages/verdant-design/src/tokens.mjs` and `theme.mjs`. Keep
  values and verified pairings in framework-independent modules. Move any
  Panda-specific nesting and naming into adapter code as needed.
- Preserve the root preset, `/tokens`, `/theme` and `/theme-toggle.js` exports,
  type declarations, generated Panda variable names and stored preferences.
  Keep files needed by the preset inside its published tarball.
- Extend `tests/theme-contract.test.mjs` and `tests/package-types.test.mjs`.
  Pack the workspace and install the tarball in isolated Panda 1 and Panda 2
  consumers to catch dependencies hidden by workspace hoisting.

**Exit when** both consumers build unchanged, the shared modules load without
Panda installed and the reference fixture has no unexplained differences.

### 3. Generate standalone CSS

- Emit deterministic, namespaced custom properties and opt-in component
  classes. Keep the variables separately importable. Avoid a global reset.
  Fail generation on name collisions, unresolved values or missing modes.
- Follow the system color scheme without JavaScript. Honor an explicit
  `data-theme-override` in either direction, including increased contrast.
  Keep the preference control optional.
- Provide a copyable HTML example that links the generated file. Test it
  from a static server with JavaScript disabled and no consumer build step.

**Exit when** the CSS fixture passes the shared checks below, the sibling
control is unchanged and two clean builds produce identical CSS.

## Phase 2 — Test Tailwind on an existing page

### 4. Map tokens and compare the three implementations

- Pin a Tailwind 4 fixture. Use [theme variables](https://tailwindcss.com/docs/theme)
  and `@theme inline` to map namespaced utilities to the shared variables.
  Document the import order. Leave the host palette and reset intact.
- Render the same form with literal utility classes. Exercise production
  source detection and check that unused example utilities are absent.
  Verify that a clean install needs no Panda dependency.
- Measure a Tailwind-only control page and the same page with Verdant.
  Record conflicts with host styles and the changes required to resolve them.
- Add separate plain CSS and Tailwind paths to the conversion skill with
  before-and-after checks. Test each on a disposable project. Label preview
  instructions as experimental until distribution is approved.

**Exit when** the comparison includes all three implementations, exact setup
instructions, unsupported states and results from the following checks.

## Shared checks and evidence

| Check | Passing evidence |
| --- | --- |
| Themes | Compare computed styles in light and dark, each with normal and increased contrast. Test system changes and explicit overrides. |
| Contrast | Exercise every declared pair in rendered CSS. Require 4.5:1 for text and 3:1 for functional boundaries, rising to 7:1 and 4.5:1 in increased contrast. |
| Interaction | Run axe and Playwright. Check keyboard order, activation, visible focus, error association, forced colors and 44 px minimum targets for the pilot controls. |
| Manual review | Record browser and assistive technology used to check labels, errors and checkbox state. Mark untested combinations explicitly. |
| Cost | Report raw and compressed CSS, JS, cold page transfer and request counts with identical content, assets, compression and cache settings. No added styling runtime. |
| Regression | Run the new fixtures in CI alongside existing budget, theme, accessibility and visual checks. Review visual differences before updating snapshots. |

Use the same production server settings for every comparison. Include HTML
bytes so utility class names count. Report both whole-page totals and changes
from the corresponding host baseline. Keep optional theme scripts consistent.
Distinguish local measurements from production observations. These checks
cannot establish site-wide accessibility, WSG conformance or carbon savings.

## Pilot review and release decision

Proposed adoption test — invite one independent maintainer per new path to
apply the example to an existing page from the instructions alone. Record
time to first working form, required overrides, blockers and whether they
would keep it. Review each path separately.

- **Proceed** if shared checks pass within agreed budgets and the maintainer
  can complete the task without author intervention and wants to retain it.
- **Revise** if setup or styling conflicts block adoption. Repeat the failing
  trial before scheduling a release.
- **Pause** an output if the host needs a second compiler or a rewrite, or
  no maintainer wants to continue. Keep the Panda release independent.

For each successful path, decide between downloadable files and separate
CSS-only npm workspaces. The existing preset requires a Panda peer. Verify
that installing an approved new output does not pull it in. If adding packages,
update workspace metadata, CSS side-effect handling, Release Please, publishing
permissions and the [release guide](RELEASING.md) in a separate reviewed PR.
Test packed artifacts before release. Document how to remove imports and
restore the previous host styles. Keep pilot fixtures out of the public build.

## Phase 3 — Conditional shadcn/ui experiment

After a successful Tailwind trial, map [shadcn/ui theme variables](https://ui.shadcn.com/docs/theming)
in a disposable project. Test Card, Button, Input, Checkbox and Label.
Check the host's dark-mode selector, focus rings, error colors and keyboard
behavior. Document which states require component changes beyond theming.
Repeat the comparison and adoption test before deciding on a public registry.

## Phase 4 — Decide what to maintain

Review actual integrations, repeated requests and support effort after the
first release. Prioritize a new adapter only when a maintainer offers a real
test project and someone can own compatibility tests. Defer MUI, Bootstrap,
Mantine, Chakra and a standalone React library until then. Record follow-up
decisions in the [ADR log](adr/index.md).
