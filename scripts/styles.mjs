// Shared style bindings: the page chrome (header, nav, breadcrumb, footer),
// the common type/block scale, and the prose styles the article and status
// pages reuse. Every binding is a literal css()/pattern()/recipe() call so
// `panda cssgen` can still statically extract it (see panda.config.ts).
import { css } from '../styled-system/css/index.mjs'
import { flex, hstack, container } from '../styled-system/patterns/index.mjs'
import { button } from '../styled-system/recipes/index.mjs'

// ---- shell ------------------------------------------------------------------

export const skipLinkCss = css({
  position: 'absolute', left: '3', top: '3', transform: 'translateY(calc(-100% - 16px))',
  background: 'surface.200', color: 'ink', paddingBlock: '2', paddingInline: '4',
  borderRadius: 'sm', border: '1px solid', borderColor: 'border.control', zIndex: '10', textDecoration: 'none',
  _motionSafe: { transition: 'transform 120ms ease' },
  _focus: { transform: 'none' },
})
export const wrapCss = container()
// Side-specific longhands: Panda sorts `borderBottom` after `borderColor`, so
// pairing the two would reset the color to the text color.
export const headerCss = css({ borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'border' })
export const barCss = flex({ paddingBlock: '2', align: 'center', justify: 'space-between', columnGap: '4', rowGap: '0', wrap: 'wrap' })
export const wordmarkCss = hstack({ gap: '2', minHeight: '44px', color: 'ink', textDecoration: 'none', fontSize: 'displaySm', lineHeight: 'displaySm', fontWeight: '700' })
// On small screens the nav drops to its own row, under the wordmark and theme control.
export const navCss = css({ order: { base: '1', md: '0' }, width: { base: '100%', md: 'auto' }, marginInlineStart: { md: 'auto' } })
export const navListCss = hstack({ columnGap: { base: '3', md: '6' }, rowGap: '0', flexWrap: 'wrap', listStyle: 'none', margin: '0', padding: '0' })
export const navLinkCss = css({ display: 'inline-flex', alignItems: 'center', minHeight: '44px', textDecoration: 'none', fontSize: 'bodySm', fontWeight: '600', color: 'ink', _hover: { color: 'accent' } })
export const navLinkActiveCss = css({ display: 'inline-flex', alignItems: 'center', minHeight: '44px', textDecoration: 'underline', textUnderlineOffset: '6px', textDecorationThickness: '2px', fontSize: 'bodySm', fontWeight: '600', color: 'accent' })
// One segmented control. The radios stay in place, invisible, over each
// segment, so clicks, keyboard and screen readers get native behavior.
export const themePrefCss = css({
  display: 'flex', margin: '0', padding: '0', border: '1px solid', borderColor: 'border.control',
  borderRadius: 'md', background: 'surface.200',
})
export const visuallyHiddenCss = css({ srOnly: true })
export const themePrefOptionCss = css({ position: 'relative', display: 'flex' })
export const themePrefRadioCss = css({ position: 'absolute', inset: '0', width: '100%', height: '100%', margin: '0', opacity: '0', cursor: 'pointer' })
export const themePrefTextCss = css({
  display: 'flex', alignItems: 'center', minHeight: '42px', paddingInline: { base: '2', md: '3' }, borderRadius: '7px',
  fontSize: 'label', lineHeight: 'label', fontWeight: '600', color: 'ink.muted',
  'input:hover:not(:checked) + &': { color: 'ink' },
  'input:checked + &': { background: 'accent', color: 'accent.ink' },
  'input:focus-visible + &': { outline: '2px solid', outlineColor: 'focusRing', outlineOffset: '2px' },
  '@media (forced-colors: active)': { 'input:checked + &': { forcedColorAdjust: 'none', background: 'Highlight', color: 'HighlightText' } },
})

export const breadcrumbListCss = hstack({ gap: '1', listStyle: 'none', margin: '0', paddingTop: '3', paddingInline: '0', fontSize: 'label', color: 'ink.muted' })
export const breadcrumbLinkCss = css({ color: 'ink.muted', textDecoration: 'none' })

export const footerCss = css({ borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: 'border' })
export const footerBarCss = flex({ paddingBlock: '6', align: 'center', justify: 'space-between', gap: '4', wrap: 'wrap' })
export const footerBrandCss = hstack({ gap: '2', '& svg': { flex: 'none' } })
export const footerTextCss = css({ color: 'ink.muted', fontSize: 'bodySm', lineHeight: 'bodySm', margin: '0' })
export const footerLinksCss = hstack({ gap: '4', listStyle: 'none', margin: '0', padding: '0', fontSize: 'bodySm', '& a': { display: 'inline-flex', alignItems: 'center', minHeight: '44px' } })

// ---- shared type & blocks ------------------------------------------------------

export const sectionCss = css({ paddingBlock: { base: '12', md: '16' } })
export const bandCss = css({ background: 'surface.200', borderBlock: '1px solid', borderColor: 'border' })
export const eyebrowCss = css({ fontSize: 'label', lineHeight: 'label', fontWeight: '600', letterSpacing: '0.02em', color: 'accent', margin: '0 0 12px' })
// Home page section headings: one step above the published type scale.
export const sectionTitleCss = css({ fontSize: { base: 'displayLg', md: '2.5rem' }, lineHeight: { base: 'displayLg', md: '3rem' }, fontWeight: '700', letterSpacing: '-0.01em', textWrap: 'balance', margin: '0 0 12px', maxWidth: '24ch' })
export const h2Css = css({ fontSize: { base: 'displayMd', md: 'displayLg' }, lineHeight: { base: 'displayMd', md: 'displayLg' }, fontWeight: '700', margin: '0 0 12px', maxWidth: '24ch' })
export const introCss = css({ color: 'ink.muted', margin: '0 0 32px', maxWidth: '56ch' })
export const h3Css = css({ fontSize: 'displaySm', lineHeight: 'displaySm', fontWeight: '600', margin: '0 0 4px' })
export const noteCss = css({ color: 'ink.muted', margin: '0 0 16px', maxWidth: '56ch' })
export const statusTextCss = css({ fontSize: 'bodySm', lineHeight: 'body', fontWeight: '600', margin: '0', whiteSpace: 'nowrap' })
// Reference pages (/tokens, /evidence).
export const pageCss = css({ overflowWrap: 'break-word', paddingBlock: { base: '8', md: '12' } })
export const pageSectionCss = css({ marginTop: '12' })
export const codeCss = css({ fontFamily: 'mono', fontSize: 'label' })
export const btnPrimary = button({ variant: 'primary' })
export const btnSecondary = button({ variant: 'secondary' })
export const btnRowCss = flex({ gap: '3', wrap: 'wrap', marginTop: '6' })


// Page title, lede and prose link — shared by the article and status pages.
export const compTitleCss = css({ fontSize: { base: '2.5rem', md: '3.5rem' }, lineHeight: '1', fontWeight: '700', letterSpacing: '-0.01em', margin: '0 0 16px' })
export const ledeCss = css({ color: 'ink.muted', maxWidth: '56ch', margin: '0' })
export const proseLinkCss = css({
  color: 'accent',
  textDecoration: 'underline',
  textUnderlineOffset: '3px',
  textDecorationThickness: '1.5px',
  _hover: { color: 'accent.strong' },
  _visited: { color: 'accent.strong' },
})

export const tokenCode = (token) => `<code class="${codeCss}">${token}</code>`
