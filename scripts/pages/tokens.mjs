// The /tokens page: every color in both themes, the approved pairings with
// their measured contrast, the prefers-contrast values, and the rest of the
// public token surface. All of it is generated from the package's token data.
import { css } from '../../styled-system/css/index.mjs'
import { highContrastTokens, themeTokens, themeTokenCount } from '@sustainablewebsites/verdant-design/theme'
import { highContrastMinimum, paletteSections, publicTokenScope } from '@sustainablewebsites/verdant-design/tokens'
import { COMPONENTS_ROUTE, REPO } from '../config.mjs'
import { formatRatio } from '../lib/contrast.mjs'
import { aaaBothThemes, evaluatedPairings, lowestHighContrastText, textPairings, wcagLevel } from '../lib/pairings.mjs'
import {
  codeCss, compTitleCss, h2Css, h3Css, ledeCss, noteCss, pageCss, tokenCode, wrapCss,
} from '../styles.mjs'
import { backToContents, referenceLayout } from './reference.mjs'

const tableCss = css({
  width: '100%', borderCollapse: 'collapse', textAlign: 'start',
  '& th, & td': { paddingBlock: '3', paddingInlineEnd: '3', textAlign: 'start', verticalAlign: 'top', borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'border' },
  '& tbody tr:last-child > *': { borderBottomWidth: '0' }, // the next section draws its own rule
  '& thead th': { fontSize: 'bodySm', fontWeight: '600', color: 'ink.muted' },
  '& tbody th': { fontWeight: '400' },
  '& code': { overflowWrap: 'anywhere' }, // lets the columns shrink when text is enlarged
})
const groupCss = css({ marginTop: '8' })
const swatchCss = css({ display: 'block', marginBottom: '1', sm: { display: 'inline-block', verticalAlign: 'middle', marginBottom: '0', marginInlineEnd: '2' } })
const pairTitleCss = css({ display: 'block', fontWeight: '600' })
const pairNoteCss = css({ display: 'block', fontSize: 'bodySm', lineHeight: 'bodySm', color: 'ink.muted', maxWidth: '56ch' })
const levelCss = css({ display: 'block', fontSize: 'bodySm', color: 'ink.muted' })
const sizeCss = css({ display: 'block' })
const sampleCss = css({ display: 'block', marginBottom: '1' })
const spacingFillCss = css({ display: 'block', color: 'accent' })
const cornerCss = css({ display: 'block', color: 'border.control', '& rect': { fill: 'surface.200' } })
const listCss = css({ margin: '0', paddingLeft: '20px', listStyle: 'disc', maxWidth: '56ch', '& li + li': { marginTop: '2' } })
// One sample line per published size, set in that size.
const typeSampleCss = {
  displayLg: css({ fontSize: 'displayLg', lineHeight: 'displayLg' }),
  displayMd: css({ fontSize: 'displayMd', lineHeight: 'displayMd' }),
  displaySm: css({ fontSize: 'displaySm', lineHeight: 'displaySm' }),
  body: css({ fontSize: 'body', lineHeight: 'body' }),
  bodySm: css({ fontSize: 'bodySm', lineHeight: 'bodySm' }),
  label: css({ fontSize: 'label', lineHeight: 'label' }),
}
const familySampleCss = { sans: css({ fontFamily: 'sans' }), mono: css({ fontFamily: 'mono' }) }

const hex = (value) => `<code class="${codeCss}">${value}</code>`
// Fills are attributes, not style="": the CSP's style-src 'self' blocks inline styles.
const swatch = (fill, stroke) =>
  `<svg class="${swatchCss}" viewBox="0 0 32 24" width="32" height="24" aria-hidden="true" focusable="false"><rect x="1" y="1" width="30" height="22" rx="4" fill="${fill}" stroke="${stroke}"/></svg>`
const colorCell = (value, mode) => `<td>${swatch(value, themeTokens['border.control'][mode])}${hex(value)}</td>`

const colorTable = (caption, rows) => `
<table class="${tableCss}" aria-label="${caption}">
  <thead><tr><th scope="col">Token</th><th scope="col">Light</th><th scope="col">Dark</th></tr></thead>
  <tbody>
    ${rows.map(([key, value]) => `<tr><th scope="row">${tokenCode(key)}</th>${colorCell(value.light, 'light')}${colorCell(value.dark, 'dark')}</tr>`).join('')}
  </tbody>
</table>`

// The pairing itself, drawn in the theme it was measured in: letters for text,
// an outline for borders and focus rings.
const pairSample = ({ category, foreground, background }, mode) => {
  const [ink, surface] = [themeTokens[foreground][mode], themeTokens[background][mode]]
  return `<svg class="${sampleCss}" viewBox="0 0 48 32" width="48" height="32" aria-hidden="true" focusable="false"><rect x=".5" y=".5" width="47" height="31" rx="4" fill="${surface}" stroke="${themeTokens['border.control'][mode]}"/>${category === 'text'
    ? `<text x="24" y="22" text-anchor="middle" font-size="16" font-weight="600" fill="${ink}">Aa</text>`
    : `<rect x="10" y="9" width="28" height="14" rx="3" fill="none" stroke="${ink}" stroke-width="2"/>`}</svg>`
}
const ratioCell = (pairing, mode, ratio) => `<td>${pairSample(pairing, mode)}${formatRatio(ratio)}<span class="${levelCss}">${wcagLevel(pairing.category, ratio)}</span></td>`
const pairingTable = (caption, category) => `
<table class="${tableCss}" aria-label="${caption}">
  <thead><tr><th scope="col">Pairing</th><th scope="col">Light</th><th scope="col">Dark</th></tr></thead>
  <tbody>
    ${evaluatedPairings.filter((pairing) => pairing.category === category).map((pairing) => `
    <tr>
      <th scope="row"><span class="${pairTitleCss}">${pairing.title}</span>${tokenCode(pairing.foreground)} on ${tokenCode(pairing.background)}<span class="${pairNoteCss}">${pairing.note}</span></th>
      ${ratioCell(pairing, 'light', pairing.lightContrast)}${ratioCell(pairing, 'dark', pairing.darkContrast)}
    </tr>`).join('')}
  </tbody>
</table>`

// Backtick spans in token-scope copy become <code> elements.
const inlineCode = (text) => text.replace(/`([^`]+)`/g, (_, code) => tokenCode(code))
const scaleTable = (caption, heads, rows) => `
<table class="${tableCss}" aria-label="${caption}">
  <thead><tr>${heads.map((head) => `<th scope="col">${head}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(([token, ...cells]) => `<tr><th scope="row">${token}</th>${cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
</table>`
// Spacing and corners are px tokens, so these drawings are actual size.
const spacingSample = (value) => {
  const size = Number.parseFloat(value)
  return `<svg class="${spacingFillCss}" width="${size}" height="16" aria-hidden="true" focusable="false"><rect width="${size}" height="16" fill="currentColor"/></svg>`
}
const cornerSample = (value) => `<svg class="${cornerCss}" width="72" height="40" aria-hidden="true" focusable="false"><rect x="1" y="1" width="70" height="38" rx="${Math.min(Number.parseFloat(value), 19)}" stroke="currentColor" stroke-width="2"/></svg>`
const px = (rem) => `${Number.parseFloat(rem) * 16}px`
const { spacing, radii, typography, layout } = publicTokenScope

const contents = [
  { id: 'colors-title', title: 'Colors' },
  { id: 'pairings-title', title: 'Approved pairings' },
  { id: 'contrast-title', title: 'Increased contrast' },
  { id: 'spacing-title', title: 'Spacing' },
  { id: 'corners-title', title: 'Corners' },
  { id: 'type-title', title: 'Type' },
  { id: 'layout-title', title: 'Layout' },
]

const sectionsHtml = `
  <section aria-labelledby="colors-title">
    <h2 id="colors-title" class="${h2Css}">Colors</h2>
    ${paletteSections.map(({ title, note, keys }, index) => `
    <div${index ? ` class="${groupCss}"` : ''}>
      <h3 class="${h3Css}">${title}</h3>
      <p class="${noteCss}">${note}</p>
      ${colorTable(`${title} colors`, keys.map((key) => [key, themeTokens[key]]))}
    </div>`).join('')}
    ${backToContents}
  </section>

  <section aria-labelledby="pairings-title">
    <h2 id="pairings-title" class="${h2Css}">Approved pairings</h2>
    <h3 class="${h3Css}">Text</h3>
    <p class="${noteCss}">Every pairing meets WCAG AA (4.5:1) in both themes, and ${aaaBothThemes} of ${textPairings.length} also reach AAA (7:1). The build measures them each time and fails if one drops below AA. Combinations that aren&rsquo;t listed haven&rsquo;t been checked.</p>
    ${pairingTable('Text pairings', 'text')}
    <div class="${groupCss}">
      <h3 class="${h3Css}">Borders and focus rings</h3>
      <p class="${noteCss}">These need at least 3:1 against the surface they sit on.</p>
      ${pairingTable('Border and focus ring pairings', 'functional')}
    </div>
    ${backToContents}
  </section>

  <section aria-labelledby="contrast-title">
    <h2 id="contrast-title" class="${h2Css}">Increased contrast</h2>
    <p class="${noteCss}">When the operating system asks for more contrast (<code class="${codeCss}">prefers-contrast: more</code>), these ${Object.keys(highContrastTokens).length} tokens switch to stronger values. Control borders thicken to 2px and the focus ring to 3px. The build then holds text to ${highContrastMinimum.text}:1, where the weakest pairing is ${formatRatio(lowestHighContrastText)}, and borders and focus rings to ${highContrastMinimum.functional}:1.</p>
    ${colorTable('Increased contrast colors', Object.entries(highContrastTokens))}
    ${backToContents}
  </section>

  <section aria-labelledby="spacing-title">
    <h2 id="spacing-title" class="${h2Css}">Spacing</h2>
    <p class="${noteCss}">Everything sits on a 4px rhythm.</p>
    ${scaleTable('Spacing', ['Token', 'Size', 'Actual size'], spacing.map(({ token, value }) => [tokenCode(token), value, spacingSample(value)]))}
    ${backToContents}
  </section>

  <section aria-labelledby="corners-title">
    <h2 id="corners-title" class="${h2Css}">Corners</h2>
    <p class="${noteCss}">Four steps, from small controls to pills.</p>
    ${scaleTable('Corners', ['Token', 'Radius', 'Actual size'], radii.map(({ token, value }) => [tokenCode(token), value, cornerSample(value)]))}
    ${backToContents}
  </section>

  <section aria-labelledby="type-title">
    <h2 id="type-title" class="${h2Css}">Type</h2>
    <p class="${noteCss}">System fonts and six sizes, shown as size / line height. They use rem, so text follows the reader&rsquo;s browser setting. If a brand needs its own typeface, follow the <a href="${REPO}#custom-web-fonts-the-off-ramp">web font guide</a>.</p>
    ${scaleTable('Type sizes', ['Token and size', 'Sample'], typography.sizes.map(({ token, fontSize, lineHeight }) => [
    `${tokenCode(token)}<span class="${sizeCss}">${fontSize} / ${lineHeight}</span><span class="${levelCss}">${px(fontSize)} / ${px(lineHeight)} by default</span>`,
    `<span class="${typeSampleCss[token]}">Green web</span>`,
  ]))}
    <div class="${groupCss}">
      <h3 class="${h3Css}">Font families</h3>
      ${scaleTable('Font families', ['Token', 'Fonts, in order'], typography.families.map(({ token, value }) => [tokenCode(token), `<span class="${familySampleCss[token]}">${value}</span>`]))}
    </div>
    ${backToContents}
  </section>

  <section aria-labelledby="layout-title">
    <h2 id="layout-title" class="${h2Css}">Layout</h2>
    <p class="${noteCss}">Three primitives cover page structure. See them in the <a href="${COMPONENTS_ROUTE}#layout-specimen-title">layout specimen</a>.</p>
    <ul class="${listCss}">${[...layout.primitives, ...layout.inherited, ...layout.pageSpecific].map((item) => `<li>${inlineCode(item)}</li>`).join('')}</ul>
    ${backToContents}
  </section>`

export const tokensBody = `
<div class="${wrapCss} ${pageCss}">
  <h1 class="${compTitleCss}">Tokens</h1>
  <p class="${ledeCss}">${themeTokenCount} colors with a light and a dark value each, plus a short scale for spacing, corners and type. System mode follows the operating system, and the Light and Dark choices reuse the same tokens.</p>
  ${referenceLayout(contents, sectionsHtml)}
</div>`
