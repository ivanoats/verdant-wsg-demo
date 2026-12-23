// Site-wide constants and the saved WSG evidence record.
import { readFileSync } from 'node:fs'

export const SITE = 'https://verdant-design.org'
export const REPO = 'https://github.com/ivanoats/verdant-wsg-demo'
export const INSTALL_GUIDE = `${REPO}/blob/main/docs/INSTALL.md`
export const WSG_CHECK = 'https://github.com/ivanoats/wsg-check'
export const WSG = 'https://w3c.github.io/sustainableweb-wsg/'
export const COMPONENTS_ROUTE = '/components'
export const COMPONENTS_FILE = '/components.html'
export const GREEN_WEB_ROUTE = '/green-web'
export const TOKENS_ROUTE = '/tokens'
export const EVIDENCE_ROUTE = '/evidence'
export const evidenceRecord = JSON.parse(readFileSync('public/wsg-evidence.json', 'utf8'))
