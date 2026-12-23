// Status wording for the saved WSG evidence record, shared by the home page
// summary and the full /evidence page. Status is always a symbol plus a word,
// never color alone.
import { css } from '../../styled-system/css/index.mjs'
import { evidenceRecord } from '../config.mjs'

const positiveCss = css({ color: 'positive' })
const warningCss = css({ color: 'warning' })
const neutralCss = css({ color: 'ink.muted' })

const statusCopy = {
  verified: { label: '&#10003; Verified', word: 'verified', css: positiveCss },
  open: { label: '&#9888; Open', word: 'open', css: warningCss },
  'not-assessed': { label: '&#9675; Not assessed', word: 'not assessed', css: neutralCss },
  'not-applicable': { label: '&#8212; Not applicable', word: 'not applicable', css: neutralCss },
}
export const statusOf = (entry) => statusCopy[entry.status] || statusCopy['not-assessed']

// Every status the record can hold is counted, in a fixed order, so the
// summary always adds up to the number of entries.
export const statusSummary = Object.keys(statusCopy)
  .map((key) => [key, evidenceRecord.entries.filter((entry) => statusOf(entry) === statusCopy[key]).length])
  .filter(([, count]) => count)
  .map(([key, count]) => `${count} ${statusCopy[key].word}`)
  .join(', ')
