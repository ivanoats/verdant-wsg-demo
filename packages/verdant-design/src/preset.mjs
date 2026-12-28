// The Verdant design system as a PandaCSS preset: tokens, semantic colours,
// recipes, layout primitives and the theme/contrast contract.
//
// Everything here is theme data. The site that consumes it supplies its own
// `include`/`outdir` (see the repo's panda.config.ts for a worked example).
import { definePreset } from '@pandacss/dev'
import { fontFamilyTokens, spacingTokens, radiiTokens, fontSizeTokens, lineHeightTokens } from './tokens.mjs'
import { themeOverrideAttr, themePreferenceAttr, themeResolvedAttr } from './theme-values.mjs'
import { pandaNames, semanticColorTokens, semanticShadowTokens, themeVars } from './panda.mjs'

const important = (vars) =>
  Object.fromEntries(Object.entries(vars).map(([name, value]) => [name, `${value} !important`]))

const forcedColors = '@media (forced-colors: active)'

// Panda prefixes recipes and token references by itself, but not the class and
// variable names written out in selectors and globalCss. Those come from here.
const presetWith = ({ classes, vars }) => definePreset({
  name: 'verdant-design',
  conditions: {
    // `extend` so this holds beside other presets that extend `dark` themselves:
    // Panda applies extended values after plain ones, whatever the preset order.
    extend: {
      dark: '@media (prefers-color-scheme: dark)',
    },
  },

  theme: {
    extend: {
      tokens: {
        fonts: Object.fromEntries(Object.entries(fontFamilyTokens).map(([key, value]) => [key, { value }])),
        spacing: Object.fromEntries(Object.entries(spacingTokens).map(([key, value]) => [key, { value }])),
        radii: Object.fromEntries(Object.entries(radiiTokens).map(([key, value]) => [key, { value }])),
        fontSizes: Object.fromEntries(Object.entries(fontSizeTokens).map(([key, value]) => [key, { value }])),
        lineHeights: Object.fromEntries(Object.entries(lineHeightTokens).map(([key, value]) => [key, { value }])),
      },
      semanticTokens: {
        colors: {
          ...semanticColorTokens,
        },
        shadows: {
          ...semanticShadowTokens,
        },
      },
      recipes: {
        button: {
          className: 'btn',
          base: {
            fontSize: 'bodySm', lineHeight: 'bodySm', fontWeight: '600', letterSpacing: '0.02em',
            minHeight: '44px', paddingBlock: '2', paddingInline: '4', borderRadius: 'md', border: '1px solid transparent',
            cursor: 'pointer', outlineOffset: '2px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecorationLine: 'none',
            _motionSafe: { transition: 'background-color 120ms ease, border-color 120ms ease' },
            _active: { transform: 'translateY(1px)' },
            _disabled: { opacity: '0.5', cursor: 'not-allowed', transform: 'none' },
          },
          variants: {
            variant: {
              primary: {
                background: 'accent', color: 'accent.ink', _hover: { background: 'accent.strong' },
                // Toggle buttons: the pressed look follows aria-pressed, so the
                // visual and announced state can't drift apart.
                '&[aria-pressed=true]': { background: 'accent.strong' },
              },
              secondary: { background: 'transparent', color: 'ink', borderColor: 'border.control', _hover: { borderColor: 'accent', color: 'accent' } },
            },
          },
          defaultVariants: { variant: 'primary' },
        },
        card: {
          className: 'card',
          base: {
            background: 'surface.200', border: '1px solid', borderColor: 'border',
            borderRadius: 'md', padding: '4',
          },
        },
        // One recipe for text inputs, selects and textareas. Selects keep the
        // browser's own arrow, which already follows color-scheme and forced
        // colors and costs no bytes.
        fieldInput: {
          className: 'fieldInput',
          base: {
            fontSize: 'body', lineHeight: 'body', fontFamily: 'sans',
            width: '100%', minHeight: '44px', paddingBlock: '2', paddingInline: '3', border: '1px solid', borderColor: 'border.control',
            borderRadius: 'sm', background: 'surface.200', color: 'ink',
            _placeholder: { color: 'ink.placeholder', opacity: '1' },
            _focusVisible: { outline: '2px solid', outlineColor: 'focusRing', outlineOffset: '1px', borderColor: 'transparent' },
            // Not Panda's _readOnly: that includes :read-only, which matches every
            // select and every disabled input.
            '&:is([readonly], [data-read-only], [aria-readonly=true])': { background: 'surface.100', color: 'ink.muted' },
            // The error look follows aria-invalid, so it can't drift from what is
            // announced. Not Panda's _invalid: that includes :invalid, which would
            // mark an empty required field before anyone has typed in it. The
            // thicker border keeps the state visible without color.
            '&[aria-invalid=true]': { borderWidth: '2px', borderColor: 'critical' },
            '&:disabled': { opacity: '0.55', cursor: 'not-allowed' },
            // Forced colors already grays disabled text; don't fade it as well.
            [forcedColors]: { '&:disabled': { opacity: '1' } },
          },
          variants: {
            // Success has no ARIA state to follow, so it is a variant. An error
            // still wins if a field somehow has both.
            status: {
              success: { '&:not([aria-invalid=true])': { borderColor: 'positive' } },
            },
          },
        },
        // The box itself, for both <input type="checkbox"> and type="radio". Drawn
        // from tokens rather than with accent-color, because Safari before 26.2
        // ignores accent-color and no browser's own border is contrast-verified.
        fieldCheck: {
          className: 'fieldCheck',
          base: {
            appearance: 'none', flex: 'none', display: 'inline-grid', placeContent: 'center',
            width: '1.25rem', height: '1.25rem', margin: '0', padding: '0',
            border: '1px solid', borderColor: 'border.control', borderRadius: 'sm', background: 'surface.200',
            cursor: 'pointer',
            // Browsers drop backgrounds in print, and the checked state is one.
            printColorAdjust: 'exact',
            '&[type=radio]': { borderRadius: 'full' },
            // :indeterminate also matches a radio group with nothing chosen. :where
            // keeps this weak enough for the error and disabled looks to win.
            '&:where(:checked, [type=checkbox]:indeterminate)': {
              background: 'accent', borderColor: 'accent',
              _before: {
                content: '""', width: '0.75rem', height: '0.75rem', background: 'accent.ink',
                clipPath: 'polygon(14% 44%, 0 60%, 40% 95%, 100% 20%, 84% 6%, 38% 65%)',
              },
            },
            '&[type=checkbox]:indeterminate': { _before: { clipPath: 'inset(40% 0)' } },
            '&[type=radio]:checked': { _before: { clipPath: 'circle(33%)' } },
            // ARIA puts aria-invalid on the radio group, not on each radio.
            '&[aria-invalid=true], [role=radiogroup][aria-invalid=true] &': { borderWidth: '2px', borderColor: 'critical' },
            '&:disabled': { opacity: '0.55', cursor: 'not-allowed' },
            [forcedColors]: {
              '&:where(:checked, [type=checkbox]:indeterminate)': { _before: { forcedColorAdjust: 'none', background: 'FieldText' } },
              '&:disabled': { opacity: '1', borderColor: 'GrayText', _before: { background: 'GrayText' } },
            },
          },
        },
        // The label around a fieldCheck and its text: a 44px target, with the box
        // aligned to the first line when the text wraps.
        fieldChoice: {
          className: 'fieldChoice',
          base: {
            display: 'flex', alignItems: 'flex-start', gap: '2', minHeight: '44px', paddingBlock: '10px',
            fontSize: 'body', lineHeight: 'body', cursor: 'pointer',
            [`& .${classes.fieldCheck}`]: { marginTop: '2px' },
            '&:has(:disabled)': { color: 'ink.muted', cursor: 'not-allowed' },
          },
        },
        // System/Light/Dark behind one 44px button, for a header with no room to
        // show all three. It goes on a <details>, so it opens without a script.
        // The choices are fieldChoice and fieldCheck radios in a fieldset.
        themePicker: {
          className: 'themePicker',
          base: {
            position: 'relative', flex: 'none', width: '44px', height: '44px',
            // The choices do nothing until the theme script has run.
            [`:root:not([${themePreferenceAttr}]) &`]: { display: 'none' },
            '& > summary': {
              display: 'grid', placeItems: 'center', width: '44px', height: '44px', borderRadius: 'sm',
              color: 'accent', cursor: 'pointer', listStyle: 'none',
              '&::-webkit-details-marker': { display: 'none' },
              _hover: { background: 'surface.200', color: 'accent.strong' },
              // A half-filled disc, drawn here so the button needs no icon file.
              _before: {
                content: '""', boxSizing: 'border-box', width: '20px', height: '20px', borderRadius: 'full',
                border: '2px solid currentColor', background: 'linear-gradient(90deg, currentColor 50%, transparent 50%)',
                [forcedColors]: { forcedColorAdjust: 'none', color: 'ButtonText' },
              },
            },
            '&[open] > summary': { background: 'surface.200', color: 'accent.strong' },
            '& > fieldset': {
              position: 'absolute', insetBlockStart: 'calc(100% + 8px)', insetInlineEnd: '0', zIndex: '1',
              boxSizing: 'border-box', minWidth: '144px', margin: '0', paddingBlock: '2', paddingInline: '3',
              border: '1px solid', borderColor: 'border.control', borderRadius: 'md', background: 'surface.200', color: 'ink',
              '@media (prefers-contrast: more)': { borderWidth: '2px' },
            },
            '& legend': {
              paddingInline: '1', background: 'surface.200',
              fontSize: 'label', lineHeight: 'label', fontWeight: '600',
            },
          },
        },
        switchTrack: {
          className: 'switchTrack',
          base: {
            position: 'relative', width: '44px', height: '44px', borderRadius: 'full',
            background: 'transparent', border: 'none', cursor: 'pointer', padding: '0', flex: 'none',
            '&:disabled': { opacity: '0.55', cursor: 'not-allowed' },
            _before: {
              content: '""',
              position: 'absolute',
              top: '10px',
              left: '0',
              width: '44px',
              height: '24px',
              borderRadius: 'full',
              background: 'border.control',
            },
            _motionSafe: { _before: { transition: 'background-color 150ms ease' } },
            // State lives in aria-checked at runtime, so the track colour follows
            // it here (inside the recipe layer, so it outranks the base colour).
            '&[aria-checked="true"]': { _before: { background: 'accent' } },
            // Forced colors (Windows contrast themes) drop author backgrounds,
            // and the track is nothing but a background, so draw it with an
            // outline and system colors. The knob's half is in globalCss.
            [forcedColors]: {
              _before: { forcedColorAdjust: 'none', boxSizing: 'border-box', border: '1px solid ButtonText', background: 'ButtonFace' },
              '&[aria-checked="true"]': { _before: { borderColor: 'Highlight', background: 'Highlight' } },
              '&:disabled': { opacity: '1', _before: { borderColor: 'GrayText' } },
              '&[aria-checked="true"]:disabled': { _before: { borderColor: 'GrayText', background: 'GrayText' } },
            },
          },
          variants: {
            on: {
              true: {
                _before: { background: 'accent' },
                // Variants outrank the base recipe, so repeat its disabled look.
                [forcedColors]: {
                  _before: { borderColor: 'Highlight', background: 'Highlight' },
                  '&:disabled': { _before: { borderColor: 'GrayText', background: 'GrayText' } },
                },
              },
            },
          },
        },
        spinner: {
          className: 'spinner',
          base: {
            width: '28px', height: '28px', borderRadius: 'full',
            border: '3px solid', borderColor: 'border', borderTopColor: 'accent',
          },
          variants: {
            preview: {
              true: {
                _motionSafe: { animation: 'spin 900ms linear 4' },
              },
            },
          },
        },
        skeleton: {
          className: 'skeleton',
          base: {
            borderRadius: 'sm', background: 'border', opacity: '0.5',
          },
          variants: {
            preview: {
              true: {
                _motionSafe: { animation: 'pulse 1400ms ease-in-out 3' },
              },
            },
          },
        },
      },
    },
  },

  // Layout primitives. These replace Panda's built-in container, stack and
  // grid so every default comes from Verdant's tokens: a 1080px page
  // container with token padding, and 16px (spacing 4) gaps. Grid tracks use
  // minmax(0, 1fr), and auto-fit tracks cap their minimum at 100%, so a wide
  // fallback font can never push a column past a 320px viewport.
  patterns: {
    extend: {
      container: {
        description: 'Centered page container, capped at 1080px, with responsive token padding.',
        properties: { maxWidth: { type: 'property', value: 'maxWidth' } },
        defaultValues: { maxWidth: '1080px' },
        transform(props) {
          const { maxWidth, ...rest } = props
          return { position: 'relative', width: '100%', maxWidth, marginInline: 'auto', paddingInline: { base: '4', md: '6' }, ...rest }
        },
      },
      stack: {
        description: 'Vertical (or horizontal) flow with a spacing-token gap.',
        properties: {
          align: { type: 'property', value: 'alignItems' },
          justify: { type: 'property', value: 'justifyContent' },
          direction: { type: 'property', value: 'flexDirection' },
          gap: { type: 'property', value: 'gap' },
        },
        defaultValues: { direction: 'column', gap: '4' },
        transform(props) {
          const { align, justify, direction, gap, ...rest } = props
          return { display: 'flex', flexDirection: direction, alignItems: align, justifyContent: justify, gap, ...rest }
        },
      },
      grid: {
        description: 'Responsive grid: fixed columns, or auto-fit columns with a minimum child width.',
        properties: {
          gap: { type: 'property', value: 'gap' },
          columns: { type: 'number' },
          minChildWidth: { type: 'string' },
        },
        defaultValues: { gap: '4' },
        transform(props, { map }) {
          const { gap, columns, minChildWidth, ...rest } = props
          const tracks = () => {
            if (columns != null) return map(columns, (v) => `repeat(${v}, minmax(0, 1fr))`)
            if (minChildWidth != null) return map(minChildWidth, (v) => `repeat(auto-fit, minmax(min(${v}, 100%), 1fr))`)
            return undefined
          }
          return { display: 'grid', gridTemplateColumns: tracks(), gap, ...rest }
        },
      },
    },
  },

  globalCss: {
    'html': { colorScheme: 'light dark' },
    // Panda emits token variables in the `tokens` layer, which comes after
    // `base` (where globalCss lives), so a plain declaration here would lose
    // to them. `!important` in an earlier layer beats normal declarations in
    // any later layer, which is exactly the override an explicit choice needs.
    [`html[${themeOverrideAttr}="light"]`]: important(vars.explicit.light),
    [`html[${themeOverrideAttr}="dark"]`]: important(vars.explicit.dark),
    // prefers-contrast: more — stronger token values in whichever theme is
    // showing, plus thicker boundaries. Same !important reasoning as above;
    // these come later in the same layer, so they win over the plain theme.
    '@media (prefers-contrast: more)': {
      [`html:not([${themeOverrideAttr}])`]: {
        ...important(vars.highContrast.light),
        _dark: important(vars.highContrast.dark),
      },
      [`html[${themeOverrideAttr}="light"]`]: important(vars.highContrast.light),
      [`html[${themeOverrideAttr}="dark"]`]: important(vars.highContrast.dark),
      [`.${classes.fieldInput}, .${classes.fieldCheck}, .${classes.btn}--variant_secondary, .${classes.card}`]: { borderWidth: '2px !important' },
      // Errors stay one step thicker than their neighbors.
      [`.${classes.fieldInput}[aria-invalid=true], .${classes.fieldCheck}[aria-invalid=true], [role=radiogroup][aria-invalid=true] .${classes.fieldCheck}`]: { borderWidth: '3px !important' },
      ':focus-visible': { outlineWidth: '3px !important' },
      'a': { textDecorationThickness: '0.12em' },
    },
    [`html[${themeResolvedAttr}="light"]`]: { colorScheme: 'light' },
    [`html[${themeResolvedAttr}="dark"]`]: { colorScheme: 'dark' },
    'body': { margin: '0', background: 'surface.100', color: 'ink', fontFamily: 'sans', fontSize: 'body', lineHeight: 'body' },
    'a': {
      color: 'accent',
      textDecoration: 'underline',
      textUnderlineOffset: '0.15em',
      textDecorationThickness: '0.08em',
    },
    'a:hover': { color: 'accent.strong' },
    ':focus-visible': { outline: '2px solid', outlineColor: 'focusRing', outlineOffset: '2px' },
    '@keyframes spin': { to: { transform: 'rotate(360deg)' } },
    '@keyframes pulse': { '0%, 100%': { opacity: '0.35' }, '50%': { opacity: '0.65' } },
    // Verdant's art grows in once, then holds still. Only referenced from
    // inside prefers-reduced-motion: no-preference (see scripts/art.mjs).
    '@keyframes leafGrow': { from: { transform: 'scale(0)' }, to: { transform: 'scale(1)' } },
    '@keyframes stemGrow': { from: { transform: 'scaleY(0)' }, to: { transform: 'scaleY(1)' } },
    '@keyframes hillRise': { from: { opacity: '0', transform: 'translateY(40px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
    '@keyframes sprout': { from: { transform: 'scale(0.2)', opacity: '0' }, to: { transform: 'scale(1)', opacity: '1' } },
    '@keyframes sunRise': { from: { opacity: '0', transform: 'translateY(24px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
    [`.${classes.switchTrack} .knob`]: {
      position: 'absolute', top: '12px', left: '2px', width: '20px', height: '20px',
      borderRadius: 'full', background: 'surface.200',
    },
    '@media (prefers-reduced-motion: no-preference)': {
      [`.${classes.switchTrack} .knob`]: { transition: 'transform 150ms ease' },
    },
    [`.${classes.switchTrack}[aria-checked="true"] .knob`]: { transform: 'translateX(20px)' },
    [forcedColors]: {
      [`.${classes.switchTrack} .knob`]: { forcedColorAdjust: 'none', background: 'ButtonText' },
      [`.${classes.switchTrack}:disabled .knob`]: { background: 'GrayText' },
      [`.${classes.switchTrack}[aria-checked="true"] .knob`]: { background: 'HighlightText' },
      [`.${classes.switchTrack}[aria-checked="true"]:disabled .knob`]: { background: 'ButtonFace' },
    },
  },
})

const RECIPE_CLASSES = ['btn', 'card', 'fieldCheck', 'fieldInput', 'switchTrack']

/**
 * The preset for a project that sets Panda's `prefix` option. Pass the same
 * value here: on Panda 1 a preset cannot read the config it is loaded into.
 */
export const createVerdantPreset = ({ prefix } = {}) => {
  const { colorVar, className } = pandaNames(prefix)
  return presetWith({
    classes: Object.fromEntries(RECIPE_CLASSES.map((name) => [name, className(name)])),
    vars: themeVars(colorVar),
  })
}

export const verdantPreset = createVerdantPreset()

export default verdantPreset
