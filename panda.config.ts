import { defineConfig } from '@pandacss/dev'
import { verdantPreset } from './packages/verdant-design/src/preset.mjs'

export default defineConfig({
  preflight: true,
  // Verdant's tokens, recipes, layout primitives and theme contract all live in
  // the preset (packages/verdant-design) so other projects can install the same
  // design system. This file holds only what is specific to building this site.
  //
  // Panda's utilities, conditions and patterns (preset-base) are always
  // included. Its default theme ('@pandacss/dev/presets') is left out: Panda
  // emits every theme token as a CSS variable, used or not, and that theme adds
  // about 450 of them. `theme` below supplies the few values the site needs
  // that Verdant doesn't publish. docs/INSTALL.md covers both setups.
  presets: [verdantPreset],
  theme: {
    breakpoints: { sm: '640px', md: '768px', lg: '1024px' },
    extend: {
      tokens: {
        spacing: { 0: { value: '0rem' }, 16: { value: '4rem' } },
        shadows: { md: { value: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' } },
      },
    },
  },

  // Plain static HTML site — the only "source" Panda extracts from is the
  // build scripts, which call css()/patterns()/recipes to produce the class
  // strings baked into the generated HTML (art.mjs holds the SVG art).
  include: ['./scripts/**/*.mjs'],
  exclude: [],
  outdir: 'styled-system',

  // No staticCss block on purpose: every class in the generated stylesheet
  // comes from a real call in scripts/build.mjs. Force-generating a wide
  // utility surface "just in case" is exactly the CSS-redundancy WSG 3.2/3.4
  // guidance tries to avoid — extraction only emits referenced styles.
})
