// Optional local launcher for the downloadable package. Requires Node.js 22+.
import { createServer } from 'node:http'
import { mkdir, readFile, writeFile, readdir, rename, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import worker from './dist/server/index.js'

const here = fileURLToPath(new URL('.', import.meta.url))
const host = '127.0.0.1'

// Store local versions separately from browser storage. Nothing is sent to R2.
export function localBucket(directory = join(here, 'local-versions')) {
  const pattern = /^[0-9a-f-]{36}$/
  const filename = key => {
    const id = key.slice('versions/'.length)
    if (!key.startsWith('versions/') || !pattern.test(id)) throw new Error('Invalid version id')
    return join(directory, id + '.json')
  }
  async function get(key) {
    try {
      const file = JSON.parse(await readFile(filename(key), 'utf8'))
      return { ...file, uploaded: new Date(file.uploaded) }
    } catch (e) {
      if (e.code === 'ENOENT') return null
      throw e
    }
  }
  return {
    get,
    async put(key, stream, {customMetadata}) {
      const body = await new Response(stream).text()
      const path = filename(key)
      await mkdir(directory, { recursive: true })
      const tmp = path + '.tmp'
      await writeFile(tmp, JSON.stringify({key, body, customMetadata, uploaded: new Date(), size: Buffer.byteLength(body)}), { flag: 'wx' })
      await rename(tmp, path)
    },
    async list() {
      await mkdir(directory, { recursive: true })
      const objects = []
      for (const name of await readdir(directory)) {
        if (!name.endsWith('.json') || !pattern.test(name.slice(0, -5))) continue
        const entry = await get('versions/' + name.slice(0, -5))
        if (entry) {
          const {body, ...metadata} = entry
          objects.push(metadata)
        }
      }
      return { objects, truncated: false }
    },
    async delete(key) { await rm(filename(key), {force:true}) }
  }
}

export function localHandler(port = 8787, bucket = localBucket()) {
  const address = host + ':' + port
  const origin = 'http://' + address
  return async (req, res) => {
    try {
      if (req.headers.host !== address || (req.headers.origin && req.headers.origin !== origin)) {
        res.writeHead(403).end()
        return
      }
      const {method, headers} = req
      const request = new Request(origin + req.url, {
        method, headers,
        ...(method === 'POST' ? {body: Readable.toWeb(req), duplex: 'half'} : {})
      })
      const response = await worker.fetch(request, { BUCKET: bucket })
      res.writeHead(response.status, Object.fromEntries(response.headers))
      if (method === 'HEAD' || !response.body) res.end()
      else await pipeline(Readable.fromWeb(response.body), res)
    } catch (error) {
      console.error(error.message)
      if (!res.headersSent) res.writeHead(500)
      res.end()
    }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] || 8787)
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid port')
  const server = createServer(localHandler(port))
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE' ? 'Port in use. Try: node run-local.mjs 8790' : error.message)
    process.exitCode = 1
  })
  server.listen(port, host, () => console.log('Raaz Studio  http://' + host + ':' + port + '/  (Ctrl+C to stop)'))
}
