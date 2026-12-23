// The /evidence page: how the page-weight figures are measured, and the saved
// WSG evidence record (public/wsg-evidence.json). scripts/stats.mjs fills in
// the figures after it has measured the finished build.
import { css } from '../../styled-system/css/index.mjs'
import { flex, grid } from '../../styled-system/patterns/index.mjs'
import { card } from '../../styled-system/recipes/index.mjs'
import { WSG_CHECK, evidenceRecord } from '../config.mjs'
import { statusOf, statusSummary } from '../lib/evidence.mjs'
import {
  compTitleCss, h2Css, h3Css, ledeCss, noteCss, pageCss, pageSectionCss, statusTextCss, wrapCss,
} from '../styles.mjs'

const listCss = grid({ columns: { base: 1, md: 2 }, listStyle: 'none', margin: '0', padding: '0' })
const itemCss = card()
const headCss = flex({ justify: 'space-between', align: 'baseline', gap: '3', wrap: 'wrap' })
const summaryCss = css({ margin: '0 0 12px' })
const factsCss = css({ margin: '0', fontSize: 'bodySm', lineHeight: 'bodySm', color: 'ink.muted', '& dt': { fontWeight: '600', color: 'ink' }, '& dd': { margin: '0 0 8px' } })
const linkListCss = css({ margin: '0', paddingLeft: '20px', listStyle: 'disc', '& li + li': { marginTop: '1' } })
const figuresCss = css({
  width: '100%', maxWidth: '760px', borderCollapse: 'collapse',
  '& th, & td': { paddingBlock: '3', paddingInlineEnd: '3', textAlign: 'start', verticalAlign: 'top', borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'border' },
  '& th': { fontWeight: '400' },
  '& td': { fontWeight: '600', whiteSpace: 'nowrap', textAlign: 'end', paddingInlineEnd: '0' },
})

const link = ({ href, label }) => `<a href="${href}">${label}</a>`
const fact = (term, detail) => `<dt>${term}</dt><dd>${detail}</dd>`

export const evidenceBody = `
<div class="${wrapCss} ${pageCss}">
  <h1 class="${compTitleCss}">Evidence</h1>
  <p class="${ledeCss}">What has been measured and checked, when, and what is still open. This is a dated record of selected Web Sustainability Guidelines defaults. It includes one dated check of the live site, but it is not continuous monitoring or a claim of full conformance.</p>

  <section class="${pageSectionCss}" aria-labelledby="weight-title">
    <h2 id="weight-title" class="${h2Css}">Page weight</h2>
    <p class="${noteCss}">Measured on __MEASURED_ON__ against the finished build, compressed with Brotli. One KiB is 1,024 bytes, and figures are rounded up to the next tenth.</p>
    <table class="${figuresCss}" aria-label="Page weight">
      <tbody>
        <tr><th scope="row">Loading the home page: HTML, CSS and scripts</th><td>__INITIAL_RENDER_KIB__ KiB</td></tr>
        <tr><th scope="row">Everything saved for offline use, counted once</th><td>__OFFLINE_SHELL_KIB__ KiB</td></tr>
        <tr><th scope="row">A whole first visit, including the background download for offline use</th><td>__COLD_SESSION_KIB__ KiB</td></tr>
        <tr><th scope="row">A repeat visit to the home page</th><td>__WARM_SESSION_KIB__ KiB</td></tr>
      </tbody>
    </table>
    <p class="${noteCss} ${css({ marginTop: '4' })}">The visit figures count response bodies over local HTTP and leave out headers. The background download fetches some files a second time. They are not live figures: the host compresses files less tightly, so real transfers are a little larger. The hosting entry below has a dated live check. The full report is in <a href="/measurements.json">measurements.json</a>.</p>
  </section>

  <section class="${pageSectionCss}" aria-labelledby="record-title">
    <h2 id="record-title" class="${h2Css}">Guideline checks</h2>
    <p class="${noteCss}">Reviewed on ${evidenceRecord.reviewed_on} against the <a href="${evidenceRecord.wsg_edition.uri}">W3C Web Sustainability Guidelines</a> (${evidenceRecord.wsg_edition.label}): ${statusSummary}. Headings follow the categories in <a href="${WSG_CHECK}">wsg-check</a>, not the structure of the guidelines. The record is also available as <a href="/wsg-evidence.json">JSON</a>.</p>
    <ul class="${listCss}">
      ${evidenceRecord.entries.map((entry) => `
      <li class="${itemCss}">
        <div class="${headCss}">
          <h3 class="${h3Css}">${entry.scanner_category}</h3>
          <p class="${statusTextCss} ${statusOf(entry).css}">${statusOf(entry).label}</p>
        </div>
        <p class="${summaryCss}">${entry.summary}</p>
        <dl class="${factsCss}">
          ${fact('Scope', entry.scope)}
          ${fact('Guideline sections', entry.wsg_refs.length ? entry.wsg_refs.join(', ') : 'None claimed')}
          ${fact('Checked with', entry.tool.version ? `${entry.tool.name} (${entry.tool.version})` : entry.tool.name)}
          ${fact('Source', [{ href: entry.evidence_link, label: `${entry.scanner_category} evidence` }, ...(entry.linked_records ?? [])].map(link).join(', '))}
        </dl>
      </li>`).join('')}
    </ul>
  </section>

  <section class="${pageSectionCss}" aria-labelledby="related-title">
    <h2 id="related-title" class="${h2Css}">Related records</h2>
    <ul class="${linkListCss}">${evidenceRecord.related_records.map((record) => `<li>${link({ ...record, label: record.label.replace(' — ', ': ') })}</li>`).join('')}</ul>
  </section>
</div>`
