// What every version of the form has to match, whatever builds its CSS.
// tests/account-settings.spec.mjs checks the Panda reference against this.

/** In page order. `tab` is false for controls the Tab key skips. */
export const controls = [
  { id: 'username', role: 'textbox', name: 'Username', description: 'Usernames can’t be changed.', readOnly: true, tab: true },
  { id: 'email', role: 'textbox', name: 'Email', description: 'We send receipts and sign-in links here.', tab: true },
  {
    id: 'backup-email', role: 'textbox', name: 'Backup email', invalid: true, tab: true,
    description: 'Used if you lose access to your main address. Error: enter a full address, such as name@example.com.',
  },
  { id: 'organization', role: 'textbox', name: 'Organization', description: 'Only an administrator can change this.', disabled: true, tab: false },
  { id: 'updates', role: 'checkbox', name: 'Email me about new features', description: '', tab: true },
  { id: 'save', role: 'button', name: 'Save changes', description: '', tab: true },
  { id: 'cancel', role: 'button', name: 'Cancel', description: '', tab: true },
]

/** Brotli bytes a styled version may cost. `added` is measured against the same page without Verdant. */
export const byteLimits = { css: 4096, added: 4608 }

/** What a pointer can hit. The checkbox's target is its whole label. */
export const minimumTarget = 44
export const targets = ['username', 'email', 'backup-email', 'organization', 'updates-choice', 'save', 'cancel']

/** Ring drawn on :focus-visible. Width grows to 3px in increased contrast. */
export const focusRing = { width: 2, increasedContrastWidth: 3, style: 'solid', color: 'focusRing' }
export const focusOffsets = { username: 1, email: 1, 'backup-email': 1, updates: 2, save: 2, cancel: 2 }

/**
 * Every color pair the form shows. `property` on `element` must equal the
 * `color` token, drawn over the `on` token. A border or focus ring is compared
 * with what surrounds the element, text with the element's own background.
 * Disabled controls are exempt from contrast minimums, so they are not listed.
 */
export const colorPairs = [
  { use: 'Heading', element: '#account-settings-title', property: 'color', color: 'ink', on: 'surface.200', category: 'text' },
  { use: 'Label', element: 'label[for=email]', property: 'color', color: 'ink', on: 'surface.200', category: 'text' },
  { use: 'Checkbox label', element: '#updates-choice', property: 'color', color: 'ink', on: 'surface.200', category: 'text' },
  { use: 'Help text', element: '#email-help', property: 'color', color: 'ink.muted', on: 'surface.200', category: 'text' },
  { use: 'Error text', element: '#backup-email-error', property: 'color', color: 'critical', on: 'surface.200', category: 'text' },
  { use: 'Field text', element: '#email', property: 'color', color: 'ink', on: 'surface.200', category: 'text' },
  { use: 'Read-only field text', element: '#username', property: 'color', color: 'ink.muted', on: 'surface.100', category: 'text' },
  { use: 'Save label', element: '#save', property: 'color', color: 'accent.ink', on: 'accent', category: 'text' },
  { use: 'Save label, hover', element: '#save', state: 'hover', property: 'color', color: 'accent.ink', on: 'accent.strong', category: 'text' },
  { use: 'Cancel label', element: '#cancel', property: 'color', color: 'ink', on: 'surface.200', category: 'text' },
  { use: 'Cancel label, hover', element: '#cancel', state: 'hover', property: 'color', color: 'accent', on: 'surface.200', category: 'text' },
  { use: 'Field border', element: '#email', property: 'borderTopColor', color: 'border.control', on: 'surface.200', category: 'functional' },
  { use: 'Read-only field border', element: '#username', property: 'borderTopColor', color: 'border.control', on: 'surface.200', category: 'functional' },
  { use: 'Error border', element: '#backup-email', property: 'borderTopColor', color: 'critical', on: 'surface.200', category: 'functional' },
  { use: 'Checkbox border', element: '#updates', property: 'borderTopColor', color: 'border.control', on: 'surface.200', category: 'functional' },
  { use: 'Checked checkbox fill', element: '#updates', state: 'checked', property: 'backgroundColor', color: 'accent', on: 'surface.200', category: 'functional' },
  { use: 'Save fill', element: '#save', property: 'backgroundColor', color: 'accent', on: 'surface.200', category: 'functional' },
  { use: 'Cancel border', element: '#cancel', property: 'borderTopColor', color: 'border.control', on: 'surface.200', category: 'functional' },
  { use: 'Focus ring', element: '#cancel', state: 'focus', property: 'outlineColor', color: 'focusRing', on: 'surface.200', category: 'functional' },
]
