import React, { useState, useEffect, useCallback, useRef } from 'react'
import { BarChart3, ExternalLink, RefreshCw, Play, Square, Terminal, Settings } from 'lucide-react'

const QUANT_URL = 'http://127.0.0.1:5000'
const DEFAULT_CMD = 'python app.py'
const DEFAULT_CWD = 'E:\\Github项目\\MultiFactorML\\dashboard'
const LS_KEY = 'quant_server_config'

function loadConfig() {
  try {
    const s = localStorage.getItem(LS_KEY)
    if (s) {
      const c = JSON.parse(s)
      return { cmd: c.cmd || DEFAULT_CMD, cwd: c.cwd || DEFAULT_CWD }
    }
  } catch {}
  return { cmd: DEFAULT_CMD, cwd: DEFAULT_CWD }
}

export default function QuantView() {
  const [key, setKey] = useState(0)
  const [iframeLoading, setIframeLoading] = useState(false)
  const [serverRunning, setServerRunning] = useState(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')
  const [showConfig, setShowConfig] = useState(false)
  const [cmd, setCmd] = useState(() => loadConfig().cmd)
  const [cwd, setCwd] = useState(() => loadConfig().cwd)
  const isElectron = !!window.electronAPI?.quantStart
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    if (isElectron) {
      window.electronAPI.quantStatus().then(r => {
        if (mountedRef.current && r.running) {
          setServerRunning(true)
          setIframeLoading(true)
          setKey(k => k + 1)
        }
      })
    }
    return () => {
      mountedRef.current = false
    }
  }, [isElectron])

  const handleStart = useCallback(async () => {
    if (!isElectron) { setError('请在 Electron 环境下运行'); return }
    setStarting(true)
    setError('')
    localStorage.setItem(LS_KEY, JSON.stringify({ cmd, cwd }))
    console.log('[Quant] Starting:', cmd, 'cwd:', cwd)
    const res = await window.electronAPI.quantStart(cmd, cwd || undefined)
    console.log('[Quant] Result:', res)
    if (mountedRef.current) {
      setStarting(false)
      if (res.success) {
        setServerRunning(true)
        setIframeLoading(true)
        setKey(k => k + 1)
      } else {
        setError(res.msg || '启动失败')
      }
    }
  }, [isElectron, cmd, cwd])

  const handleStop = useCallback(async () => {
    if (!isElectron) return
    await window.electronAPI.quantStop()
    if (mountedRef.current) {
      setServerRunning(false)
      setIframeLoading(false)
    }
  }, [isElectron])

  const openExternal = () => {
    if (window.electronAPI?.openExternal) window.electronAPI.openExternal(QUANT_URL)
    else window.open(QUANT_URL, '_blank')
  }

  return (
    <div className="h-full flex flex-col bg-[#f6f8fa]">
      <div className="flex items-center px-6 py-3 bg-white/90 border-b border-[#e4ece8] shrink-0">
        <BarChart3 size={18} className="text-violet-500 mr-2" />
        <h1 className="text-[15px] font-bold text-[#1a3040]">量化面板</h1>
        <span className="text-[11px] text-[#8aa09a] ml-3">MultiFactorML 信号仪表盘</span>
        <div className="ml-auto flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${serverRunning ? 'bg-emerald-400' : 'bg-gray-300'}`} />
          <span className="text-[10px] text-[#8aa09a]">{serverRunning ? '运行中' : '已停止'}</span>

          {serverRunning ? (
            <button onClick={handleStop}
              className="h-7 px-2.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 text-[11px] flex items-center gap-1 font-medium transition-colors">
              <Square size={11} /> 停止
            </button>
          ) : (
            <button onClick={handleStart} disabled={starting}
              className="h-7 px-2.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 text-[11px] flex items-center gap-1 font-medium transition-colors disabled:opacity-50">
              {starting ? <RefreshCw size={11} className="animate-spin" /> : <Play size={11} />}
              {starting ? '启动中...' : '启动服务'}
            </button>
          )}

          <button onClick={() => setShowConfig(!showConfig)}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${showConfig ? 'bg-violet-50 text-violet-500' : 'hover:bg-gray-100 text-[#9ab0a8]'}`}>
            <Settings size={13} />
          </button>

          {serverRunning && (
            <>
              <button onClick={() => { setIframeLoading(true); setKey(k => k + 1) }}
                className="w-7 h-7 rounded-lg hover:bg-gray-100 flex items-center justify-center text-[#9ab0a8]">
                <RefreshCw size={13} />
              </button>
              <button onClick={openExternal}
                className="h-7 px-2.5 rounded-lg hover:bg-gray-100 text-[#9ab0a8] text-[11px] flex items-center gap-1">
                <ExternalLink size={12} /> 新窗口
              </button>
            </>
          )}
        </div>
      </div>

      {showConfig && (
        <div className="px-6 py-3 bg-white/80 border-b border-[#e4ece8] flex items-center gap-3">
          <Terminal size={13} className="text-[#8aa09a] shrink-0" />
          <div className="flex-1 flex items-center gap-2">
            <input value={cmd} onChange={e => setCmd(e.target.value)} placeholder="启动命令，如 python app.py"
              className="flex-1 h-7 px-2.5 rounded-lg border border-[#e4ece8] bg-[#fbfcfc] text-xs text-[#1a3040] outline-none placeholder-[#b0c0ba]" />
            <input value={cwd} onChange={e => setCwd(e.target.value)} placeholder="工作目录（可选）"
              className="w-48 h-7 px-2.5 rounded-lg border border-[#e4ece8] bg-[#fbfcfc] text-xs text-[#1a3040] outline-none placeholder-[#b0c0ba]" />
          </div>
        </div>
      )}

      {error && (
        <div className="px-6 py-2 bg-red-50 border-b border-red-100 text-xs text-red-500">{error}</div>
      )}

      <div className="flex-1 relative">
        {serverRunning ? (
          <>
            {iframeLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
                <RefreshCw size={20} className="animate-spin text-violet-400" />
              </div>
            )}
            <iframe
              key={key}
              src={QUANT_URL}
              className="w-full h-full border-0"
              onLoad={() => setIframeLoading(false)}
              onError={() => setIframeLoading(false)}
            />
          </>
        ) : (
          <div className="flex-1 h-full flex flex-col items-center justify-center text-[#9fb2ad] gap-4">
            <div className="w-16 h-16 rounded-2xl bg-violet-50 flex items-center justify-center">
              <BarChart3 size={28} className="text-violet-300" />
            </div>
            <div className="text-center">
              <div className="text-sm font-medium text-[#1a3040]">量化仪表盘</div>
              <div className="text-xs mt-1 text-[#b0c0ba]">点击上方「启动服务」运行 Flask 服务后自动加载</div>
              <div className="text-xs mt-0.5 text-[#b0c0ba]">点击 ⚙ 配置启动命令和工作目录</div>
              <div className="text-[10px] mt-3 text-gray-300">
                Electron: {isElectron ? '✓' : '✗'} | CMD: {cmd} | CWD: {cwd || '(空)'}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
