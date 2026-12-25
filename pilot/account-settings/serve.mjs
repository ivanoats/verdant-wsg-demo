// Builds the fixture and serves it at http://127.0.0.1:4174/panda.html. Only
// the files that exist when the server starts can be requested. Text is sent
// with Brotli at its highest level, so every version is measured the same way.
import { readFileSync, readdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { brotliCompressSync, constants } from 'node:zlib'
import { DIST, build } from './build.mjs'

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8' }

export const brotli = (body) => brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } })

export const serveFixture = async (port = 0) => {
  await build()
  const files = new Map(readdirSync(DIST).map((name) => {
    const body = readFileSync(join(DIST, name))
    return [`/${name}`, { type: TYPES[extname(name)], body, compressed: brotli(body) }]
  }))
  const server = createServer((req, res) => {
    const file = files.get(new URL(req.url, 'http://localhost').pathname)
    if (!file) return res.writeHead(404).end()
    const compress = /\bbr\b/.test(req.headers['accept-encoding'] ?? '')
    res.writeHead(200, { 'content-type': file.type, 'cache-control': 'no-store', vary: 'accept-encoding', ...(compress && { 'content-encoding': 'br' }) })
    return res.end(compress ? file.compressed : file.body)
  })
  await new Promise((resolve) => { server.listen(port, '127.0.0.1', resolve) })
  return { files, origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }
}

if (import.meta.main) {
  const { origin } = await serveFixture(4174)
  console.log(`Account settings fixture: ${origin}/panda.html and ${origin}/unstyled.html`)
}
