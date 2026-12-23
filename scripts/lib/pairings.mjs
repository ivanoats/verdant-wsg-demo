// Contrast checks on the shared theme tokens. Importing this module runs them:
// the build fails if any approved pairing drops below its target in either
// theme, or below the stricter prefers-contrast targets.
import { highContrastTokens, themeTokens } from '@sustainablewebsites/verdant-design/theme'
import { highContrastMinimum, verifiedPairings } from '@sustainablewebsites/verdant-design/tokens'
import { contrast, formatRatio } from './contrast.mjs'

const themeValueMaps = {
  light: Object.fromEntries(Object.entries(themeTokens).map(([key, value]) => [key, value.light])),
  dark: Object.fromEntries(Object.entries(themeTokens).map(([key, value]) => [key, value.dark])),
}

export const evaluatedPairings = verifiedPairings.map((pairing) => {
  const lightContrast = contrast(themeValueMaps.light[pairing.foreground], themeValueMaps.light[pairing.background])
  const darkContrast = contrast(themeValueMaps.dark[pairing.foreground], themeValueMaps.dark[pairing.background])
  if (lightContrast < pairing.minimum || darkContrast < pairing.minimum) {
    throw new Error(`Verified pairing failed ${pairing.title}: ${formatRatio(lightContrast)} light / ${formatRatio(darkContrast)} dark`)
  }
  return { ...pairing, lightContrast, darkContrast }
})
// WCAG 2.2 levels, reported from the same ratios the build enforces. Text:
// AAA at 7:1, AA at 4.5:1 (1.4.6 / 1.4.3). Borders and focus rings follow
// 1.4.11, which has a single 3:1 non-text threshold and no AAA level.
export const wcagLevel = (category, ratio) => {
  if (category === 'functional') return ratio >= 3 ? '3:1 non-text' : 'Below 3:1'
  if (ratio >= 7) return 'AAA'
  return ratio >= 4.5 ? 'AA' : 'Below AA'
}
export const textPairings = evaluatedPairings.filter((pairing) => pairing.category === 'text')
export const aaaBothThemes = textPairings.filter((pairing) => Math.min(pairing.lightContrast, pairing.darkContrast) >= 7).length

// prefers-contrast: more swaps in highContrastTokens; every pairing must then
// clear the stricter targets in both themes, or the build fails.
const highContrastMaps = {
  light: { ...themeValueMaps.light, ...Object.fromEntries(Object.entries(highContrastTokens).map(([key, value]) => [key, value.light])) },
  dark: { ...themeValueMaps.dark, ...Object.fromEntries(Object.entries(highContrastTokens).map(([key, value]) => [key, value.dark])) },
}
const highContrastPairings = verifiedPairings.map((pairing) => {
  const minimum = highContrastMinimum[pairing.category]
  const lightContrast = contrast(highContrastMaps.light[pairing.foreground], highContrastMaps.light[pairing.background])
  const darkContrast = contrast(highContrastMaps.dark[pairing.foreground], highContrastMaps.dark[pairing.background])
  if (lightContrast < minimum || darkContrast < minimum) {
    throw new Error(`High-contrast pairing failed ${pairing.title}: ${formatRatio(lightContrast)} light / ${formatRatio(darkContrast)} dark (needs ${minimum}:1)`)
  }
  return { ...pairing, minimum, lightContrast, darkContrast }
})
export const lowestHighContrastText = Math.min(...highContrastPairings
  .filter((pairing) => pairing.category === 'text')
  .flatMap((pairing) => [pairing.lightContrast, pairing.darkContrast]))
