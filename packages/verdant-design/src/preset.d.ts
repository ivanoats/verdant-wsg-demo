import type { Preset } from '@pandacss/dev'

/** The same value as `prefix` in the Panda config. */
type VerdantPresetOptions = { prefix?: string | { cssVar?: string; className?: string } }

export declare const createVerdantPreset: (options?: VerdantPresetOptions) => Preset

export declare const verdantPreset: Preset

export default verdantPreset
