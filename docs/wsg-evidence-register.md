# WSG applicability and evidence register

Verified: 2026-12-23

This document records what the repository can verify today for the Verdant demo, what depends on public third-party evidence, and what still needs a maintainer decision. It is an evidence register for issue #12, not a blanket WSG conformance claim.

## Method and status labels

- **Verified** — backed by repository contents or a cited public source available on 2026-12-23.
- **Partial** — some implementation evidence exists, but the operational or organizational evidence is incomplete.
- **Gap** — no verifiable evidence was found in the repository for this topic.
- **Owner decision required** — the repository cannot supply this without maintainer confirmation.

## Sources reviewed on 2026-12-23

### Repository sources

Sources are cited by file and named section rather than line numbers, so they stay accurate as the files change.

- **R1** `README.md` — build instructions, "What's deliberately in here", offline cache strategy, theme contract
- **R2** `package.json` and `packages/verdant-design/package.json` — scripts, dependencies, license fields
- **R3** `package-lock.json` — locked dependency tree
- **R4** `netlify.toml` and `.nvmrc` — build command, publish directory, Node version
- **R5** `public/_headers` — security and cache headers
- **R6** `packages/verdant-design/src/preset.mjs` — dark condition, recipes, theme and `prefers-contrast` overrides, `_motionSafe` gating; `panda.config.ts` registers it
- **R7** `scripts/shell.mjs` — page shell (skip link, landmarks, canonical link, footer); `scripts/pages/` — one module per route, including the gallery's labelled fields and bounded motion preview
- **R8** `scripts/client/sw.mjs` and `scripts/client/sw-register.mjs` — network-first navigations, scoped cache cleanup, offline fallback, update prompt
- **R9** `scripts/stats.mjs` and `public/measurements.schema.json` — finalized byte measurements written to `dist/measurements.json`
- **R10** `scripts/fingerprint.mjs` and `public/offline-cache.json` — hashed asset names and the published offline-cache contract
- **R11** Repository tree review on 2026-12-23 at commit `c71c401`: `LICENSE` files, Git tags and GitHub releases are present; `CONTRIBUTING.md`, `SECURITY.md`, issue and PR templates, and a Dependabot config are not
- **R12** `public/sitemap.xml`, `public/_redirects` and the canonical `<link>` emitted by `scripts/shell.mjs` — the published origin, `https://verdant-design.org`
- **R13** `packages/verdant-design/src/theme-values.mjs` and `packages/verdant-design/src/tokens.mjs` — the token source; `scripts/lib/pairings.mjs` — the build-time contrast checks for every verified pairing
- **R14** `.github/workflows/ci.yml`, `ci/budgets.json`, `scripts/check-budgets.mjs` and `tests/` — what CI builds, limits and tests
- **R15** `VALIDATION.md` — manual, device and assistive-technology checks and their status
- **R16** Merged pull requests, Git tags and releases on GitHub
- **R17** `docs/INSTALL.md` — requirements, browser support, known gaps
- **R18** `docs/RELEASING.md`, `.github/workflows/release-please.yml` and `packages/verdant-design/CHANGELOG.md` — release process and notes; the npm registry entry for the package

### Live checks

- **L1** Responses from `https://verdant-design.org` on 2026-12-23, read in a desktop browser. See [Live response check](#live-response-check).
- **L2** Green Web Foundation Greencheck API on 2026-12-23, for [verdant-design.org](https://api.thegreenwebfoundation.org/api/v3/greencheck/verdant-design.org) and [www.netlify.com](https://api.thegreenwebfoundation.org/api/v3/greencheck/www.netlify.com)
- **L3** Device, simulator and WebKit checks on 2026-12-23. See [Device, simulator and WebKit checks](#device-simulator-and-webkit-checks).

### Public sources

P2 to P8 were last read on 2026-09-22; P1 was read again on 2026-12-23.

- **P1** W3C, [Web Sustainability Guidelines](https://www.w3.org/TR/web-sustainability-guidelines/), Group Note of 14 December 2026
- **P2** Netlify Docs, [Understand domains](https://docs.netlify.com/manage/domains/domains-fundamentals/understand-domains/)
- **P3** Netlify Docs, [File-based configuration](https://docs.netlify.com/build/configure-builds/file-based-configuration/)
- **P4** Netlify Docs, [Custom headers](https://docs.netlify.com/manage/routing/headers/)
- **P5** Green Web Foundation, [How does the Green Web Check work?](https://www.thegreenwebfoundation.org/support/how-does-the-green-web-check-work/)
- **P6** Green Web Foundation, [What we accept as evidence of green power](https://www.thegreenwebfoundation.org/what-we-accept-as-evidence-of-green-power/)
- **P7** Green Web Foundation, [My hosting provider was green, but now it's not. What happened?](https://www.thegreenwebfoundation.org/support/my-hosting-provider-was-green-but-now-its-not-what-happened/)
- **P8** Netlify Support Forums, [Netlify no longer recognised as green hosting by Green Web Foundation / Website Carbon](https://answers.netlify.com/t/netlify-no-longer-recognised-as-green-hosting-by-green-web-foundation-website-carbon/168975)

## Applicability and evidence register

| Area | Topic | Current evidence | Source | Scope | Verified | Status | Unresolved owner decision |
| --- | --- | --- | --- | --- | --- | --- | --- |
| UX | Accessible, low-bandwidth implementation patterns | The repo contains implementation evidence for skip links, landmarks, labelled form fields with associated hints, system fonts, a System/Light/Dark theme preference over one token set, stronger tokens under `prefers-contrast: more`, 21 build-verified contrast pairings, animations and transitions gated on `prefers-reduced-motion`, and a network-first offline shell. Reduced-data behaviour is intentionally not claimed: art is inline, so there is nothing optional to skip. | R1, R6, R7, R8, R13 | Repository implementation | 2026-12-23 | Verified | Keep this register updated if the site architecture changes. |
| UX | User research, usability testing, or accessibility validation evidence | CI runs axe-core on all seven pages in four colour modes and finds no WCAG 2 A or AA violations; Playwright covers keyboard use, 320px reflow, text resizing and offline reloads in Chromium. One-off checks on 2026-12-23 are described under [Device, simulator and WebKit checks](#device-simulator-and-webkit-checks). On a real iPhone, the maintainer checked theme persistence and offline reload only, and gave the home page one informal pass in Safari on a Mac. Android, screen readers, real Windows contrast themes and usability sessions with people have no recorded results. | R14, R15, L3 | Automated checks and product research | 2026-12-23 | Partial | Record results in `VALIDATION.md` as manual testing happens, and keep public claims at implementation scope until then. |
| Development | Static build architecture and shipped-weight evidence | The site is generated from `scripts/build.mjs`, `scripts/shell.mjs` and `scripts/pages/`, styled via PandaCSS static extraction, and measured after fingerprinting by `scripts/stats.mjs`, which writes `dist/measurements.json`. `scripts/check-budgets.mjs` fails CI when a limit in `ci/budgets.json` is exceeded. `.nvmrc` and `netlify.toml` pin Node 24. | R1, R4, R6, R7, R9, R10, R14 | Repository build process | 2026-12-23 | Verified | None beyond normal maintenance. |
| Development | Maintenance ownership | The license names Ivan Storck as copyright holder, the repository sits in the `ivanoats` namespace, and the footer credits Sustainable Websites. There is no written maintainer or backup-owner policy. | R7, R11, R12 | Public repository metadata | 2026-12-23 | Partial | Name the primary maintainer, backup owner, and review cadence if this should serve as an operational record. |
| Development | Dependency update practice | The site declares five direct dev dependencies, all build and test tools, and commits `package-lock.json`. Dependabot has opened update pull requests (#60, #61 and #63, merged 2026-12-23), but there is no checked-in Dependabot config or written patching cadence. | R2, R3, R11, R16 | Repository dependency management | 2026-12-23 | Partial | Decide whether updates are manual, scheduled, or automated, and document the cadence. |
| Development | Browser support statement | `docs/INSTALL.md` states a baseline: Chrome/Edge 99+, Firefox 97+, Safari 15.4+. CI tests current Chromium only. WebKit 26.6 and Safari in the iOS 26.4 Simulator were checked once on 2026-12-23, and Safari on an iPhone with iOS 27.3.1 had two checks. Safari 27.3 on a Mac had one informal pass of the home page. No minimum version has been tested. | R14, R15, R17, L3 | Public maintenance guidance | 2026-12-23 | Partial | Test the stated minimum versions, or say how regressions in Firefox and Safari will be caught. |
| Development | Releases and versioning | `@sustainablewebsites/verdant-design` is published to npm (latest release tag at review: 0.2.2) by release-please, with Git tags, GitHub releases, a package changelog and npm provenance. `docs/RELEASING.md` describes the process, including that breaking changes bump the minor version below 1.0. The demo site itself is private and not released. | R16, R18 | Repository release mechanics | 2026-12-23 | Verified | None beyond normal maintenance. |
| Development | Contribution guidance | The README and `docs/INSTALL.md` explain local setup, checks and where things live, and `docs/RELEASING.md` covers commit titles. There is no contribution guide, issue or PR template, or security-reporting policy. | R1, R11, R17, R18 | Contributor documentation | 2026-12-23 | Partial | Add contribution, review and security-reporting guidance if outside contributions are expected. |
| Development | Deprecation and migration expectations | The changelog calls out breaking changes with before-and-after migration steps, as in 0.2.0, and the install guide says the 0.x API may change between minor versions. No deprecation window is promised. | R17, R18 | Product maintenance | 2026-12-23 | Partial | Decide whether to promise a deprecation window, especially before 1.0. |
| Hosting / infrastructure | Hosting provenance | The live site answers with `Server: Netlify`, and the checked-in `netlify.toml`, `_headers` and `_redirects` files match documented Netlify features. The original `netlify.app` address redirects to the custom domain. | R4, R5, R12, L1, P2, P3, P4 | Hosting platform identification | 2026-12-23 | Verified | None for provider identification; revisit if hosting changes. |
| Hosting / infrastructure | Hosting energy provenance and third-party verification | The Green Web Foundation returned `green: false` with no provider data for `verdant-design.org`, and `green: false` for `www.netlify.com`. Its method maps current public provider evidence to IPs/ASNs, so this is evidence of missing third-party verification, not proof that the site is unsustainably hosted. | L2, P5, P6, P7, P8 | Provider-level sustainability evidence | 2026-12-23 | Gap | If energy provenance matters for public reporting, obtain a provider statement that satisfies GWF-style evidence requirements, or choose a listed host. |
| Hosting / infrastructure | Backups, continuity, and disaster recovery | No repository evidence describes backup ownership, restore testing, incident handling, or continuity expectations for the deployed site. | R11 | Operational resilience | 2026-12-23 | Gap | Record who owns backups, how content/build recovery works, and what service level is expected for a demo site. |
| Business / product | Data practices | The front end ships no third-party scripts or analytics, and the live content security policy allows only same-origin scripts. The theme choice is kept in the visitor's own `localStorage`. CDN/server logs, retention, and any telemetry outside the repo are not documented; the contact link leads to a separate site. | R1, R5, L1 | Product and privacy posture | 2026-12-23 | Partial | Confirm whether any analytics, logs, forms, or personal-data processing exist and document the answer. |
| Business / product | Sustainability targets, budgets, and procurement | Page-weight budgets are defined, explained and enforced in CI. No repository evidence defines wider sustainability goals, procurement criteria, or supplier-review rules, and these cannot be inferred from the theme or a scanner score. | R11, R14, P1 | Organizational governance | 2026-12-23 | Partial | Add owner-approved goals and procurement criteria if Verdant will make organizational sustainability claims. |
| Business / product | End-of-life responsibility and migration path | No public evidence describes who will archive the demo, how long it will stay available, or whether there is a successor URL or migration plan. | R11 | Product lifecycle | 2026-12-23 | Gap | Decide who owns retirement, redirection, archival, and user communication when the demo is replaced. |
| Licensing | ISC declaration vs repository license file | The repository and the package both contain an ISC `LICENSE` naming Ivan Storck, matching the `ISC` metadata in both `package.json` files, GitHub and npm. | R2, R11, R18 | Repository legal metadata | 2026-12-23 | Verified | None. |

## Live response check

Checked on 2026-12-23 from one desktop browser, bypassing its cache, when the site was serving commit `589e61b`. This is a single observation, not monitoring.

| What was checked | Result |
| --- | --- |
| Server and protocol | `Netlify`, HTTP/2 |
| Compression | Brotli on HTML, CSS and JavaScript. `favicon.svg`, `manifest.json`, `robots.txt` and `sitemap.xml` are sent uncompressed (under 1 KiB each) |
| Security headers on `/` | All six header rules in `public/_headers` for `/*` are present, with the same values |
| Caching | `/assets/*` one year and immutable, `favicon.svg` one week, `manifest.json` one day, `sw.js` `no-cache`, pages revalidated on every visit |
| Unknown address | 404 status with the site's own page |
| Old `netlify.app` address | Lands on the same path at `verdant-design.org` |

The four files that load the home page, as compressed response bodies in bytes:

| File | Live site | Build estimate (Brotli quality 11) |
| --- | ---: | ---: |
| Home page HTML | 9,264 | 7,951 |
| Stylesheet | 6,598 | 6,123 |
| Theme script | 1,228 | 1,070 |
| Service worker registration | 449 | 417 |
| **Total** | **17,539 (17.2 KiB)** | **15,561 (15.3 KiB)** |

The uncompressed sizes match the build exactly, so the difference is compression: the live sizes are close to Brotli quality 5 or 6, while the build measures at 11, the maximum. KiB figures are rounded up to the next tenth.

## Device, simulator and WebKit checks

Run once on 2026-12-23. None is part of CI, and only the last two used real devices.

- **Safari in the iOS Simulator** (iPhone 17e, iOS 26.4), on the live site: the home page switch, typing in the URL field, the Dark theme and its persistence to `/components`, and Increase Contrast, plus the tops of `/components`, `/tokens` and `/evidence`. One bug was found: the chosen theme option was hard to read after a tap. [PR #78](https://github.com/ivanoats/verdant-wsg-demo/pull/78) fixed it, and the fix was confirmed in the simulator on its deploy preview.
- **Playwright WebKit 26.6** (Safari's engine, not Safari): seven pages at iPhone 14 size, with no axe-core violations and no sideways scrolling, including with the root font size at 200%.
- **A real iPhone** (iPhone 16 Pro, iOS 27.3.1), reported by the maintainer on 2026-12-23, on the live site: the Dark theme chosen on the home page carried over to `/components`, and both pages reloaded in airplane mode. Nothing else was checked on it.
- **Safari 27.3 on a Mac** (22626.1.17.11.6), reported by the maintainer on 2026-12-23, on the live site: asked to Tab through the home page, the maintainer reported that it looks good. No step-by-step results were recorded.

## Hosting provenance notes

1. **What is currently verifiable**
   - The live site identifies its server as Netlify, and `netlify.toml`, `public/_headers` and `public/_redirects` match documented Netlify deployment features. This identifies the hosting platform, but not its electricity source. (R4, R5, R12, L1, P2, P3, P4)
2. **What is not currently verifiable**
   - The Green Web Foundation has no green result for this domain or for `www.netlify.com`, and the repo has no provider-issued renewable-energy evidence or hosting contract. Green hosting cannot be claimed. (R11, L2, P5, P6)
3. **How to describe missing third-party verification**
   - Per Green Web Foundation guidance, verification depends on current provider evidence mapped to IP/ASN infrastructure. Describe the result as “not independently verified by the cited directory at the review date,” not as “proved unsustainable.” (P5, P6, P7)

## Owner-review checklist: human evidence still needed

- [x] Confirm the intended repository license and copyright holder, then add a matching `LICENSE` file. Done: ISC, Ivan Storck.
- [ ] Name the primary maintainer, backup owner, and expected maintenance/review cadence.
- [x] Publish a browser support baseline. Done: `docs/INSTALL.md`.
- [ ] Test that baseline in Firefox and Safari, and say how regressions will be caught.
- [ ] Decide and document how dependency updates happen (manual, scheduled, or automated) and how security patches are prioritized.
- [ ] Capture real user-research, accessibility, and cross-browser validation evidence when available; do not convert “not yet tested” into a public pass claim.
- [ ] Record whether any production telemetry, analytics, contact forms, or personal-data processing exist outside the front-end bundle.
- [ ] Add contribution and security-reporting guidance if outside contributions are expected.
- [ ] Record backup, continuity, and incident-recovery expectations for the deployed demo.
- [ ] Define any sustainability targets, reporting cadence, procurement rules, or hosting-selection criteria that the maintainer wants to stand behind publicly.
- [ ] Define the end-of-life owner, retention period, and migration/redirection plan for replacing or retiring the demo.

## Maintenance note

When new evidence is added, update the relevant row with a new verification date and source rather than rewriting unknowns as facts. Unknowns should remain unknown until a maintainer or a cited public source resolves them.
