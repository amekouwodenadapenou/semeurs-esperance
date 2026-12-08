// Sert la version de production en local (test avant déploiement) : node scripts/serve-prod.mjs
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { gzipSync } from 'node:zlib'
import server from '../dist/server/server.js'

const types = { '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain', '.svg': 'image/svg+xml' }
const port = Number(process.env.PORT ?? 4173)

// Compression gzip, comme le fait l'hébergeur en production.
function send(req, res, status, headers, body) {
  const type = String(headers['Content-Type'] ?? headers['content-type'] ?? '')
  if (/gzip/.test(req.headers['accept-encoding'] ?? '') && /text|javascript|json|svg/.test(type)) {
    body = gzipSync(body)
    headers = { ...headers, 'Content-Encoding': 'gzip' }
    delete headers['content-length']
  }
  res.writeHead(status, headers)
  res.end(body)
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${port}`)
  const file = join('dist/client', decodeURIComponent(url.pathname))
  try {
    if ((await stat(file)).isFile()) {
      return send(req, res, 200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }, await readFile(file))
    }
  } catch { /* pas un fichier statique */ }
  const chunks = []
  for await (const c of req) chunks.push(c)
  const response = await server.fetch(new Request(url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }))
  send(req, res, response.status, Object.fromEntries(response.headers), Buffer.from(await response.arrayBuffer()))
}).listen(port, () => console.log(`Production locale : http://localhost:${port}`))
