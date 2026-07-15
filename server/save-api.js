import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, '..', 'data')
const DATA_FILE = path.join(DATA_DIR, 'panels.json')

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({}, null, 2), 'utf-8')
}

export function saveApiPlugin() {
  return {
    name: 'save-api',
    configureServer(server) {
      server.middlewares.use('/api/save', (req, res) => {
        if (req.method === 'POST') {
          let body = ''
          req.on('data', chunk => { body += chunk })
          req.on('end', () => {
            try {
              const { key, content } = JSON.parse(body)
              ensureDataFile()
              const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'))
              data[key] = { content, updatedAt: new Date().toISOString() }
              fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8')
              res.writeHead(200, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ ok: true }))
            } catch (e) {
              res.writeHead(500, { 'Content-Type': 'application/json' })
              res.end(JSON.stringify({ error: e.message }))
            }
          })
        } else {
          res.writeHead(405)
          res.end()
        }
      })

      server.middlewares.use('/api/load', (req, res) => {
        if (req.method === 'GET') {
          try {
            ensureDataFile()
            const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'))
            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify(data))
          } catch (e) {
            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({}))
          }
        } else {
          res.writeHead(405)
          res.end()
        }
      })
    },
  }
}
