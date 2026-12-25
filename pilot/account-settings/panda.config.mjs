// The pilot fixture is set up like the demo's own panda.config.ts: the Verdant
// preset, Panda's reset and no default theme. It builds on its own so nothing
// here can reach the public site.
import { defineConfig } from '@pandacss/dev'
import { verdantPreset } from '../../packages/verdant-design/src/preset.mjs'

export default defineConfig({
  preflight: true,
  presets: [verdantPreset],
  include: ['./classes.mjs'],
  outdir: 'styled-system',
})
