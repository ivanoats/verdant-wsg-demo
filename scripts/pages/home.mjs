// Home page sections, in render order: hero, measured size, live components,
// how it grows, colors, evidence summary, and getting started. The reference
// detail lives on /tokens and /evidence.
import { css } from '../../styled-system/css/index.mjs'
import { flex, grid, stack } from '../../styled-system/patterns/index.mjs'
import { card } from '../../styled-system/recipes/index.mjs'
import { heroArt, stageGlyph, leafRow } from '../art.mjs'
import { themeTokenCount, themeTokens } from '@sustainablewebsites/verdant-design/theme'
import { paletteSections } from '@sustainablewebsites/verdant-design/tokens'
import { COMPONENTS_ROUTE, EVIDENCE_ROUTE, GREEN_WEB_ROUTE, INSTALL_GUIDE, REPO, TOKENS_ROUTE, WSG, evidenceRecord } from '../config.mjs'
import { statusOf, statusSummary } from '../lib/evidence.mjs'
import { escapeHtml } from '../lib/html.mjs'
import { textPairings } from '../lib/pairings.mjs'
import {
  cardBodyCss, cardHeadingCss, fieldCss, hintCss, inputCss, labelCss, statusCss,
  statusPositiveCss, statusWarningCss, switchOffCss, switchRowCss,
} from './components.mjs'
import {
  bandCss, btnPrimary, btnRowCss, btnSecondary, h3Css, introCss, sectionCss,
  sectionTitleCss, statusTextCss, wrapCss,
} from '../styles.mjs'

const INSTALL_COMMAND = 'npm install -D @sustainablewebsites/verdant-design'

// ---- hero -------------------------------------------------------------------------

const heroCss = css({
  display: 'grid', gap: { base: '6', md: '8' }, alignItems: 'center',
  gridTemplateColumns: { base: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1fr)' },
  paddingBlock: { base: '8', md: '12' },
})
const heroTitleCss = css({ fontSize: { base: '2.5rem', lg: '3.5rem' }, lineHeight: '1.05', fontWeight: '700', letterSpacing: '-0.02em', textWrap: 'balance', margin: '0' })
const heroLedeCss = css({ color: 'ink.muted', margin: '16px 0 0', maxWidth: '52ch' })
const heroArtCss = css({ '& svg': { display: 'block', width: '100%', height: 'auto', maxWidth: '560px', marginInline: 'auto' } })
// One click or tap selects the whole command, with no script.
const commandCss = css({
  display: 'block', marginTop: '6', paddingBlock: '3', paddingInline: '4', overflowWrap: 'anywhere', userSelect: 'all',
  fontFamily: 'mono', fontSize: 'label', lineHeight: 'bodySm', color: 'ink',
  background: 'surface.200', border: '1px solid', borderColor: 'border', borderRadius: 'md',
})

export const heroHtml = `
<section class="${wrapCss}" aria-labelledby="hero-title">
  <div class="${heroCss}">
    <div>
      <h1 id="hero-title" class="${heroTitleCss}">A design system that keeps websites light.</h1>
      <p class="${heroLedeCss}">Verdant gives you accessible components, system fonts, and light and dark themes, with defaults drawn from the <a href="${WSG}">W3C Web Sustainability Guidelines</a>.</p>
      <code class="${commandCss}">${INSTALL_COMMAND}</code>
      <div class="${btnRowCss}">
        <a class="${btnPrimary}" href="${COMPONENTS_ROUTE}">Browse components</a>
        <a class="${btnSecondary}" href="${GREEN_WEB_ROUTE}">What is the green web?</a>
      </div>
    </div>
    <div class="${heroArtCss}">${heroArt()}</div>
  </div>
</section>`

// ---- measured size (filled in by scripts/stats.mjs after fingerprinting) ------------

const statsGridCss = grid({ columns: { base: 1, sm: 3 }, gap: { base: '4', md: '8' }, margin: '0', paddingTop: '8', paddingBottom: '4' })
const statCss = css({ display: 'flex', flexDirection: 'column-reverse', justifyContent: 'flex-end', margin: '0' })
const statValueCss = css({ fontSize: { base: 'displayLg', md: '2.5rem' }, lineHeight: { base: 'displayLg', md: '3rem' }, fontWeight: '700', color: 'accent', margin: '0' })
const statLabelCss = css({ color: 'ink.muted', margin: '0' })
const statsNoteCss = css({ fontSize: 'bodySm', lineHeight: 'bodySm', color: 'ink.muted', margin: '0', paddingBottom: '8' })

const dateCss = css({ whiteSpace: 'nowrap' })

export const statsHtml = `
<section class="${bandCss}" aria-label="Page weight">
  <div class="${wrapCss}">
    <dl class="${statsGridCss}">
      <div class="${statCss}"><dt class="${statLabelCss}">to load this page</dt><dd class="${statValueCss}">__INITIAL_RENDER_KIB__&nbsp;KiB</dd></div>
      <div class="${statCss}"><dt class="${statLabelCss}">to come back to it</dt><dd class="${statValueCss}">__WARM_SESSION_KIB__&nbsp;KiB</dd></div>
      <div class="${statCss}"><dt class="${statLabelCss}">web fonts to download</dt><dd class="${statValueCss}">0</dd></div>
    </dl>
    <p class="${statsNoteCss}">Compressed sizes, measured locally on <span class="${dateCss}">__MEASURED_ON__</span>. <a href="${EVIDENCE_ROUTE}#weight-title">See how they&rsquo;re measured</a>.</p>
  </div>
</section>`

// ---- live components ------------------------------------------------------------------

const demoGridCss = css({ display: 'grid', gap: '4', gridTemplateColumns: { base: 'minmax(0, 1fr)', md: 'minmax(0, 1.2fr) minmax(0, 1fr)' } })
const demoFormCss = `${card()} ${stack({ gap: '4', align: 'flex-start', padding: { base: '4', md: '6' } })}`
const demoResultsCss = grid({ columns: 1 })
const demoNoteCss = css({ margin: '16px 0 0', color: 'ink.muted' })
const result = (title, body, statusClass, icon, status) => `
      <div class="${card()}">
        <h3 class="${cardHeadingCss}">${title}</h3>
        <p class="${cardBodyCss}">${body}</p>
        <div class="${statusCss} ${statusClass}"><span aria-hidden="true">${icon}</span><span>${status}</span></div>
      </div>`

export const showcaseHtml = `
<section class="${wrapCss} ${sectionCss}" aria-labelledby="showcase-title">
  <h2 id="showcase-title" class="${sectionTitleCss}">Real components, in the theme you choose.</h2>
  <p class="${introCss}">These are Verdant&rsquo;s own field, switch, buttons and cards. Change the theme at the top of the page and they follow.</p>
  <div class="${demoGridCss}">
    <div class="${demoFormCss}" role="group" aria-label="Sample report settings">
      <div class="${fieldCss}">
        <label class="${labelCss}" for="demo-url">Website URL</label>
        <input class="${inputCss}" id="demo-url" type="url" inputmode="url" autocomplete="off" placeholder="https://example.com" aria-describedby="demo-url-hint">
        <p class="${hintCss}" id="demo-url-hint">Include https:// at the start.</p>
      </div>
      <div class="${switchRowCss}">
        <button type="button" class="${switchOffCss}" role="switch" aria-checked="false" aria-labelledby="demo-switch-label" id="theme-switch">
          <span class="knob"></span>
        </button>
        <label class="${labelCss}" for="theme-switch" id="demo-switch-label">Email me a weekly report</label>
      </div>
      <div class="${flex({ gap: '3', wrap: 'wrap' })}">
        <button type="button" class="${btnPrimary}">Save settings</button>
        <button type="button" class="${btnSecondary}">Cancel</button>
      </div>
    </div>
    <div class="${demoResultsCss}">
      ${result('Home page', '18 checks passed and none failed.', statusPositiveCss, '&#10003;', 'Passing')}
      ${result('Checkout', 'A script delays the payment step.', statusWarningCss, '&#9888;', 'Needs attention')}
    </div>
  </div>
  <p class="${demoNoteCss}">Sample content: nothing here is saved or sent. <a href="${COMPONENTS_ROUTE}">See every component, with states and code</a>.</p>
</section>`

// ---- how it grows ---------------------------------------------------------------------

// No column gap, so each stage's top rule joins the next into one line of
// ground that the four plants grow from.
const stagesCss = grid({ columns: { base: 1, sm: 2, lg: 4 }, gap: '0', rowGap: '8', listStyle: 'none', margin: '0', padding: '0' })
const stageGlyphCss = css({ display: 'block', height: '48px' })
const stageTextCss = css({ borderTopWidth: '2px', borderTopStyle: 'solid', borderTopColor: 'foliage', paddingTop: '4', paddingInlineEnd: '6' })
const stageStepCss = css({ fontSize: 'bodySm', lineHeight: 'bodySm', color: 'ink.muted', margin: '0' })
const stageBodyCss = css({ margin: '0', color: 'ink.muted' })

const stages = [
  ['seed', 'Seed', 'Tokens', `${themeTokenCount} colors, a 4px spacing grid, four radii and system type. Small enough to stay consistent without one-off values.`],
  ['sprout', 'Sprout', 'Components', 'Buttons, cards, fields, switches and loading states. Each one demonstrates a guideline live instead of describing it.'],
  ['sapling', 'Sapling', 'Pages', 'A product or docs page gets landmarks, a skip link, one focus ring, one stylesheet and two small scripts from day one.'],
  ['canopy', 'Canopy', 'Sites', 'Security headers, cache rules, an offline shell and a real 404. The hosting checks are handled before launch.'],
]
export const stagesHtml = `
<section class="${bandCss}" aria-labelledby="grows-title">
  <div class="${wrapCss} ${sectionCss}">
    <h2 id="grows-title" class="${sectionTitleCss}">From a small token set to a whole site.</h2>
    <p class="${introCss}">Each layer only adds the parts the previous one cannot, which keeps the finished site small.</p>
    <ol class="${stagesCss}">
      ${stages.map(([key, stage, layer, body]) => `
      <li>
        <span class="${stageGlyphCss}">${stageGlyph[key]}</span>
        <div class="${stageTextCss}">
          <p class="${stageStepCss}">${stage}</p>
          <h3 class="${h3Css}">${layer}</h3>
          <p class="${stageBodyCss}">${body}</p>
        </div>
      </li>`).join('')}
    </ol>
  </div>
</section>`

// ---- colors ---------------------------------------------------------------------------

const stripCss = css({ display: 'block', width: '100%', height: { base: '96px', md: '128px' }, border: '1px solid', borderColor: 'border.control', borderRadius: 'md', marginBottom: '6' })
const colorKeys = paletteSections.flatMap(({ keys }) => keys)
const bar = (fill, x, y) => `<rect x="${x}" y="${y}" width="1.02" height="1" fill="${fill}"/>`
const paletteStrip = `<svg class="${stripCss}" viewBox="0 0 ${colorKeys.length} 2" preserveAspectRatio="none" role="img" aria-label="All ${themeTokenCount} color tokens: light theme values on top, dark theme values below">${
  colorKeys.map((key, x) => bar(themeTokens[key].light, x, 0) + bar(themeTokens[key].dark, x, 1)).join('')}</svg>`

// The id keeps older links to /#palette working.
export const paletteHtml = `
<section id="palette" class="${wrapCss} ${sectionCss}" aria-labelledby="palette-title">
  <h2 id="palette-title" class="${sectionTitleCss}">${themeTokenCount} colors, checked for contrast.</h2>
  <p class="${introCss}">Every color has a light value (top) and a dark value (below). All ${textPairings.length} approved text pairings meet WCAG AA in both themes, and the build fails if one stops passing.</p>
  ${paletteStrip}
  <a class="${btnSecondary}" href="${TOKENS_ROUTE}">See every token and pairing</a>
</section>`

// ---- evidence summary -----------------------------------------------------------------

const evidenceGridCss = css({ display: 'grid', gap: { base: '6', md: '12' }, gridTemplateColumns: { base: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1fr)' }, alignItems: 'start' })
const evidenceListCss = css({ listStyle: 'none', margin: '0', padding: '0' })
const evidenceItemCss = css({ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '4', paddingBlock: '3', borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'border' })

export const evidenceHtml = `
<section class="${bandCss}" aria-labelledby="evidence-title">
  <div class="${wrapCss} ${sectionCss} ${evidenceGridCss}">
    <div>
      <h2 id="evidence-title" class="${sectionTitleCss}">What&rsquo;s checked, and what&rsquo;s still open.</h2>
      <p class="${introCss}">Reviewed on ${evidenceRecord.reviewed_on}: ${statusSummary}. This covers selected guidelines and isn&rsquo;t a claim of full conformance.</p>
      <a class="${btnSecondary}" href="${EVIDENCE_ROUTE}">Read the evidence</a>
    </div>
    <ul class="${evidenceListCss}">
      ${evidenceRecord.entries.map((entry) => `
      <li class="${evidenceItemCss}"><span>${entry.scanner_category}</span><span class="${statusTextCss} ${statusOf(entry).css}">${statusOf(entry).label}</span></li>`).join('')}
    </ul>
  </div>
</section>`

// ---- getting started ------------------------------------------------------------------

const startCss = css({ background: 'accent', color: 'accent.ink', position: 'relative', overflow: 'hidden' })
const startInnerCss = css({
  position: 'relative', display: 'grid', gap: { base: '6', md: '12' }, alignItems: 'start',
  gridTemplateColumns: { base: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1.2fr)' },
  paddingTop: { base: '12', md: '16' }, paddingBottom: '120px',
})
const startBodyCss = css({ margin: '0', maxWidth: '52ch' })
const preCss = css({
  fontFamily: 'mono', fontSize: 'label', lineHeight: 'bodySm', margin: '0', padding: '4',
  whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', // wraps instead of hiding code past the edge
  background: 'surface.100', color: 'ink', borderRadius: 'md',
})
const startBtnCss = css({
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: '44px', fontSize: 'bodySm', lineHeight: 'bodySm', fontWeight: '600', letterSpacing: '0.02em',
  paddingBlock: '2', paddingInline: '4', borderRadius: 'md', textDecoration: 'none',
  background: 'accent.ink', color: 'accent', border: '1px solid', borderColor: 'accent.ink',
  _hover: { color: 'accent.strong' },
  _active: { transform: 'translateY(1px)' },
  _focusVisible: { outline: '2px solid', outlineColor: 'accent.ink', outlineOffset: '3px' },
})
const startLinkCss = css({
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: '44px', fontSize: 'bodySm', lineHeight: 'bodySm', fontWeight: '600', letterSpacing: '0.02em',
  paddingBlock: '2', paddingInline: '4', borderRadius: 'md', textDecoration: 'none',
  color: 'accent.ink', border: '1px solid', borderColor: 'accent.ink',
  _hover: { color: 'accent.ink', textDecoration: 'underline' },
  _active: { transform: 'translateY(1px)' },
  _focusVisible: { outline: '2px solid', outlineColor: 'accent.ink', outlineOffset: '3px' },
})
const startArtCss = css({ position: 'absolute', right: '0', bottom: '0', width: '600px', maxWidth: '100%', pointerEvents: 'none', '& svg': { display: 'block', width: '100%', height: 'auto' } })
// Keep in step with docs/INSTALL.md.
const configSnippet = `${INSTALL_COMMAND} @pandacss/dev @pandacss/preset-base @pandacss/preset-panda

// panda.config.ts
import { defineConfig } from '@pandacss/dev'
import { verdantPreset } from '@sustainablewebsites/verdant-design'

export default defineConfig({
  preflight: true,
  presets: ['@pandacss/preset-base', '@pandacss/preset-panda', verdantPreset],
  include: ['./src/**/*.{js,jsx,ts,tsx}'],
  outdir: 'styled-system',
})`

export const startHtml = `
<section class="${startCss}" aria-labelledby="start-title">
  <div class="${startArtCss}">${leafRow()}</div>
  <div class="${wrapCss} ${startInnerCss}">
    <div>
      <h2 id="start-title" class="${sectionTitleCss}">Use it in your next project.</h2>
      <p class="${startBodyCss}">Verdant is a preset for PandaCSS. Install it, add it to your config, and write your own markup. Panda ships only the styles you use, and no styling code runs in the browser.</p>
      <div class="${btnRowCss}">
        <a class="${startBtnCss}" href="${INSTALL_GUIDE}">Read the install guide</a>
        <a class="${startLinkCss}" href="${REPO}">Get the source</a>
      </div>
    </div>
    <pre class="${preCss}"><code>${escapeHtml(configSnippet)}</code></pre>
  </div>
</section>`
