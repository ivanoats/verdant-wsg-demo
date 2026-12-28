import { test, expect } from '@playwright/test'

// Screenshot of every gallery specimen in light, dark and high contrast.
// Baselines live in tests/__screenshots__ and are generated on the CI runner
// (see .github/workflows/update-screenshots.yml), because font rendering
// differs between machines. Locally these tests are skipped unless VISUAL=1.
const SPECIMENS = ['link', 'button', 'field', 'choice', 'switch', 'theme-picker', 'status', 'loading', 'layout']
const MODES = [
  { name: 'light', colorScheme: 'light', contrast: 'no-preference' },
  { name: 'dark', colorScheme: 'dark', contrast: 'no-preference' },
  { name: 'contrast', colorScheme: 'light', contrast: 'more' },
]

// VISUAL is also a standard shell editor variable (for example, "code --wait").
// Only the documented opt-in value should enable local screenshot comparisons.
test.skip(!process.env.CI && process.env.VISUAL !== '1', 'Screenshot baselines come from the CI runner; set VISUAL=1 to compare locally.')

for (const mode of MODES) {
  test(`gallery specimens look unchanged in ${mode.name}`, async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 })
    await page.emulateMedia({ colorScheme: mode.colorScheme, contrast: mode.contrast, reducedMotion: 'reduce' })
    await page.goto('/components')
    for (const id of SPECIMENS) {
      const specimen = page.locator(`section[aria-labelledby="${id}-specimen-title"]`)
      await expect.soft(specimen, `${id} specimen in ${mode.name}`).toHaveScreenshot(`${id}-${mode.name}.png`, { animations: 'disabled', caret: 'hide' })
    }
  })
}

// The portability pilot's reference form (pilot/account-settings), with and
// without Verdant. Later versions of the form are compared with these.
const FORM_MODES = [...MODES, { name: 'contrast-dark', colorScheme: 'dark', contrast: 'more' }]
const FORM_VERSIONS = [
  { version: 'panda', modes: FORM_MODES },
  { version: 'unstyled', modes: FORM_MODES.filter(({ name }) => name === 'light') },
]

for (const { version, modes } of FORM_VERSIONS) {
  for (const mode of modes) {
    test(`${version} account settings form looks unchanged in ${mode.name}`, async ({ page }) => {
      await page.setViewportSize({ width: 1024, height: 900 })
      await page.emulateMedia({ colorScheme: mode.colorScheme, contrast: mode.contrast, reducedMotion: 'reduce' })
      await page.goto(`http://127.0.0.1:4174/${version}.html`)
      await expect(page.locator('#account-settings')).toHaveScreenshot(`account-settings-${version}-${mode.name}.png`, { animations: 'disabled', caret: 'hide' })
    })
  }
}
