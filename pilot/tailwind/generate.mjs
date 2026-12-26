// Writes the Tailwind theme into the npm package, and the example page beside
// this file: `npm run pilot:tailwind`. Both are committed.
import { writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { themeOverrideAttr, themeTokens } from '../../packages/verdant-design/src/theme-values.mjs'
import { fontFamilyTokens, fontSizeTokens, lineHeightTokens, radiiTokens, spacingTokens } from '../../packages/verdant-design/src/tokens.mjs'
import { renderPage } from '../account-settings/markup.mjs'
import { PACKAGE_CSS } from '../standalone/generate.mjs'
import { siteClasses, tailwindClasses } from './classes.mjs'

export const TAILWIND = fileURLToPath(new URL('.', import.meta.url))

const dashCase = (name) => name.replaceAll('.', '-').replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
// Tailwind's name for a group of theme variables, then the one in
// variables.css.
const alias = (namespace, group, tokens, suffix = '') => Object.keys(tokens).map((token) => (
  `  --${namespace}-vd-${dashCase(token)}${suffix}: var(--vd-${group}-${dashCase(token)});`
))

const theme = () => `/* Verdant's names for Tailwind 4, as in bg-vd-accent and p-vd-4. Import this
   after Tailwind. The values are in variables.css, which has to sit next to it. */
@import "./variables.css";
@theme inline {
${[
    ...alias('color', 'colors', themeTokens),
    ...alias('spacing', 'spacing', spacingTokens),
    ...alias('radius', 'radii', radiiTokens),
    ...alias('font', 'fonts', fontFamilyTokens),
    ...alias('text', 'font-sizes', fontSizeTokens),
    ...alias('text', 'line-heights', lineHeightTokens, '--line-height'),
  ].join('\n')}
}

/* Native parts of controls, such as a date picker's icon, follow the same
   light or dark choice as the colors. */
html[${themeOverrideAttr}="light"] { --vd-scheme: light; }
html[${themeOverrideAttr}="dark"] { --vd-scheme: dark; }
@utility scheme-vd {
  color-scheme: var(--vd-scheme, light dark);
}
`

/** The files, by path. */
export const generate = () => ({
  [join(PACKAGE_CSS, 'tailwind.css')]: theme(),
  [join(TAILWIND, 'example.html')]: renderPage({ title: 'Account settings, Tailwind', stylesheet: 'tailwind.css', classes: { ...tailwindClasses, ...siteClasses } }),
})

/** The same page before Verdant: the site's own Tailwind styles and a plain form. */
export const sitePage = () => renderPage({ title: 'Account settings, Tailwind', stylesheet: 'tailwind-site.css', classes: siteClasses })

if (import.meta.main) {
  for (const [path, content] of Object.entries(generate())) {
    writeFileSync(path, content)
    console.log(`${relative(process.cwd(), path)}: ${Buffer.byteLength(content)} bytes`)
  }
}
