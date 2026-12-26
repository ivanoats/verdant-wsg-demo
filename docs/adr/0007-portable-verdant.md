# 7. Make Verdant portable across styling tools

Date: 2026-12-25

## Status

Accepted. See the [implementation plan](../portable-verdant-plan.md).

## Context

An existing Tailwind site should be able to try Verdant on one form without
adding a second CSS compiler. A static HTML site should be able to use the same
form by linking a stylesheet.

Today the [conversion skill](../../skills/verdant-design/SKILL.md) can guide a
plain CSS conversion. The published package exports tokens and theme data, but
declares PandaCSS as a required peer. Its recipes require Panda's build step.
That makes our choice of demo tooling a decision for every package consumer.

Two surveys inform the order of work.

- In [State of CSS 2026](https://2026.stateofcss.com/en-US/other-tools/),
  1,854 respondents selected Tailwind, 1,042 selected no framework and 982
  selected Bootstrap. Respondents could choose multiple answers.
- In [State of React 2025](https://2025.stateofreact.com/en-US/libraries/component-libraries/),
  2,142 respondents had used Tailwind for styling and 103 had used Panda.
  Material UI led component library usage, with shadcn/ui close behind.

These surveys describe their respondents. They tell us where to test adoption.
Demand for Verdant in those projects remains an open question.

## Decision

Keep the demo and existing preset on PandaCSS under
[ADR 0003](0003-use-pandacss-for-styling.md). Pilot standalone CSS and a
Tailwind theme from the same design values. Test shadcn/ui as a follow-up
distribution channel if the pilot succeeds.

The shared source owns semantic colors, theme modes, type, spacing, radii and
verified color pairs. Start with the existing token and theme modules. Isolate
Panda-specific transformations behind the preset. Keep the shared source
independent of any styling engine. The package already exports it publicly as
`/tokens` and `/theme`, so those exports stay stable. Keep only the new CSS and
Tailwind outputs private to the repository during trials.

```mermaid
flowchart TD
    Core["Shared tokens, modes and verified pairs"] --> Panda["Panda preset"]
    Core --> CSS["Generated CSS custom properties"]
    Panda --> Plain["Standalone CSS file and native HTML"]
    CSS --> Tailwind["Tailwind theme aliases"]
    Tailwind -.-> Shadcn["Conditional shadcn/ui trial"]
    Panda --> Tests["Rendered fixtures and resource checks"]
    Plain --> Tests
    Tailwind --> Tests
    Shadcn --> Tests
```

Generate values once. Build the standalone CSS file from the Panda preset, so
the two share one definition of each component state. Site owners link the
finished file and never run Panda. Write separate component styles only if the
built file cannot pass the pilot's checks, and record why. Tailwind expresses
the states in its own utilities. Test every rendered result against the same
requirements. For example, a button must preserve its focus indicator and
target size even when its colors match. Consumers should pay for only their
chosen integration.

### Standalone CSS ships without cascade layers

Settled on 2026-12-25, in step 2 of the plan. The standalone file keeps Panda's
rule order and drops the `@layer` blocks around it. The Panda preset keeps its
layers.

Any rule outside a layer beats every normal rule inside one. We loaded the
pilot form, built with a prefix, on a page with two rules many sites have:
`button { background: transparent; border: 0; }` and `* { padding: 0; }`.

| | In layers | Without layers |
| --- | --- | --- |
| Save button fill | Lost | Kept |
| Cancel button border | Lost | Kept |
| Padding on both buttons | Lost | Kept |
| CSS, Brotli | 3,546 bytes | 3,483 bytes |

Without layers a Verdant class outranks a host's element and `*` selectors by
ordinary specificity. The form passed the same color, contrast, focus, target
size and forced-colors checks as the Panda reference. That includes explicit
Light and Dark choices, so the theme overrides needed no rework.

Two limits follow:

- A host selector stronger than one class still wins, such as
  `button[type=submit]` or `.form button`. Layers would lose to those too.
- Rules that layers used to rank now compete on specificity. On a link styled
  as a primary button, the preset's `a:hover` beat the button's text color and
  made the label unreadable. A site's own `a:hover` did the same.

Step 3 settled the second limit on 2026-12-26. Verdant's link rules now reach
only links with no class inside a card. Button colors repeat their class, so
they outrank `a:hover`, `button:hover` and `.nav a`. That also lifts the first
limit for button colors, though not for padding or for fields.

### Distribution

Settled on 2026-12-26. The CSS file, the variables and the Tailwind theme ship in
`@sustainablewebsites/verdant-design` as `/verdant.css`, `/variables.css` and
`/tailwind.css`. The outside adoption test in the plan
is still wanted but does not block the release.

Panda becomes an optional peer dependency. As a required one, npm installed it for
every site that only wanted the CSS. Panda users already install it by name in
the install guide. A test installs the packed package in an empty project and
checks that nothing else comes with it.

We chose this over a separate CSS-only package. That would need its own npm
publishing setup and a second version number to keep in step, for files built from
the same source. If the CSS later needs its own release pace, it can still move.

## Alternatives considered

| Option | Trade-off |
| --- | --- |
| Stay Panda-only | Lowest upkeep. Leaves plain HTML and Tailwind users to translate recipes themselves. |
| Migrate the demo to Tailwind | Gives Tailwind a complete showcase but creates migration work and still leaves no-build sites out. |
| Write standalone component CSS by hand | Full control over names and layers. Each fix to a component state must then be repeated in the preset, the CSS and Tailwind. |
| Ship only design tokens | Simple to distribute. Leaves control states, focus and target sizes to each adopter. |
| Build a React library or multiple vendor themes now | Adds behavior, release and compatibility commitments before we know which teams will use them. |

## Consequences

- Existing consumers keep their imports, recipes, types and theme preferences.
  [ADR 0006](0006-defer-storybook.md) still applies.
- Each supported output adds browser tests, documentation and dependency
  maintenance. Limit initial coverage to a card, buttons and a small form.
- Host resets and overrides can change contrast and spacing. Report results
  for tested combinations and identify unsupported states explicitly.
- A trial build of the button, card and form recipes, without the reset, was
  3.3 KB gzipped. It also showed work the preset needs first. Panda's `prefix`
  option breaks theme overrides and increased contrast, and a card on a
  light-only page turns dark with the system while keeping the page's dark
  text. The implementation plan covers both.
- Standalone CSS can include unused rules. Measure total page cost and the
  incremental cost of adopting Verdant in an existing project.

Acceptance authorized the architecture and pilot scope. Public distribution was
decided afterwards, [above](#distribution). Further integrations remain separate
decisions.
