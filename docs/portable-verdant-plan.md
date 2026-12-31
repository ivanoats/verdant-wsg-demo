# Verdant portability implementation plan

Accepted on 2026-12-25 with [ADR 0007](adr/0007-portable-verdant.md).
The [installation guide](INSTALL.md) describes the currently supported package.

## Pilot question

Can a maintainer adopt Verdant on one page without changing build tools,
losing accessible control states or exceeding the site's resource budget?
Use the same small account settings form throughout. Keep the demo on Panda.

Each numbered step below is a candidate pull request. Steps 1–4 make up the
pilot. They were built without publishing anything. The [release decision](#pilot-review-and-release-decision)
came after them.

## Phase 1 — Establish a baseline and ship a local CSS fixture

### 1. Capture the Panda reference

The form, its tests and the measurements are in
[`pilot/account-settings`](../pilot/account-settings/README.md).

- Build a fixture with a card, labeled email field, checkbox and label,
  primary save button and secondary cancel button. Include help text, an
  associated error message and disabled and read-only examples.
- Record the expected roles, names, keyboard order, focus treatment, target
  sizes and color pairs. Place a native `<input type="date">` outside the
  fixture as a sibling control. Record its computed `color-scheme`, text and
  background colors before loading Verdant under both light and dark system
  preferences. Compare against the matching baseline after loading Verdant.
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
- Make the preset work with Panda's `prefix` option. Its global CSS hard-codes
  variable names such as `--colors-surface-100` and class names such as
  `.fieldInput`. With a prefix set, explicit light and dark choices stop
  working and the increased-contrast borders miss their controls. Derive
  those names from the prefix, and keep today's names when none is set.
- Settle how the standalone CSS meets the host's own styles, and record the
  choice in the ADR before step 3. Start with cascade layers, because the
  preset's theme overrides depend on layer order. The catch is that a host's
  unlayered `button { background: transparent; border: 0; }` and
  `* { padding: 0; }` override normal layered declarations for the same
  properties. Try both rules against the fixture. If layers fail, test unlayered
  classes and rework the theme overrides to match.
- Extend `tests/theme-contract.test.mjs` and `tests/package-types.test.mjs`.
  Pack the workspace and install the tarball in isolated Panda 1 and Panda 2
  consumers to catch dependencies hidden by workspace hoisting.

**Exit when** both consumers build unchanged, the reference fixture has no
unexplained differences, theme overrides and increased contrast work with a
prefix set, and the layer choice is recorded. `tokens.mjs` and `theme.mjs`
already load without Panda installed. Add a test that keeps it that way.

**Result.** The values are in `theme-values.mjs` and `tokens.mjs`, and Panda's
nesting and naming in `panda.mjs`. Panda 1 gives a preset no way to
read the prefix, so a config that sets one calls `createVerdantPreset({ prefix })`.
`npm run test:consumers` installs the packed package on Panda 1 and 2.

### 3. Generate standalone CSS

- Build the file from the preset with `panda cssgen`, a prefix and only the
  recipes the form uses. The [conversion skill](../skills/verdant-design/references/plain-html.md)
  shows the unprefixed setup. Commit or serve the result, so the host needs
  no build step. Write component CSS separately only if this file cannot pass
  the shared checks.
- Ship it without cascade layers, as [ADR 0007](adr/0007-portable-verdant.md)
  records. `pilot/account-settings/unlayer.mjs` removes them. Scope the link
  rules so they stay weaker than the button recipe, or a primary link button
  loses its label on hover. Test that case.
- Emit deterministic, namespaced custom properties and opt-in component
  classes. Limit the preset's global `body`, link and focus rules to Verdant
  components, so the host is not restyled and buttons keep their focus ring.
  In the standalone build, apply every `color-scheme` declaration to Verdant
  components only, including explicit theme choices. Leave the host's
  `html` element and unrelated native controls unchanged.
  Keep the variables separately importable. Avoid a global reset.
  Fail generation on name collisions, unresolved values or missing modes.
- Follow the system color scheme without JavaScript. Honor an explicit
  `data-theme-override` in either direction, including increased contrast.
  Keep the preference control optional.
- Support hosts with no dark mode. Document how a light-only site pins
  Verdant to light without JavaScript, including `color-scheme` for native
  controls. Give each component that sets a background its own text color,
  so it never pairs a dark surface with the host's dark text.
- Provide a copyable HTML example that links the generated file. Test it
  from a static server with JavaScript disabled and no consumer build step.

**Exit when** the CSS fixture passes the shared checks below, the sibling
control is unchanged, the form stays readable on a light-only page with the
system set to dark, and two clean builds produce identical CSS.

**Result.** The files and instructions are in
[`pilot/standalone`](../pilot/standalone/README.md). The CSS is 2,227 bytes with
Brotli and adds 2,327 bytes to the page, against 3,684 for the Panda version.
Everything comes from the preset, with no component CSS written by hand. The
sibling control and the page around the form are unchanged. Link buttons keep
their label on hover, whether the hover rule is Verdant's or the site's. The
manual review with assistive technology is still open.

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
- Draft separate plain CSS and Tailwind paths for the conversion skill with
  before-and-after checks. Test each on a disposable project. Keep the drafts
  on a branch until distribution is approved, because the skill installs from
  this public repository and would point people to files they cannot get.

**Exit when** the comparison includes all three implementations, exact setup
instructions, unsupported states and results from the following checks.

**Result.** The files, instructions and comparison are in
[`pilot/tailwind`](../pilot/tailwind/README.md). The form in utilities passes
the shared checks and matches the Panda version's computed styles. Bytes with
Brotli, each against the same page before Verdant:

| | Panda | Standalone CSS | Tailwind utilities | Standalone CSS on the Tailwind site |
| --- | --- | --- | --- | --- |
| CSS added | 3,532 | 2,227 | 2,195 | 2,227 |
| HTML added | 152 | 100 | 673 | 90 |
| Whole page | 3,684 | 2,327 | 2,868 | 2,317 |

On a Tailwind site, linking the standalone CSS costs less, covers more states
and survives the site's unlayered rules, which break the utilities until they
move into `@layer base`. The utilities suit sites that want to change the design
in their markup. Offer both in the adoption test. The conversion skill drafts
are kept out of this repository's main branch until a release is approved. The
manual review with assistive technology is still open.

## Shared checks and evidence

| Check | Passing evidence |
| --- | --- |
| Themes | Compare computed styles in light and dark, each with normal and increased contrast. Test system changes and explicit overrides. Repeat on a light-only host page with the system set to dark. |
| Contrast | Exercise every declared pair in rendered CSS. Require 4.5:1 for text and 3:1 for functional boundaries, rising to 7:1 and 4.5:1 in increased contrast. |
| Host styles | Apply both unlayered rules from step 2. Verify the primary button retains its fill, the secondary button its border and both their padding. Record any required fix and repeat the checks with it applied. |
| Host isolation | Verify the sibling date input matches its host baseline for each system preference, including when Verdant is pinned to the opposite scheme. |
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

**Decided on 2026-12-26: the adoption test no longer holds up a release.** Outside
maintainers may take a while to find, so Ivan chose to go ahead without them. The
CSS file and the Tailwind theme go into the existing npm package as 0.x features.
[ADR 0007](adr/0007-portable-verdant.md#distribution) has the packaging
decision. The [validation register](../VALIDATION.md#standalone-css-and-tailwind-4-pilot)
records the subsequent desktop Safari and Firefox checks.
The adoption test and screen reader review remain open. What follows is the test as first
proposed. Use it when a maintainer turns up.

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

After the Tailwind theme is released and someone has used it, map [shadcn/ui theme variables](https://ui.shadcn.com/docs/theming)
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
