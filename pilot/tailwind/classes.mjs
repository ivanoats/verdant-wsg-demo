// The form as Tailwind utilities: one literal class string for each slot in
// ../account-settings/markup.mjs. `vd-` names come from the package's tailwind.css.
// Everything else is Tailwind's own.
const button = 'inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-vd-md border px-vd-4 py-vd-2 text-vd-body-sm font-semibold tracking-[0.02em] no-underline active:transform-[translateY(1px)] disabled:transform-none disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition-[background-color,border-color] motion-safe:duration-[120ms]'
const ring = 'outline-offset-2 focus-visible:outline-2 focus-visible:outline-vd-focus-ring contrast-more:focus-visible:outline-3'

export const tailwindClasses = {
  // scheme-vd covers the native parts of every control inside.
  card: 'scheme-vd flex max-w-[480px] flex-col gap-vd-4 rounded-vd-md border border-vd-border bg-vd-surface-200 p-vd-4 font-vd-sans text-vd-body wrap-break-word text-vd-ink contrast-more:border-2',
  heading: 'text-vd-display-sm font-semibold text-balance',
  field: 'flex flex-col gap-vd-1',
  label: 'text-vd-label font-semibold',
  // `[&[readonly]]` and not `read-only:`, which also matches disabled fields.
  // A focused field with an error drops its red border, as in the preset.
  input: [
    'min-h-[44px] w-full rounded-vd-sm border border-vd-border-control bg-vd-surface-200 px-vd-3 py-vd-2 text-vd-body text-vd-ink placeholder:text-vd-ink-placeholder contrast-more:border-2',
    'focus-visible:border-transparent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-vd-focus-ring contrast-more:focus-visible:outline-3',
    '[&[readonly]]:bg-vd-surface-100 [&[readonly]]:text-vd-ink-muted',
    'aria-invalid:border-2 aria-invalid:border-vd-critical aria-invalid:focus-visible:border-transparent contrast-more:aria-invalid:border-3',
    'disabled:cursor-not-allowed disabled:opacity-55 forced-colors:disabled:opacity-100',
  ].join(' '),
  help: 'text-vd-body-sm text-vd-ink-muted',
  error: 'text-vd-body-sm text-vd-critical',
  choice: 'flex min-h-[44px] cursor-pointer items-start gap-vd-2 py-[10px] text-vd-body has-disabled:cursor-not-allowed has-disabled:text-vd-ink-muted',
  check: [
    'mt-[2px] inline-grid size-[1.25rem] flex-none cursor-pointer appearance-none place-content-center rounded-vd-sm border border-vd-border-control bg-vd-surface-200 [print-color-adjust:exact] contrast-more:border-2',
    ring,
    'checked:border-vd-accent checked:bg-vd-accent checked:before:size-[0.75rem] checked:before:bg-vd-accent-ink checked:before:[clip-path:polygon(14%_44%,0_60%,40%_95%,100%_20%,84%_6%,38%_65%)]',
    'forced-colors:checked:before:bg-[FieldText] forced-colors:checked:before:forced-color-adjust-none',
    'disabled:cursor-not-allowed disabled:opacity-55 forced-colors:disabled:border-[GrayText] forced-colors:disabled:opacity-100 forced-colors:disabled:before:bg-[GrayText]',
  ].join(' '),
  actions: 'flex flex-wrap gap-vd-3',
  primary: `${button} ${ring} border-transparent bg-vd-accent text-vd-accent-ink hover:bg-vd-accent-strong`,
  secondary: `${button} ${ring} border-vd-border-control bg-vd-surface-200 text-vd-ink hover:border-vd-accent hover:text-vd-accent contrast-more:border-2`,
}

/** The site's own styles around the form, in its own palette. Both pages have them. */
export const siteClasses = {
  siteHeading: 'mb-6 text-3xl font-bold text-slate-900',
  siteField: 'mt-6',
  siteLabel: 'font-medium text-slate-700',
  siteInput: 'rounded border border-slate-300 px-3 py-2',
}
