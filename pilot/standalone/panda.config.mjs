// Panda builds the standalone CSS once, here. Sites that link the result never
// run Panda. generate.mjs turns the output into the published files.
import { defineConfig } from '@pandacss/dev'
import { PREFIX, recipes, standalonePreset } from './preset.mjs'

export default defineConfig({
  prefix: PREFIX,
  preflight: false,
  presets: [standalonePreset],
  include: [],
  outdir: 'styled-system',
  staticCss: { recipes: Object.fromEntries(Object.keys(recipes).map((name) => [name, ['*']])) },
})
