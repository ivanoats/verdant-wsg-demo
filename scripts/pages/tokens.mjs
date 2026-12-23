// The /tokens page: every color in both themes, the approved pairings with
// their measured contrast, the prefers-contrast values, and the rest of the
// public token surface. All of it is generated from the package's token data.
import { css } from '../../styled-system/css/index.mjs'
import { grid } from '../../styled-system/patterns/index.mjs'
import { card } from '../../styled-system/recipes/index.mjs'
import { highContrastTokens, themeTokens, themeTokenCount } from '@sustainablewebsites/verdant-design/theme'
import { highContrastMinimum, paletteSections, publicTokenScope } from '@sustainablewebsites/verdant-design/tokens'
import { COMPONENTS_ROUTE, REPO } from '../config.mjs'
import { formatRatio } from '../lib/contrast.mjs'
import { aaaBothThemes, evaluatedPairings, lowestHighContrastText, textPairings, wcagLevel } from '../lib/pairings.mjs'
import {
  codeCss, compTitleCss, h2Css, h3Css, ledeCss, noteCss, pageCss, pageSectionCss, tokenCode, wrapCss,
} from '../styles.mjs'

const tableCss = css({
  width: '100%', maxWidth: '760px', borderCollapse: 'collapse', fontSize: 'bodySm', lineHeight: 'bodySm', textAlign: 'start',
  '& th, & td': { paddingBlock: '3', paddingInlineEnd: '3', textAlign: 'start', verticalAlign: 'top', borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'border' },
  '& thead th': { fontWeight: '600', color: 'ink.muted' },
  '& tbody th': { fontWeight: '400' },
  '& code': { overflowWrap: 'anywhere' }, // lets the columns shrink when text is enlarged
})
const groupCss = css({ marginTop: '8' })
const swatchCss = css({ display: 'block', marginBottom: '1', sm: { display: 'inline-block', verticalAlign: 'middle', marginBottom: '0', marginInlineEnd: '2' } })
const pairTitleCss = css({ display: 'block', fontWeight: '600' })
const pairNoteCss = css({ display: 'block', color: 'ink.muted' })
const levelCss = css({ display: 'block', color: 'ink.muted' })
const scopeGridCss = grid({ columns: { base: 1, md: 2 } })
const scopeCardCss = card()
const listCss = css({ margin: '0', paddingLeft: '20px', listStyle: 'disc', fontSize: 'bodySm', lineHeight: 'bodySm', '& li + li': { marginTop: '1' } })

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

const ratioCell = (category, ratio) => `<td>${formatRatio(ratio)}<span class="${levelCss}">${wcagLevel(category, ratio)}</span></td>`
const pairingTable = (caption, category) => `
<table class="${tableCss}" aria-label="${caption}">
  <thead><tr><th scope="col">Pairing</th><th scope="col">Light</th><th scope="col">Dark</th></tr></thead>
  <tbody>
    ${evaluatedPairings.filter((pairing) => pairing.category === category).map((pairing) => `
    <tr>
      <th scope="row"><span class="${pairTitleCss}">${pairing.title}</span>${tokenCode(pairing.foreground)} on ${tokenCode(pairing.background)}<span class="${pairNoteCss}">${pairing.note}</span></th>
      ${ratioCell(category, pairing.lightContrast)}${ratioCell(category, pairing.darkContrast)}
    </tr>`).join('')}
  </tbody>
</table>`

// Backtick spans in token-scope copy become <code> elements.
const inlineCode = (text) => text.replace(/`([^`]+)`/g, (_, code) => tokenCode(code))
const scopeCard = (title, body, items) => `
<section class="${scopeCardCss}" aria-label="${title}">
  <h3 class="${h3Css}">${title}</h3>
  <p class="${noteCss}">${body}</p>
  <ul class="${listCss}">${items.map((item) => `<li>${item}</li>`).join('')}</ul>
</section>`
const valueRow = ({ token, value }) => `${tokenCode(token)}: ${value}`
const px = (rem) => `${Number.parseFloat(rem) * 16}px`
const { spacing, radii, typography, layout } = publicTokenScope

export const tokensBody = `
<div class="${wrapCss} ${pageCss}">
  <h1 class="${compTitleCss}">Tokens</h1>
  <p class="${ledeCss}">${themeTokenCount} colors with a light and a dark value each, plus a short scale for spacing, corners and type. System mode follows the operating system, and the Light and Dark choices reuse the same tokens.</p>

  <section class="${pageSectionCss}" aria-labelledby="colors-title">
    <h2 id="colors-title" class="${h2Css}">Colors</h2>
    ${paletteSections.map(({ title, note, keys }, index) => `
    <div${index ? ` class="${groupCss}"` : ''}>
      <h3 class="${h3Css}">${title}</h3>
      <p class="${noteCss}">${note}</p>
      ${colorTable(`${title} colors`, keys.map((key) => [key, themeTokens[key]]))}
    </div>`).join('')}
  </section>

  <section class="${pageSectionCss}" aria-labelledby="pairings-title">
    <h2 id="pairings-title" class="${h2Css}">Approved pairings</h2>
    <h3 class="${h3Css}">Text</h3>
    <p class="${noteCss}">Every pairing meets WCAG AA (4.5:1) in both themes, and ${aaaBothThemes} of ${textPairings.length} also reach AAA (7:1). The build measures them each time and fails if one drops below AA. Combinations that aren&rsquo;t listed haven&rsquo;t been checked.</p>
    ${pairingTable('Text pairings', 'text')}
    <div class="${groupCss}">
      <h3 class="${h3Css}">Borders and focus rings</h3>
      <p class="${noteCss}">These need at least 3:1 against the surface they sit on.</p>
      ${pairingTable('Border and focus ring pairings', 'functional')}
    </div>
  </section>

  <section class="${pageSectionCss}" aria-labelledby="contrast-title">
    <h2 id="contrast-title" class="${h2Css}">Increased contrast</h2>
    <p class="${noteCss}">When the operating system asks for more contrast (<code class="${codeCss}">prefers-contrast: more</code>), these ${Object.keys(highContrastTokens).length} tokens switch to stronger values. Control borders thicken to 2px and the focus ring to 3px. The build then holds text to ${highContrastMinimum.text}:1, where the weakest pairing is ${formatRatio(lowestHighContrastText)}, and borders and focus rings to ${highContrastMinimum.functional}:1.</p>
    ${colorTable('Increased contrast colors', Object.entries(highContrastTokens))}
  </section>

  <section class="${pageSectionCss}" aria-labelledby="scales-title">
    <h2 id="scales-title" class="${h2Css}">Spacing, corners, type and layout</h2>
    <div class="${scopeGridCss}">
      ${scopeCard('Spacing', 'Everything sits on a 4px rhythm.', spacing.map(valueRow))}
      ${scopeCard('Corners', 'Four steps, from small controls to pills.', radii.map(valueRow))}
      ${scopeCard('Type', `System fonts and six sizes, shown as size / line height. They use rem, so text follows the reader&rsquo;s browser setting. If a brand needs its own typeface, follow the <a href="${REPO}#custom-web-fonts-the-off-ramp">web font guide</a>.`, [
    ...typography.families.map(valueRow),
    ...typography.sizes.map(({ token, fontSize, lineHeight }) => `${tokenCode(token)}: ${fontSize} / ${lineHeight} (${px(fontSize)} / ${px(lineHeight)} by default)`),
  ])}
      ${scopeCard('Layout', `Three primitives cover page structure. See them in the <a href="${COMPONENTS_ROUTE}#layout-specimen-title">layout specimen</a>.`, [
    ...layout.primitives, ...layout.inherited, ...layout.pageSpecific,
  ].map(inlineCode))}
    </div>
  </section>
</div>`
