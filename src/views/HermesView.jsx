import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Cpu, Wifi, WifiOff, MessageSquare, Zap, RefreshCw, ExternalLink, Shield, TrendingUp, Search, Brain, Wrench, Play, Square, Terminal, Send, Loader2, Heart } from 'lucide-react'

const SKILL_ICONS = {
  'a-stock-analysis': { icon: TrendingUp, color: '#ef4444', bg: '#fef2f2' },
  'deep-research-pro': { icon: Search, color: '#3b82f6', bg: '#eff6ff' },
  'ddg-web-search': { icon: Search, color: '#10b981', bg: '#ecfdf5' },
  'self-improving-agent': { icon: Brain, color: '#8b5cf6', bg: '#f5f3ff' },
  'vc-thesis-researcher': { icon: Search, color: '#f59e0b', bg: '#fffbeb' },
  'clawtalk': { icon: MessageSquare, color: '#06b6d4', bg: '#ecfeff' },
}

function StatusDot({ alive }) {
  return (
    <span className="relative flex h-2.5 w-2.5 shrink-0">
      {alive && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />}
      <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${alive ? 'bg-violet-500' : 'bg-slate-300'}`} />
    </span>
  )
}

function InfoCard({ icon: Icon, iconColor, iconBg, title, subtitle, right }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 transition-colors">
      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
        style={{ backgroundColor: iconBg }}>
        <Icon size={18} style={{ color: iconColor }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-[13px] text-[#1a3040] truncate">{title}</div>
        {subtitle && <div className="text-[11px] text-gray-500 truncate">{subtitle}</div>}
      </div>
      {right}
    </div>
  )
}

export default function HermesView() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [gatewayAlive, setGatewayAlive] = useState(false)
  const [actionMsg, setActionMsg] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [messages, setMessages] = useState([])
  const [msgFilter, setMsgFilter] = useState('today')
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState([])
  const [chatSending, setChatSending] = useState(false)
  const chatEndRef = useRef(null)
  const pollRef = useRef(null)

  const checkAlive = useCallback(async () => {
    if (window.electronAPI?.hermesCheckAlive) {
      const r = await window.electronAPI.hermesCheckAlive()
      setGatewayAlive(r.alive)
      return r.alive
    }
    return false
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    if (window.electronAPI?.hermesLoad) {
      const result = await window.electronAPI.hermesLoad()
      if (!result.error) setData(result)
      else setData(null)
    }
    await checkAlive()
    setLoading(false)
  }, [checkAlive])

  useEffect(() => { load() }, [load])

  const loadMessages = useCallback(async () => {
    if (window.electronAPI?.hermesMessages) {
      const r = await window.electronAPI.hermesMessages()
      if (r.messages) setMessages(r.messages)
    }
  }, [])

  useEffect(() => {
    pollRef.current = setInterval(() => { checkAlive(); loadMessages() }, 8000)
    return () => clearInterval(pollRef.current)
  }, [checkAlive, loadMessages])

  useEffect(() => { if (data) loadMessages() }, [data, loadMessages])

  const sendChat = useCallback(async () => {
    const text = chatInput.trim()
    if (!text || chatSending) return
    setChatInput('')
    setChatMessages(prev => [...prev, { role: 'user', text, time: new Date().toISOString() }])
    setChatSending(true)
    try {
      const r = await window.electronAPI.hermesChat(text)
      setChatMessages(prev => [...prev, { role: 'assistant', text: r.text || '无响应', model: r.model || '', time: new Date().toISOString() }])
    } catch (e) {
      setChatMessages(prev => [...prev, { role: 'assistant', text: `[错误] ${e.message}`, time: new Date().toISOString() }])
    }
    setChatSending(false)
    loadMessages()
  }, [chatInput, chatSending, loadMessages])

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [chatMessages])

  const openLink = (url) => {
    if (window.electronAPI?.openExternal) window.electronAPI.openExternal(url)
    else window.open(url, '_blank')
  }

  const handleStart = async () => {
    setActionLoading(true)
    setActionMsg('已打开终端，等待 Gateway 上线...')
    await window.electronAPI.hermesStart()
    let tries = 0
    const poll = setInterval(async () => {
      tries++
      const alive = await checkAlive()
      if (alive) {
        clearInterval(poll)
        setActionMsg('')
        setActionLoading(false)
        await load()
      } else if (tries > 20) {
        clearInterval(poll)
        setActionMsg('启动超时，请手动检查')
        setActionLoading(false)
      }
    }, 2000)
  }

  const handleStop = async () => {
    setActionLoading(true)
    setActionMsg('正在停止 Hermes...')
    await window.electronAPI.hermesStop()
    await new Promise(r => setTimeout(r, 1500))
    await checkAlive()
    setActionMsg('')
    setActionLoading(false)
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-[#f8f6ff] via-white to-[#f0f0f8]">
        <RefreshCw size={24} className="animate-spin text-violet-500" />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="h-full flex flex-col bg-gradient-to-br from-[#f8f6ff] via-white to-[#f0f0f8]">
        <div className="relative flex items-center px-6 py-4 bg-white/90 border-b border-[#e4e0f0]">
          <Heart size={20} className="text-violet-500 mr-2.5" />
          <h1 className="text-lg font-bold text-[#1a3040]">Hermes</h1>
          <span className="text-xs text-[#8a90b0] ml-3">Hermes AI Agent 控制台</span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-violet-50 flex items-center justify-center">
            <Heart size={40} className="text-violet-200" />
          </div>
          <div className="text-center">
            <p className="text-sm text-slate-500 mb-1">Hermes 未连接</p>
            <p className="text-[11px] text-slate-400">WSL 可能未启动或配置不存在</p>
          </div>
          {actionMsg && (
            <div className="flex items-center gap-2 text-[12px] text-violet-500">
              {actionLoading && <RefreshCw size={12} className="animate-spin" />}
              {actionMsg}
            </div>
          )}
          <div className="flex items-center gap-3">
            <button onClick={handleStart} disabled={actionLoading}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-[12px] font-medium transition-colors disabled:opacity-50">
              <Terminal size={14} /> 启动 Hermes
            </button>
            <button onClick={load} disabled={actionLoading}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-slate-600 text-[12px] font-medium transition-colors disabled:opacity-50">
              <RefreshCw size={14} /> 刷新
            </button>
          </div>
        </div>
      </div>
    )
  }

  const config = data.config || {}
  const skills = data.skills || []
  const defaultModel = config.defaultModel || 'unknown'
  const providers = config.providers || []

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-[#f8f6ff] via-[#fafbfc] to-[#f0f0f8]">
      {/* Header */}
      <div className="relative flex items-center px-6 py-4 bg-white/90 border-b border-[#e4e0f0]">
        <div className="absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-violet-500/20 via-violet-500/10 to-transparent" />
        <Heart size={20} className="text-violet-500 mr-2.5" />
        <h1 className="text-lg font-bold text-[#1a3040]">Hermes</h1>
        <span className="text-xs text-[#8a90b0] ml-3">Hermes AI Agent 控制台</span>
        <div className="ml-auto flex items-center gap-3">
          {actionMsg && (
            <span className="text-[11px] text-violet-500 flex items-center gap-1">
              {actionLoading && <RefreshCw size={10} className="animate-spin" />}
              {actionMsg}
            </span>
          )}
          <div className="flex items-center gap-1.5">
            <StatusDot alive={gatewayAlive} />
            <span className={`text-[11px] font-medium ${gatewayAlive ? 'text-violet-600' : 'text-slate-400'}`}>
              {gatewayAlive ? '运行中' : '未连接'}
            </span>
          </div>
          {gatewayAlive ? (
            <button onClick={handleStop} disabled={actionLoading}
              className="h-7 px-2.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 text-[11px] font-medium flex items-center gap-1 transition-colors disabled:opacity-50">
              <Square size={11} /> 停止
            </button>
          ) : (
            <button onClick={handleStart} disabled={actionLoading}
              className="h-7 px-2.5 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-600 text-[11px] font-medium flex items-center gap-1 transition-colors disabled:opacity-50">
              <Play size={11} /> 启动
            </button>
          )}
          <button onClick={load}
            className="w-8 h-8 rounded-xl hover:bg-gray-100 flex items-center justify-center text-[#9a98b0] transition-colors">
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 gap-5">

          {/* Gateway */}
          <div className="panel-card p-5">
            <h2 className="text-sm font-bold text-[#1a3040] mb-3 flex items-center gap-2">
              {gatewayAlive ? <Wifi size={16} className="text-violet-500" /> : <WifiOff size={16} className="text-slate-400" />}
              API 服务状态
            </h2>
            <div className="space-y-2 text-[12px]">
              <div className="flex justify-between py-1.5 px-3 rounded-lg bg-gray-50">
                <span className="text-gray-500">端口</span>
                <span className="font-mono font-semibold text-[#1a3040]">8642</span>
              </div>
              <div className="flex justify-between py-1.5 px-3 rounded-lg bg-gray-50">
                <span className="text-gray-500">协议</span>
                <span className="font-semibold text-[#1a3040]">OpenAI 兼容</span>
              </div>
              <div className="flex justify-between py-1.5 px-3 rounded-lg bg-gray-50">
                <span className="text-gray-500">认证</span>
                <span className="font-semibold text-[#1a3040]">Bearer Token</span>
              </div>
              <div className="flex justify-between py-1.5 px-3 rounded-lg bg-gray-50">
                <span className="text-gray-500">引擎</span>
                <span className="font-semibold text-[#1a3040]">Hermes v0.10</span>
              </div>
            </div>
          </div>

          {/* Models */}
          <div className="panel-card p-5">
            <h2 className="text-sm font-bold text-[#1a3040] mb-3 flex items-center gap-2">
              <Cpu size={16} className="text-violet-500" />
              模型 & 密钥
            </h2>
            <div className="space-y-2">
              <div className="py-2 px-3 rounded-lg bg-violet-50 border border-violet-100">
                <div className="text-[10px] text-violet-400 mb-0.5">默认模型</div>
                <div className="text-[12px] font-semibold text-violet-700 font-mono">{defaultModel.split('/').pop()}</div>
              </div>
              {providers.map(p => (
                <div key={p} className="flex justify-between items-center py-1.5 px-3 rounded-lg bg-gray-50 text-[12px]">
                  <span className="text-gray-500 truncate font-mono">{p}</span>
                  <Shield size={12} className="text-emerald-400 shrink-0" />
                </div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div className="panel-card p-5 col-span-2">
            <h2 className="text-sm font-bold text-[#1a3040] mb-3 flex items-center gap-2">
              <Zap size={16} className="text-amber-500" />
              已安装技能
              <span className="text-[10px] text-[#9ab0a8] font-normal ml-1">{skills.length} 个</span>
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {skills.map(skill => {
                const meta = SKILL_ICONS[skill.slug] || { icon: Wrench, color: '#6b7280', bg: '#f3f4f6' }
                return (
                  <InfoCard key={skill.slug}
                    icon={meta.icon} iconColor={meta.color} iconBg={meta.bg}
                    title={skill.name || skill.slug}
                    subtitle={skill.description ? (skill.description.length > 60 ? skill.description.slice(0, 60) + '...' : skill.description) : '-'}
                  />
                )
              })}
            </div>
          </div>

          {/* Chat Log */}
          <div className="panel-card p-5 col-span-2">
            <h2 className="text-sm font-bold text-[#1a3040] mb-3 flex items-center gap-2">
              <MessageSquare size={16} className="text-violet-500" />
              对话记录
              <div className="flex items-center gap-1 ml-3">
                {[['today','今天'],['3d','近3天'],['all','全部']].map(([k,l]) => (
                  <button key={k} onClick={() => setMsgFilter(k)}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                      msgFilter === k ? 'bg-violet-100 text-violet-700' : 'text-[#9ab0a8] hover:bg-gray-100'
                    }`}>{l}</button>
                ))}
              </div>
              <button onClick={loadMessages} className="ml-auto text-[#9a98b0] hover:text-violet-500">
                <RefreshCw size={12} />
              </button>
            </h2>
            {(() => {
              const now = new Date()
              const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
              const threeDaysAgo = todayStart - 2 * 86400000
              const filtered = messages.filter(msg => {
                if (msgFilter === 'all') return true
                const t = new Date(msg.time).getTime()
                return msgFilter === 'today' ? t >= todayStart : t >= threeDaysAgo
              })
              return filtered.length === 0 ? (
                <div className="text-center py-6 text-[11px] text-slate-400">暂无对话记录</div>
              ) : (
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {filtered.map((msg, i) => {
                    const isUser = msg.role === 'user'
                    const d = new Date(msg.time)
                    const isToday = d.toDateString() === now.toDateString()
                    const time = isToday
                      ? d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                      : d.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' }) + ' ' + d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
                    const isError = msg.text?.startsWith('[错误]')
                    return (
                      <div key={i} className={`px-3 py-2.5 rounded-xl text-[12px] ${
                        isError ? 'bg-red-50/80 border border-red-100' :
                        isUser ? 'bg-blue-50/60' : 'bg-violet-50/60'
                      }`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: isUser ? '#3b82f6' : '#8b5cf6' }} />
                          <span className="text-[10px] font-bold" style={{ color: isUser ? '#3b82f6' : '#8b5cf6' }}>
                            {isUser ? '用户' : '☤ Hermes'}
                          </span>
                          {msg.model && <span className="text-[9px] text-slate-400 font-mono">{msg.model.split('/').pop()}</span>}
                          <span className="text-[10px] text-slate-400 font-mono ml-auto">{time}</span>
                        </div>
                        <div className={`text-[12px] leading-relaxed ${isError ? 'text-red-500' : 'text-[#1a3040]'}`}>
                          {msg.text}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )
            })()}
          </div>

          {/* Live Chat */}
          <div className="panel-card p-5 col-span-2">
            <h2 className="text-sm font-bold text-[#1a3040] mb-3 flex items-center gap-2">
              <Send size={16} className="text-violet-500" />
              直接对话
              {chatSending && <Loader2 size={12} className="animate-spin text-violet-400 ml-1" />}
              {!gatewayAlive && <span className="text-[10px] text-red-400 ml-2">API Server 未运行</span>}
            </h2>
            <div className="bg-[#faf8ff] rounded-xl border border-[#e4e0f0] mb-3 max-h-[350px] overflow-y-auto">
              {chatMessages.length === 0 ? (
                <div className="text-center py-8 text-[11px] text-slate-400">发送消息开始对话...</div>
              ) : (
                <div className="p-3 space-y-3">
                  {chatMessages.map((msg, i) => {
                    const isUser = msg.role === 'user'
                    const time = new Date(msg.time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
                    return (
                      <div key={i} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-[12px] leading-relaxed ${
                          isUser ? 'bg-violet-500 text-white rounded-br-md' : 'bg-white border border-[#e4e0f0] text-[#1a3040] rounded-bl-md'
                        }`}>
                          {!isUser && <div className="text-[10px] text-violet-500 font-bold mb-1">☤ Hermes {msg.model && <span className="text-slate-400 font-mono font-normal">{msg.model.split('/').pop()}</span>}</div>}
                          <div className="whitespace-pre-wrap">{msg.text}</div>
                          <div className={`text-[9px] mt-1 ${isUser ? 'text-violet-200' : 'text-slate-400'} text-right`}>{time}</div>
                        </div>
                      </div>
                    )
                  })}
                  <div ref={chatEndRef} />
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <input
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendChat()}
                placeholder={gatewayAlive ? '给 Hermes 发消息...' : 'API Server 未运行，请先启动'}
                disabled={!gatewayAlive || chatSending}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#e4e0f0] bg-white text-[12px] text-[#1a3040] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 disabled:opacity-50"
              />
              <button
                onClick={sendChat}
                disabled={!gatewayAlive || chatSending || !chatInput.trim()}
                className="px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-[12px] font-medium flex items-center gap-1.5 transition-colors disabled:opacity-40"
              >
                {chatSending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                发送
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
