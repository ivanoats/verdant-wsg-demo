// The Panda reference: one class string for each slot in markup.mjs. Margins
// are set here rather than left to Panda's reset, so a version built without
// the reset has the same values to match.
import { css } from './styled-system/css/index.mjs'
import { flex, stack } from './styled-system/patterns/index.mjs'
import { button, card, fieldCheck, fieldChoice, fieldInput } from './styled-system/recipes/index.mjs'

export const pandaClasses = {
  card: `${card()} ${stack({ gap: '4', maxWidth: '480px', margin: '0' })}`,
  heading: css({ fontSize: 'displaySm', lineHeight: 'displaySm', fontWeight: '600', margin: '0' }),
  field: stack({ gap: '1' }),
  label: css({ fontSize: 'label', lineHeight: 'label', fontWeight: '600' }),
  input: fieldInput(),
  help: css({ fontSize: 'bodySm', lineHeight: 'bodySm', color: 'ink.muted', margin: '0' }),
  error: css({ fontSize: 'bodySm', lineHeight: 'bodySm', color: 'critical', margin: '0' }),
  choice: fieldChoice(),
  check: fieldCheck(),
  actions: flex({ gap: '3', wrap: 'wrap' }),
  primary: button({ variant: 'primary' }),
  secondary: button({ variant: 'secondary' }),
}
