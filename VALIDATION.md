# Validation record: cross-browser, accessibility, and usability

Last updated: 2026-12-27
Issue: [#13](https://github.com/ivanoats/verdant-wsg-demo/issues/13)

This record tracks what has been validated, what is blocked in this environment, and what still requires human participants or specific devices/assistive technologies.

## Status legend

- **Completed**: run and recorded in this repository workstream.
- **Blocked**: could not be run in this environment (missing device/AT/OS capability).
- **Human-required**: requires real participants; not simulated.
- **Not run**: planned but not yet executed.
- **Partial**: some of the row is checked; the notes say what was run, whether on a real device, simulator or browser engine, and what is still open.

## Standalone CSS and Tailwind 4 pilot

On 2026-12-27 we checked the account settings form from `4bcb9d6`
(Verdant 0.6.0, Tailwind 4.3.5) on macOS 27.3. The three paths were
`/standalone.html`, `/tailwind.html` (utilities) and `/tailwind-linked.html`
(standalone CSS on a Tailwind host). The demo site has a separate matrix below.

### Playwright Firefox and Chromium

**Completed** with Node 24 and Playwright 1.63.0. Each browser passed all
165 form tests, including the Panda references. The Firefox build was
Playwright Firefox 155.0 (Nightly revision 1543). CI continues to use Chromium.

- The tests cover keyboard order and activation, accessible names and
  descriptions, focus rings, control sizes, 320 px reflow, host isolation,
  computed styles, contrast and axe. They exercise both system themes and
  explicit overrides with normal and increased contrast.
- After a pointer click, pressing Shift alone left Firefox in pointer mode.
  The tests now move focus away and back with Tab and Shift+Tab and assert
  a solid outline. The style comparison accounts for Firefox's macOS font
  smoothing hint and separate background position axes on image-free buttons.
  No changes to the shipped CSS were needed.

To repeat from a clean checkout with Node 24, stop any old pilot server first
so Playwright builds fresh fixtures. Run each browser separately.

```sh
npm ci
npm run build
npx playwright install firefox chromium
npm run test:forms -- --browser=firefox
npm run test:forms -- --browser=chromium
```

The command stops after the first failure. It leaves the recorded Chromium
baseline (including native host control styles) to the regular CI suite.

**Launch diagnosis.** Earlier sandboxed runs aborted with `SIGABRT` in
macOS application registration (`_RegisterApplication`, `TransformProcessType`).
Playwright already supplied a temporary profile. A single headless launch from
a normal macOS session outside the restricted sandbox loaded the form, then
the suite ran successfully. If the same stack recurs, use a terminal allowed
to launch applications. No personal profile creation or reset was needed.

### Native Safari and release Firefox on macOS

**Completed** a separate fixture check in Safari 27.3 (22626.1.17.11.6)
and headless Firefox 162.0.2 from Mozilla's signed macOS disk image, using a
disposable Firefox profile. These were one-off checks outside the Playwright
suite. Firefox logged a framebuffer mapping warning. Its results cover DOM
behavior and computed styles, with no screenshot comparison.

To repeat, run `npm run pilot:serve` and open the three paths at
`http://127.0.0.1:4174`. The local check loaded each page in a 320 CSS px
frame and compared the date input against `/unstyled.html` or, for either
Tailwind variant, `/tailwind-site.html`.

- All seven targets, counting the checkbox label, measured at least 44 by
  44 px. There was no horizontal overflow. The host date input retained its
  color scheme and foreground and background colors.
- Check the system theme, then set `data-theme-override` on the document
  element to `light` and `dark` in turn. Repeat with the increased-contrast
  rules active. The local test activated those media rules through the CSS
  object model without changing the OS preference.
- Text, surfaces, boundaries and the checked fill matched the expected
  [form tokens](pilot/account-settings/expected.mjs). Clicking the label
  checked the box. Axe found no violations in the form for the WCAG 2 A/AA
  tags through 2.2 across the 18 combinations per browser.

**Safari keyboard check.** In the dark system theme on all three pages,
Option-Tab moved focus through Username, Email, Backup email, the updates
checkbox, Save and Cancel, then reached the host date input. Organization
was skipped. All six stops had solid 2 px outlines. Space checked the box
and activated both buttons. A temporary event logger recorded focus styles
and actions and prevented submission.

Native OS contrast switching, VoiceOver and outside-maintainer trials remain
open. The Firefox keyboard results above come from the Playwright build.

## Reproducible manual validation matrix

| Area | Environment / version | Steps to reproduce | Expected outcome | Status | Notes / evidence |
| --- | --- | --- | --- | --- | --- |
| Browser baseline: Chromium desktop | Chromium (Playwright/runtime browser in this environment) | Open `/` and `/components`; verify layout, interactions, and theme behavior | Core pages render and remain usable | Not run | Needs manual browser pass in this issue follow-up |
| Browser baseline: Firefox desktop | Firefox (latest stable) | Same steps as Chromium baseline | Behavior/functionality equivalent to supported baseline | Not run | The Firefox checks above cover the pilot forms only |
| Browser baseline: Safari desktop | Safari (latest macOS stable) | Same steps as Chromium baseline | Behavior/functionality equivalent to supported baseline | Partial | 2026-12-23: Playwright WebKit 26.6, which is Safari's engine and not Safari itself. Seven pages had no axe violations, and the home page theme control and a `/components` switch worked. The same day, in Safari 27.3 (22626.1.17.11.6) on a Mac, the maintainer was asked to Tab through the home page and reported that it looks good. No step-by-step results were recorded, and `/components` in Safari is still open |
| Mobile narrow reflow (320px) | iOS Safari + Android Chrome (latest stable) | At 320px CSS px width, navigate homepage and components; no horizontal scroll for core content | Reflow remains readable/operable | Partial | The browser suite checks 320px reflow in Chromium. Real iOS and Android devices are still open |
| 390px narrow layout | iOS Safari/Android Chrome at 390px | Repeat primary journeys at 390px | Reflow remains readable/operable | Partial | 2026-12-23: iOS Simulator, iPhone 17e, iOS 26.4 Safari. Home page controls used; tops of `/components`, `/tokens` and `/evidence` viewed. WebKit at 390px: no sideways scrolling on seven pages. Found a theme picker contrast bug, fixed in PR 78. Real devices are still open |
| Theme parity: System/Light/Dark | Any supported browser with OS theme toggle | With the header preference on System, switch the OS between Light and Dark while the page is open; then choose Light and Dark explicitly, reload, and confirm the choice persists | System follows the OS; an explicit choice overrides it and survives reload, without content loss | Partial | 2026-12-23: on an iPhone 16 Pro with iOS 27.3.1, the maintainer reported that choosing Dark on the home page carried over to `/components`. The browser suite also checks, in Chromium, that a choice persists and that System follows the OS. Switching the OS theme by hand is still open |
| Reduced motion | Any supported browser with `prefers-reduced-motion: reduce` | Enable reduced motion, reload homepage/components | Non-essential animations are suppressed/bounded | Not run | Coordinate behavior details with issue #3 |
| Forced colors / high contrast | Windows + Edge with forced colors enabled | Enable forced colors, verify controls, text, focus indicator | Content remains readable with visible focus and state cues | Blocked | Windows forced-colors environment unavailable |
| Text-only zoom / text scaling | Desktop browser text zoom 200%; mobile text scaling | Increase text-only zoom, then test forms/nav/components | No clipped critical text; controls remain operable | Partial | 2026-12-23: WebKit at 390px with the root font size at 200%: no sideways scrolling or clipped text found on seven pages. Browser text zoom and phone text settings are still open |
| Full page zoom 200% | Any desktop browser | Zoom to 200%, traverse key pages and form examples | Core tasks remain possible without loss of info/function | Not run | Pending manual run in supported desktop browsers |
| Keyboard and focus order | Any supported browser | Tab/Shift+Tab through skip link, nav, form fields, controls; activate with Enter/Space | Logical focus order, visible focus ring, keyboard operability | Not run | Requires manual interaction pass |
| Offline navigation | Browser with service worker enabled | Visit pages online, go offline, reload known routes | Offline shell/navigation works for canonical routes | Partial | 2026-12-23: on an iPhone 16 Pro with iOS 27.3.1, the maintainer reported that `/` and `/components` reloaded in airplane mode. Other routes and browsers are still open |

## Screen-reader verification log

Record actual browser + assistive technology pairings and outcomes **only when tested**.

| Check | Browser + version | Assistive tech + version | Route/context | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| Names / roles / states announced for major controls and landmarks | Not tested | Not tested | `/`, `/components` | Not run | Requires NVDA/JAWS/VoiceOver/TalkBack test pass |
| Error/help associations announced for field examples | Not tested | Not tested | Component field/state example | Not run | Coordinate with issue #2 if association defects are found |
| Status/loading announcements are meaningful and bounded | Not tested | Not tested | Any loading/animation demo state | Not run | Coordinate with issue #3 behavior fixes |

## Representative adopter tasks

Use these tasks for manual validation and usability sessions:

1. Understand core Verdant claims on the homepage without prior project context.
2. Choose approved tokens (including Light/Dark values) for a new UI element.
3. Find how to use a component from the gallery and identify expected states.
4. Operate a field/state example end-to-end (read hint text, enter data, interpret state).
5. Navigate key pages while offline after an initial online visit.

## Human usability research protocol (small-sample)

### Scope and constraints

- Goal: identify high-friction points for first-time adopters of the demo site.
- Method: moderated think-aloud sessions with real participants.
- Sample target: 3-5 participants matching likely adopters (design/dev practitioners).
- This repository issue does **not** simulate participants or fabricate findings.

### Consent and data minimization

- Obtain explicit consent before recording notes.
- Do not collect unnecessary personal/sensitive data.
- Store only task outcomes, observed friction points, and anonymized quotes.
- Avoid raw screen/audio retention unless explicitly needed and consented.

### Session script (template)

1. Introduction and consent confirmation.
2. Ask participant to complete the five representative tasks.
3. Prompt think-aloud narration during navigation.
4. Capture completion status, blockers, confusion points, and severity.
5. Debrief: what was easiest/hardest, what they expected to find.

## Findings template (fill only after real sessions)

| Session ID | Participant profile (non-identifying) | Tasks completed | Key friction points | Severity | Candidate follow-up issue |
| --- | --- | --- | --- | --- | --- |
| TBD | TBD | TBD | TBD | TBD | TBD |

## Checks run for this issue

| Check | Command / method | Result | Status | Notes |
| --- | --- | --- | --- | --- |
| Build pipeline smoke check | `npm run build` | Pass | Completed | 2026-09-22: build generated `dist/index.html`, `dist/components.html`, `dist/404.html`, extracted PandaCSS, and fingerprinted assets successfully |
| Manual cross-browser/accessibility matrix rows | Manual | Pending | Blocked / Human-required / Not run | Requires environments and participants listed above |

## Failures and residual risks (current)

- No complete cross-browser + AT execution log is available yet in this branch.
- Forced colors on Windows, Android, and listening with a real screen reader remain outstanding. On a real iPhone (16 Pro, iOS 27.3.1), only theme persistence and offline reload have been checked, and Safari on a Mac has had one informal pass of the home page. Simulator and engine checks do not stand in for them.
- Human usability findings are not yet collected; real-participant sessions are required.
- This record does **not** claim full WCAG/WSG conformance from automation alone.
