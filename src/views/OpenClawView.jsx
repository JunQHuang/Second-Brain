import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Bot, Cpu, Wifi, WifiOff, MessageSquare, Zap, RefreshCw, ExternalLink, Globe, Shield, TrendingUp, Search, Brain, Wrench, Play, Square, Terminal, Send, Loader2 } from 'lucide-react'

const SKILL_ICONS = {
  'a-stock-analysis': { icon: TrendingUp, color: '#ef4444', bg: '#fef2f2' },
  'deep-research-pro': { icon: Search, color: '#3b82f6', bg: '#eff6ff' },
  'ddg-web-search': { icon: Globe, color: '#10b981', bg: '#ecfdf5' },
  'self-improving-agent': { icon: Brain, color: '#8b5cf6', bg: '#f5f3ff' },
  'vc-thesis-researcher': { icon: Search, color: '#f59e0b', bg: '#fffbeb' },
  'clawtalk': { icon: MessageSquare, color: '#06b6d4', bg: '#ecfeff' },
}

const CHANNEL_META = {
  discord: { label: 'Discord', color: '#5865F2', bg: '#eef0ff' },
  'openclaw-weixin': { label: '微信', color: '#07c160', bg: '#ecfdf5' },
}

function StatusDot({ alive }) {
  return (
    <span className="relative flex h-2.5 w-2.5 shrink-0">
      {alive && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />}
      <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${alive ? 'bg-emerald-500' : 'bg-slate-300'}`} />
    </span>
  )
}

function InfoCard({ icon: Icon, iconColor, iconBg, title, subtitle, right, onClick }) {
  return (
    <div onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 transition-colors ${onClick ? 'hover:bg-gray-100 cursor-pointer group' : ''}`}>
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

export default function OpenClawView() {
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
    if (window.electronAPI?.openclawCheckAlive) {
      const r = await window.electronAPI.openclawCheckAlive()
      setGatewayAlive(r.alive)
      return r.alive
    }
    return false
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    if (window.electronAPI?.openclawLoad) {
      const result = await window.electronAPI.openclawLoad()
      if (!result.error) setData(result)
      else setData(null)
    }
    await checkAlive()
    setLoading(false)
  }, [checkAlive])

  useEffect(() => { load() }, [load])

  const loadMessages = useCallback(async () => {
    if (window.electronAPI?.openclawMessages) {
      const r = await window.electronAPI.openclawMessages()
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
      const r = await window.electronAPI.openclawChat(text)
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

  const handleStartClaw = async () => {
    setActionLoading(true)
    setActionMsg('已打开终端，等待 Gateway 上线...')
    await window.electronAPI.openclawStart()
    let tries = 0
    const poll = setInterval(async () => {
      tries++
      const alive = await checkAlive()
      if (alive) {
        clearInterval(poll)
        setActionMsg('')
        setActionLoading(false)
        await load()
      } else if (tries > 15) {
        clearInterval(poll)
        setActionMsg('启动超时，请手动检查')
        setActionLoading(false)
      }
    }, 2000)
  }

  const handleStopClaw = async () => {
    setActionLoading(true)
    setActionMsg('正在停止 OpenClaw...')
    await window.electronAPI.openclawStop()
    await new Promise(r => setTimeout(r, 1500))
    await checkAlive()
    setActionMsg('')
    setActionLoading(false)
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-[#f6f8fa] via-white to-[#f0f4f8]">
        <RefreshCw size={24} className="animate-spin text-[#4a8a9a]" />
      </div>
    )
  }

  // Not connected - show control panel
  if (!data) {
    return (
      <div className="h-full flex flex-col bg-gradient-to-br from-[#f6f8fa] via-white to-[#f0f4f8]">
        <div className="relative flex items-center px-6 py-4 bg-white/90 border-b border-[#e4ece8]">
          <Bot size={20} className="text-[#ef4444] mr-2.5" />
          <h1 className="text-lg font-bold text-[#1a3040]">小龙虾</h1>
          <span className="text-xs text-[#8aa09a] ml-3">OpenClaw AI Agent 控制台</span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center">
            <Bot size={40} className="text-slate-300" />
          </div>
          <div className="text-center">
            <p className="text-sm text-slate-500 mb-1">OpenClaw 未连接</p>
            <p className="text-[11px] text-slate-400">WSL 可能未启动或路径不存在</p>
          </div>
          {actionMsg && (
            <div className="flex items-center gap-2 text-[12px] text-[#4a8a9a]">
              {actionLoading && <RefreshCw size={12} className="animate-spin" />}
              {actionMsg}
            </div>
          )}
          <div className="flex items-center gap-3">
            <button onClick={handleStartClaw} disabled={actionLoading}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ef4444] hover:bg-[#dc2626] text-white text-[12px] font-medium transition-colors disabled:opacity-50">
              <Terminal size={14} /> 启动小龙虾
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

  const config = data.config
  const skills = data.skills || []
  const gateway = config.gateway || {}
  const channels = config.plugins?.entries || {}
  const models = config.agents?.defaults?.models || {}
  const primaryModel = config.agents?.defaults?.model?.primary || 'unknown'

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-[#f6f8fa] via-[#fafbfc] to-[#f0f4f8]">
      {/* Header */}
      <div className="relative flex items-center px-6 py-4 bg-white/90 border-b border-[#e4ece8]">
        <div className="absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-[#ef4444]/20 via-[#ef4444]/10 to-transparent" />
        <Bot size={20} className="text-[#ef4444] mr-2.5" />
        <h1 className="text-lg font-bold text-[#1a3040]">小龙虾</h1>
        <span className="text-xs text-[#8aa09a] ml-3">OpenClaw AI Agent 控制台</span>
        <div className="ml-auto flex items-center gap-3">
          {actionMsg && (
            <span className="text-[11px] text-[#4a8a9a] flex items-center gap-1">
              {actionLoading && <RefreshCw size={10} className="animate-spin" />}
              {actionMsg}
            </span>
          )}
          <div className="flex items-center gap-1.5">
            <StatusDot alive={gatewayAlive} />
            <span className={`text-[11px] font-medium ${gatewayAlive ? 'text-emerald-600' : 'text-slate-400'}`}>
              {gatewayAlive ? '运行中' : '未连接'}
            </span>
          </div>
          {gatewayAlive ? (
            <button onClick={handleStopClaw} disabled={actionLoading}
              className="h-7 px-2.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 text-[11px] font-medium flex items-center gap-1 transition-colors disabled:opacity-50">
              <Square size={11} /> 停止
            </button>
          ) : (
            <button onClick={handleStartClaw} disabled={actionLoading}
              className="h-7 px-2.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 text-[11px] font-medium flex items-center gap-1 transition-colors disabled:opacity-50">
              <Play size={11} /> 启动
            </button>
          )}
          <button onClick={load}
            className="w-8 h-8 rounded-xl hover:bg-gray-100 flex items-center justify-center text-[#9ab0a8] transition-colors">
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
              {gatewayAlive ? <Wifi size={16} className="text-emerald-500" /> : <WifiOff size={16} className="text-slate-400" />}
              网关状态
            </h2>
            <div className="space-y-2 text-[12px]">
              <div className="flex justify-between py-1.5 px-3 rounded-lg bg-gray-50">
                <span className="text-gray-500">端口</span>
                <span className="font-mono font-semibold text-[#1a3040]">{gateway.port || 18789}</span>
              </div>
              <div className="flex justify-between py-1.5 px-3 rounded-lg bg-gray-50">
                <span className="text-gray-500">模式</span>
                <span className="font-semibold text-[#1a3040]">{gateway.mode || 'local'}</span>
              </div>
              <div className="flex justify-between py-1.5 px-3 rounded-lg bg-gray-50">
                <span className="text-gray-500">认证</span>
                <span className="font-semibold text-[#1a3040]">{gateway.auth?.mode || 'none'}</span>
              </div>
              <div className="flex justify-between py-1.5 px-3 rounded-lg bg-gray-50">
                <span className="text-gray-500">版本</span>
                <span className="font-mono font-semibold text-[#1a3040]">{config.meta?.lastTouchedVersion || '-'}</span>
              </div>
            </div>
            {gatewayAlive && (
              <button onClick={() => openLink(`http://127.0.0.1:${gateway.port || 18789}`)}
                className="mt-3 w-full text-[11px] text-[#4a8a9a] hover:text-[#3a7a8a] font-medium py-2 rounded-lg hover:bg-[#eef4f6] transition-colors flex items-center justify-center gap-1">
                <ExternalLink size={11} /> 打开 Gateway
              </button>
            )}
          </div>

          {/* Models */}
          <div className="panel-card p-5">
            <h2 className="text-sm font-bold text-[#1a3040] mb-3 flex items-center gap-2">
              <Cpu size={16} className="text-indigo-500" />
              模型配置
            </h2>
            <div className="space-y-2">
              <div className="py-2 px-3 rounded-lg bg-indigo-50 border border-indigo-100">
                <div className="text-[10px] text-indigo-400 mb-0.5">主模型</div>
                <div className="text-[12px] font-semibold text-indigo-700 font-mono">{primaryModel.split('/').pop()}</div>
              </div>
              {Object.entries(models).map(([id, cfg]) => (
                <div key={id} className="flex justify-between items-center py-1.5 px-3 rounded-lg bg-gray-50 text-[12px]">
                  <span className="text-gray-500 truncate font-mono">{id.split('/').pop()}</span>
                  {cfg.alias && <span className="text-[#1a3040] font-medium shrink-0 ml-2">{cfg.alias}</span>}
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
                    subtitle={skill.description ? (skill.description.length > 60 ? skill.description.slice(0, 60) + '...' : skill.description) : `v${skill.version || '?'}`}
                  />
                )
              })}
            </div>
          </div>

          {/* Channels */}
          <div className="panel-card p-5 col-span-2">
            <h2 className="text-sm font-bold text-[#1a3040] mb-3 flex items-center gap-2">
              <MessageSquare size={16} className="text-blue-500" />
              连接通道
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(channels).map(([key, val]) => {
                const meta = CHANNEL_META[key] || { label: key, color: '#6b7280', bg: '#f3f4f6' }
                return (
                  <InfoCard key={key}
                    icon={MessageSquare} iconColor={meta.color} iconBg={meta.bg}
                    title={meta.label}
                    subtitle={val.enabled ? '已启用' : '已禁用'}
                    right={<StatusDot alive={val.enabled} />}
                  />
                )
              })}
              {config.channels?.discord && (
                <InfoCard
                  icon={Shield} iconColor="#5865F2" iconBg="#eef0ff"
                  title="Discord Bot"
                  subtitle={`${Object.keys(config.channels.discord.guilds || {}).length} 个服务器`}
                  right={<StatusDot alive={config.channels.discord.enabled !== false} />}
                />
              )}
            </div>
          </div>

          {/* Chat Log */}
          <div className="panel-card p-5 col-span-2">
            <h2 className="text-sm font-bold text-[#1a3040] mb-3 flex items-center gap-2">
              <MessageSquare size={16} className="text-emerald-500" />
              对话记录
              <div className="flex items-center gap-1 ml-3">
                {[['today','今天'],['3d','近3天'],['all','全部']].map(([k,l]) => (
                  <button key={k} onClick={() => setMsgFilter(k)}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                      msgFilter === k ? 'bg-emerald-100 text-emerald-700' : 'text-[#9ab0a8] hover:bg-gray-100'
                    }`}>{l}</button>
                ))}
              </div>
              <button onClick={loadMessages} className="ml-auto text-[#9ab0a8] hover:text-[#4a8a9a]">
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
                    const chLabel = msg.channel === 'weixin' ? '微信' : msg.channel === 'discord' ? 'Discord' : msg.channel
                    const chColor = msg.channel === 'weixin' ? '#07c160' : msg.channel === 'discord' ? '#5865F2' : '#6b7280'
                    const d = new Date(msg.time)
                    const isToday = d.toDateString() === now.toDateString()
                    const time = isToday
                      ? d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                      : d.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' }) + ' ' + d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
                    const isError = msg.text?.startsWith('[错误]')
                    return (
                      <div key={i} className={`px-3 py-2.5 rounded-xl text-[12px] ${
                        isError ? 'bg-red-50/80 border border-red-100' :
                        isUser ? 'bg-blue-50/60' : 'bg-emerald-50/60'
                      }`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: isUser ? chColor : '#10b981' }} />
                          <span className="text-[10px] font-bold" style={{ color: isUser ? chColor : '#10b981' }}>
                            {isUser ? `用户 · ${chLabel}` : '🦞 小龙虾'}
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
              {!gatewayAlive && <span className="text-[10px] text-red-400 ml-2">Gateway 未运行</span>}
            </h2>
            <div className="bg-[#f8faf9] rounded-xl border border-[#e4ece8] mb-3 max-h-[350px] overflow-y-auto">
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
                          isUser ? 'bg-violet-500 text-white rounded-br-md' : 'bg-white border border-[#e4ece8] text-[#1a3040] rounded-bl-md'
                        }`}>
                          {!isUser && <div className="text-[10px] text-emerald-500 font-bold mb-1">🦞 小龙虾 {msg.model && <span className="text-slate-400 font-mono font-normal">{msg.model.split('/').pop()}</span>}</div>}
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
                placeholder={gatewayAlive ? '给小龙虾发消息...' : 'Gateway 未运行，请先启动'}
                disabled={!gatewayAlive || chatSending}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#e4ece8] bg-white text-[12px] text-[#1a3040] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 disabled:opacity-50"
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
