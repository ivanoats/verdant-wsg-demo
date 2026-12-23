// Layout shared by the long reference pages (/components, /tokens): jump links
// that stay beside the content on wide screens and sit above it on narrow ones,
// and sections separated by rules rather than nested boxes.
import { css } from '../../styled-system/css/index.mjs'

const layoutCss = css({
  display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '12', marginTop: '8',
  lg: { gridTemplateColumns: '176px minmax(0, 1fr)' },
})
const tocCss = css({ lg: { position: 'sticky', top: '6', alignSelf: 'start' } })
const tocTitleCss = css({ fontSize: 'bodySm', lineHeight: 'bodySm', fontWeight: '600', margin: '0 0 4px' })
const tocListCss = css({
  display: 'grid', gridTemplateColumns: { base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))', lg: 'minmax(0, 1fr)' },
  columnGap: '4', listStyle: 'none', margin: '0', padding: '0',
  '& a': { display: 'flex', alignItems: 'center', minHeight: { base: '44px', lg: '36px' }, fontSize: 'bodySm', lineHeight: 'bodySm' },
})
const contentCss = css({
  '& > section + section': { marginTop: '12', paddingTop: '12', borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: 'border' },
  '& h2': { scrollMarginTop: '6' },
  '& :not(pre) > code': { fontSize: 'bodySm' },
})
const backCss = css({ margin: '24px 0 0', lg: { display: 'none' }, '& a': { display: 'inline-flex', alignItems: 'center', minHeight: '44px', fontSize: 'bodySm' } })

// Ends each section on narrow screens, where the jump links have scrolled away.
export const backToContents = `<p class="${backCss}"><a href="#contents">Back to contents</a></p>`

// items: [{ id, title }], where id is the section heading's id.
export const referenceLayout = (items, contentHtml) => `
<div class="${layoutCss}">
  <nav class="${tocCss}" id="contents" aria-labelledby="contents-title">
    <p class="${tocTitleCss}" id="contents-title">On this page</p>
    <ul class="${tocListCss}">${items.map(({ id, title }) => `<li><a href="#${id}">${title}</a></li>`).join('')}</ul>
  </nav>
  <div class="${contentCss}">${contentHtml}</div>
</div>`
