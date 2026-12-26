// The same fixture with Panda's `prefix` option set, as the standalone CSS will
// have it. Differs from panda.config.mjs only in the prefix.
import { defineConfig } from '@pandacss/dev'
import { createVerdantPreset } from '../../packages/verdant-design/src/preset.mjs'

const prefix = 'vd'

export default defineConfig({
  prefix,
  preflight: true,
  presets: [createVerdantPreset({ prefix })],
  include: ['./classes.mjs'],
  outdir: 'styled-system',
})
