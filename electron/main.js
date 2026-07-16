const { app, BrowserWindow, ipcMain, shell, session, Notification } = require('electron')
const path = require('path')
const fs = require('fs')
const { spawn, exec } = require('child_process')

let quantProcess = null

const DATA_DIR = path.join(app.getPath('documents'), 'SecondBrain')
const DATA_FILE = path.join(DATA_DIR, 'panels.json')

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({}, null, 2), 'utf-8')
}

function readAllData() {
  ensureDataDir()
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')) } catch { return {} }
}

function saveKey(key, content) {
  ensureDataDir()
  const data = readAllData()
  data[key] = { content, updatedAt: new Date().toISOString() }
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8')
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 700,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#ffffff',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': ["default-src * 'unsafe-inline' 'unsafe-eval' data: blob:"]
      }
    })
  })

  if (process.env.NODE_ENV === 'development' || process.argv.includes('--dev')) {
    win.loadURL('http://localhost:5173')
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  ipcMain.handle('window:minimize', () => win.minimize())
  ipcMain.handle('window:maximize', () => {
    if (win.isMaximized()) win.unmaximize()
    else win.maximize()
  })
  ipcMain.handle('window:close', () => win.close())

  ipcMain.handle('data:load', () => readAllData())
  ipcMain.handle('data:save', (_, key, content) => { saveKey(key, content); return true })
  ipcMain.handle('data:getPath', () => DATA_FILE)

  const SECONDHAND_DIR = path.join(__dirname, '..', 'secondhand')

  function readDirTree(dirPath) {
    if (!fs.existsSync(dirPath)) return []
    const entries = fs.readdirSync(dirPath, { withFileTypes: true })
    return entries.map(entry => {
      const fullPath = path.join(dirPath, entry.name)
      if (entry.isDirectory()) {
        return { name: entry.name, type: 'folder', path: fullPath, children: readDirTree(fullPath) }
      } else {
        const stat = fs.statSync(fullPath)
        return { name: entry.name, type: 'file', path: fullPath, size: stat.size }
      }
    })
  }

  ipcMain.handle('secondhand:list', () => {
    if (!fs.existsSync(SECONDHAND_DIR)) fs.mkdirSync(SECONDHAND_DIR, { recursive: true })
    return readDirTree(SECONDHAND_DIR)
  })

  ipcMain.handle('secondhand:readFile', (_, filePath) => {
    if (!filePath.startsWith(SECONDHAND_DIR)) return null
    try { return fs.readFileSync(filePath, 'utf-8') } catch { return null }
  })

  const OPENCLAW_DIR = '\\\\wsl.localhost\\Ubuntu-22.04\\home\\USER\\.openclaw'

  ipcMain.handle('openclaw:load', () => {
    try {
      const configPath = path.join(OPENCLAW_DIR, 'openclaw.json')
      if (!fs.existsSync(configPath)) return { error: 'not_found' }
      const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'))

      const skillsDir = path.join(OPENCLAW_DIR, 'skills')
      const skills = []
      if (fs.existsSync(skillsDir)) {
        for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
          if (!entry.isDirectory()) continue
          const skill = { slug: entry.name }
          const metaPath = path.join(skillsDir, entry.name, '_meta.json')
          if (fs.existsSync(metaPath)) {
            try { Object.assign(skill, JSON.parse(fs.readFileSync(metaPath, 'utf-8'))) } catch {}
          }
          const skillMd = path.join(skillsDir, entry.name, 'SKILL.md')
          if (fs.existsSync(skillMd)) {
            const md = fs.readFileSync(skillMd, 'utf-8')
            const descMatch = md.match(/description:\s*"?([^\n"]+)"?/)
            if (descMatch) skill.description = descMatch[1].trim()
            const nameMatch = md.match(/name:\s*(.+)/)
            if (nameMatch) skill.name = nameMatch[1].trim()
          }
          skills.push(skill)
        }
      }

      return { config, skills }
    } catch (e) {
      return { error: e.message }
    }
  })

  ipcMain.handle('openclaw:start', async () => {
    const { spawn } = require('child_process')
    const child = spawn('cmd.exe', ['/c', 'start', '""', 'cmd', '/k', 'wsl -d Ubuntu-22.04 -- openclaw gateway --port 18789'], { detached: true, stdio: 'ignore' })
    child.unref()
    return { success: true }
  })

  ipcMain.handle('openclaw:messages', async () => {
    try {
      const sessDir = path.join(OPENCLAW_DIR, 'agents', 'main', 'sessions')
      if (!fs.existsSync(sessDir)) return { messages: [] }
      const files = fs.readdirSync(sessDir)
        .filter(f => f.endsWith('.jsonl') && !f.includes('deleted'))
        .map(f => ({ name: f, mtime: fs.statSync(path.join(sessDir, f)).mtimeMs }))
        .sort((a, b) => b.mtime - a.mtime)
      const messages = []
      for (const file of files.slice(0, 3)) {
        const lines = fs.readFileSync(path.join(sessDir, file.name), 'utf-8').split('\n')
        let channel = 'unknown'
        for (const line of lines) {
          if (!line.trim()) continue
          try {
            const obj = JSON.parse(line)
            if (obj.type === 'message' && obj.message) {
              const m = obj.message
              const contents = Array.isArray(m.content) ? m.content : [{ type: 'text', text: m.content || '' }]
              const textParts = contents.filter(c => c.type === 'text').map(c => c.text || '')
              let text = textParts.join(' ').replace(/\[\[reply_to_current\]\]\s*/g, '')
              if (m.role === 'user') {
                const chMatch = text.match(/openclaw-(\w+):/)
                if (chMatch) channel = chMatch[1] === 'weixin' ? 'weixin' : chMatch[1]
                text = text.replace(/Conversation info \(untrusted metadata\):[\s\S]*?```\n\n/m, '').trim()
              }
              if (m.stopReason === 'error') {
                text = `[错误] ${m.errorMessage || '请求失败'}`
              }
              if (!text || text.length === 0) continue
              messages.push({
                role: m.role,
                text: text.slice(0, 200),
                channel,
                time: obj.timestamp,
                model: m.model || '',
                sessionId: file.name.replace('.jsonl', '').slice(0, 8)
              })
            }
          } catch {}
        }
      }
      return { messages }
    } catch (e) { return { messages: [], error: e.message } }
  })

  let _chatSessionId = null
  ipcMain.handle('openclaw:chat', async (_, message) => {
    const { spawn } = require('child_process')
    return new Promise((resolve) => {
      let stdout = ''
      const args = ['-d', 'Ubuntu-22.04', '--', 'openclaw', 'agent', '--agent', 'main', '-m', message, '--json']
      if (_chatSessionId) args.splice(7, 0, '--session-id', _chatSessionId)
      const child = spawn('wsl', args, { timeout: 120000 })
      child.stdout.on('data', d => stdout += d.toString())
      child.stderr.on('data', () => {})
      child.on('close', () => {
        try {
          const lines = stdout.trim().split('\n').filter(l => l.startsWith('{'))
          const json = JSON.parse(lines[lines.length - 1])
          const meta = json.result?.meta?.agentMeta || {}
          if (meta.sessionId) _chatSessionId = meta.sessionId
          const payloads = json.result?.payloads || []
          const text = payloads.map(p => p.text || '').join('\n').replace(/\[\[reply_to_current\]\]\s*/g, '').trim()
          resolve({ success: true, text: text || '已收到，无文本回复', model: meta.model || '' })
        } catch {
          const clean = stdout.replace(/wsl:.*\n?/g, '').trim()
          resolve({ success: true, text: clean || '无响应', model: '' })
        }
      })
      child.on('error', (e) => resolve({ success: false, text: e.message }))
    })
  })

  ipcMain.handle('openclaw:stop', async () => {
    const { exec } = require('child_process')
    return new Promise(resolve => {
      exec('wsl -d Ubuntu-22.04 -- openclaw gateway stop', { timeout: 10000 }, () => {
        resolve({ success: true })
      })
    })
  })

  let _wslIpCache = null
  let _wslIpTime = 0
  ipcMain.handle('openclaw:checkAlive', async () => {
    const { execSync } = require('child_process')
    const net = require('net')
    try {
      if (!_wslIpCache || Date.now() - _wslIpTime > 60000) {
        _wslIpCache = execSync('wsl -d Ubuntu-22.04 -- hostname -I', { timeout: 5000, stdio: ['pipe','pipe','ignore'] }).toString().trim().split(/\s+/)[0]
        _wslIpTime = Date.now()
      }
      if (!_wslIpCache) return { alive: false }
      return new Promise(resolve => {
        const sock = net.createConnection({ host: _wslIpCache, port: 18789, timeout: 2000 }, () => {
          sock.destroy()
          resolve({ alive: true })
        })
        sock.on('error', () => resolve({ alive: false }))
        sock.on('timeout', () => { sock.destroy(); resolve({ alive: false }) })
      })
    } catch { return { alive: false } }
  })

  // ─── Hermes Agent ───
  const HERMES_DIR = '\\\\wsl.localhost\\Ubuntu-22.04\\home\\USER\\.hermes'
  const HERMES_API_PORT = 8642
  const HERMES_API_KEY = process.env.HERMES_API_KEY || ''

  let _hermesWslIp = null
  let _hermesWslIpTime = 0
  async function getWslIp() {
    const { execSync } = require('child_process')
    if (!_hermesWslIp || Date.now() - _hermesWslIpTime > 60000) {
      try {
        _hermesWslIp = execSync('wsl -d Ubuntu-22.04 -- hostname -I', { timeout: 5000, stdio: ['pipe','pipe','ignore'] }).toString().trim().split(/\s+/)[0]
        _hermesWslIpTime = Date.now()
      } catch { _hermesWslIp = null }
    }
    return _hermesWslIp
  }

  ipcMain.handle('hermes:checkAlive', async () => {
    try {
      const ip = await getWslIp()
      if (!ip) return { alive: false }
      const http = require('http')
      return new Promise(resolve => {
        const req = http.get(`http://${ip}:${HERMES_API_PORT}/health`, { timeout: 3000 }, res => {
          let body = ''
          res.on('data', d => body += d)
          res.on('end', () => {
            try { resolve({ alive: true, ...JSON.parse(body) }) } catch { resolve({ alive: res.statusCode === 200 }) }
          })
        })
        req.on('error', () => resolve({ alive: false }))
        req.on('timeout', () => { req.destroy(); resolve({ alive: false }) })
      })
    } catch { return { alive: false } }
  })

  ipcMain.handle('hermes:load', async () => {
    try {
      const configPath = path.join(HERMES_DIR, 'config.yaml')
      if (!fs.existsSync(configPath)) return { error: 'not_found' }
      const configRaw = fs.readFileSync(configPath, 'utf-8')
      const lines = configRaw.split('\n')
      const config = { raw: configRaw }
      for (const line of lines) {
        const m = line.match(/^\s*default:\s*(.+)/)
        if (m) { config.defaultModel = m[1].trim(); break }
      }

      const envPath = path.join(HERMES_DIR, '.env')
      if (fs.existsSync(envPath)) {
        const envLines = fs.readFileSync(envPath, 'utf-8').split('\n')
        config.providers = envLines.filter(l => l.includes('API_KEY') || l.includes('TOKEN')).map(l => l.split('=')[0])
      }

      const skillsDir = path.join(HERMES_DIR, 'skills')
      const skills = []
      if (fs.existsSync(skillsDir)) {
        const walk = (dir) => {
          for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            if (!entry.isDirectory()) continue
            const skillMd = path.join(dir, entry.name, 'SKILL.md')
            if (fs.existsSync(skillMd)) {
              const md = fs.readFileSync(skillMd, 'utf-8')
              const skill = { slug: entry.name }
              const nm = md.match(/name:\s*(.+)/); if (nm) skill.name = nm[1].trim()
              const dm = md.match(/description:\s*"?([^\n"]+)"?/); if (dm) skill.description = dm[1].trim()
              skills.push(skill)
            } else {
              walk(path.join(dir, entry.name))
            }
          }
        }
        walk(skillsDir)
      }

      const soulPath = path.join(HERMES_DIR, 'SOUL.md')
      if (fs.existsSync(soulPath)) config.soul = fs.readFileSync(soulPath, 'utf-8').slice(0, 500)

      return { config, skills }
    } catch (e) {
      return { error: e.message }
    }
  })

  ipcMain.handle('hermes:start', async () => {
    const child = spawn('cmd.exe', ['/c', 'start', '""', 'cmd', '/k', 'wsl -d Ubuntu-22.04 -- bash -c "cd ~/.hermes/hermes-agent && source venv/bin/activate && hermes gateway run"'], { detached: true, stdio: 'ignore' })
    child.unref()
    return { success: true }
  })

  ipcMain.handle('hermes:stop', async () => {
    return new Promise(resolve => {
      exec('wsl -d Ubuntu-22.04 -- bash -c "cd ~/.hermes/hermes-agent && source venv/bin/activate && hermes gateway stop"', { timeout: 10000 }, () => {
        resolve({ success: true })
      })
    })
  })

  ipcMain.handle('hermes:chat', async (_, message) => {
    try {
      const ip = await getWslIp()
      if (!ip) return { success: false, text: 'WSL IP 不可用' }
      const http = require('http')
      const postData = JSON.stringify({
        model: 'hermes-agent',
        messages: [{ role: 'user', content: message }],
        stream: false,
      })
      return new Promise(resolve => {
        const req = http.request({
          hostname: ip, port: HERMES_API_PORT, path: '/v1/chat/completions',
          method: 'POST', timeout: 120000,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${HERMES_API_KEY}`,
            'Content-Length': Buffer.byteLength(postData),
          },
        }, res => {
          let body = ''
          res.on('data', d => body += d)
          res.on('end', () => {
            try {
              const json = JSON.parse(body)
              const text = json.choices?.[0]?.message?.content || '无响应'
              const model = json.model || ''
              resolve({ success: true, text, model })
            } catch {
              resolve({ success: true, text: body.slice(0, 500) || '无响应', model: '' })
            }
          })
        })
        req.on('error', e => resolve({ success: false, text: e.message }))
        req.on('timeout', () => { req.destroy(); resolve({ success: false, text: '请求超时' }) })
        req.write(postData)
        req.end()
      })
    } catch (e) {
      return { success: false, text: e.message }
    }
  })

  ipcMain.handle('hermes:messages', async () => {
    try {
      const sessDir = path.join(HERMES_DIR, 'sessions')
      if (!fs.existsSync(sessDir)) return { messages: [] }
      const files = fs.readdirSync(sessDir)
        .filter(f => f.endsWith('.jsonl') && !f.includes('deleted'))
        .map(f => ({ name: f, mtime: fs.statSync(path.join(sessDir, f)).mtimeMs }))
        .sort((a, b) => b.mtime - a.mtime)
      const messages = []
      for (const file of files.slice(0, 3)) {
        const lines = fs.readFileSync(path.join(sessDir, file.name), 'utf-8').split('\n')
        for (const line of lines) {
          if (!line.trim()) continue
          try {
            const obj = JSON.parse(line)
            if (obj.type === 'message' && obj.message) {
              const m = obj.message
              const contents = Array.isArray(m.content) ? m.content : [{ type: 'text', text: m.content || '' }]
              const textParts = contents.filter(c => c.type === 'text').map(c => c.text || '')
              let text = textParts.join(' ').trim()
              if (m.stopReason === 'error') text = `[错误] ${m.errorMessage || '请求失败'}`
              if (!text || text.length === 0) continue
              messages.push({
                role: m.role,
                text: text.slice(0, 200),
                time: obj.timestamp,
                model: m.model || '',
                sessionId: file.name.replace('.jsonl', '').slice(0, 8)
              })
            }
          } catch {}
        }
      }
      return { messages }
    } catch (e) { return { messages: [], error: e.message } }
  })

  const FENGSHUI_DIR = path.join(__dirname, '..', 'secondhand', 'fengshui')

  ipcMain.handle('fengshui:loadImages', () => {
    if (!fs.existsSync(FENGSHUI_DIR)) fs.mkdirSync(FENGSHUI_DIR, { recursive: true })
    const result = {}
    const nameMap = { qimen: ['qimen'], ziwei: ['ziwei', 'fengshui'] }
    for (const name of ['qimen', 'ziwei']) {
      let found = false
      for (const alias of nameMap[name]) {
        if (found) break
        for (const ext of ['.png', '.jpg', '.jpeg', '.webp']) {
          const filePath = path.join(FENGSHUI_DIR, alias + ext)
          if (fs.existsSync(filePath)) {
            const data = fs.readFileSync(filePath)
            result[name] = `data:image/${ext.slice(1)};base64,${data.toString('base64')}`
            found = true
            break
          }
        }
      }
    }
    return result
  })

  const FENGSHUI_NOTES_FILE = path.join(FENGSHUI_DIR, 'notes.json')

  ipcMain.handle('fengshui:loadNotes', () => {
    if (!fs.existsSync(FENGSHUI_DIR)) fs.mkdirSync(FENGSHUI_DIR, { recursive: true })
    if (!fs.existsSync(FENGSHUI_NOTES_FILE)) return { general: '', qimen: '', ziwei: '' }
    try { return JSON.parse(fs.readFileSync(FENGSHUI_NOTES_FILE, 'utf-8')) } catch { return { general: '', qimen: '', ziwei: '' } }
  })

  ipcMain.handle('fengshui:saveNotes', (_, notes) => {
    if (!fs.existsSync(FENGSHUI_DIR)) fs.mkdirSync(FENGSHUI_DIR, { recursive: true })
    fs.writeFileSync(FENGSHUI_NOTES_FILE, JSON.stringify(notes, null, 2), 'utf-8')
    return true
  })

  ipcMain.handle('notification:show', (_, title, body) => {
    if (Notification.isSupported()) {
      const n = new Notification({ title, body, silent: true })
      n.show()
      n.on('click', () => { win.show(); win.focus() })
    }
    return true
  })

  ipcMain.handle('shell:openExternal', async (_, url) => {
    try {
      await shell.openExternal(url)
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  })

  ipcMain.handle('shell:openPath', async (_, filePath) => {
    try {
      const resolvedPath = path.isAbsolute(filePath)
        ? filePath
        : path.join(__dirname, '..', filePath)
      const result = await shell.openPath(resolvedPath)
      return { success: result === '', error: result }
    } catch (error) {
      return { success: false, error: error.message }
    }
  })

  ipcMain.handle('quant:start', async (_, cmd, cwd) => {
    console.log('[Quant Main] start called, cmd:', cmd, 'cwd:', cwd)
    if (quantProcess) return { success: true, msg: '已在运行' }
    try {
      const isWin = process.platform === 'win32'
      quantProcess = spawn(isWin ? 'cmd' : 'sh', [isWin ? '/c' : '-c', cmd], {
        cwd: cwd || undefined,
        stdio: 'pipe',
        detached: false,
      })
      let lastError = ''
      quantProcess.stdout.on('data', d => { console.log('[Quant stdout]', d.toString().slice(-200)) })
      quantProcess.stderr.on('data', d => { lastError = d.toString().slice(-500); console.log('[Quant stderr]', lastError) })
      quantProcess.on('close', (code) => { console.log('[Quant] closed, code:', code); quantProcess = null })
      quantProcess.on('error', (err) => { console.log('[Quant] error:', err.message); quantProcess = null })
      await new Promise(r => setTimeout(r, 1500))
      if (!quantProcess) return { success: false, msg: lastError || '启动失败' }
      return { success: true, msg: '已启动' }
    } catch (e) {
      quantProcess = null
      return { success: false, msg: e.message }
    }
  })

  ipcMain.handle('quant:stop', async () => {
    if (!quantProcess) return { success: true }
    try {
      if (process.platform === 'win32') {
        exec(`taskkill /pid ${quantProcess.pid} /T /F`)
      } else {
        quantProcess.kill('SIGTERM')
      }
      quantProcess = null
      return { success: true }
    } catch (e) {
      return { success: false, msg: e.message }
    }
  })

  ipcMain.handle('quant:status', () => {
    return { running: !!quantProcess }
  })

  // ── Knowledge Base ──
  const KNOWLEDGE_DIR = path.join(__dirname, '..', 'secondhand', 'knowledge')
  const KNOWLEDGE_FILE = path.join(KNOWLEDGE_DIR, 'knowledge.json')

  ipcMain.handle('knowledge:load', () => {
    try {
      if (!fs.existsSync(KNOWLEDGE_DIR)) fs.mkdirSync(KNOWLEDGE_DIR, { recursive: true })
      if (!fs.existsSync(KNOWLEDGE_FILE)) return { entries: [] }
      return JSON.parse(fs.readFileSync(KNOWLEDGE_FILE, 'utf-8'))
    } catch (e) { return { entries: [], error: e.message } }
  })

  ipcMain.handle('knowledge:save', (_, data) => {
    try {
      if (!fs.existsSync(KNOWLEDGE_DIR)) fs.mkdirSync(KNOWLEDGE_DIR, { recursive: true })
      fs.writeFileSync(KNOWLEDGE_FILE, JSON.stringify(data, null, 2), 'utf-8')
      return { success: true }
    } catch (e) { return { success: false, error: e.message } }
  })
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (quantProcess) {
    try {
      if (process.platform === 'win32') exec(`taskkill /pid ${quantProcess.pid} /T /F`)
      else quantProcess.kill('SIGTERM')
    } catch {}
    quantProcess = null
  }
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
