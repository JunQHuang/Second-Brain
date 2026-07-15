import React, { useState, useEffect, useCallback, useRef } from 'react'
import { BookOpen, Plus, Brain, TrendingUp, Lightbulb, Trash2, ChevronDown } from 'lucide-react'

const CATEGORIES = [
  { id: 'ai', label: 'AI', icon: Brain, color: '#8b5cf6', bg: '#f5f3ff', border: '#ddd6fe' },
  { id: 'finance', label: '金融', icon: TrendingUp, color: '#f59e0b', bg: '#fffbeb', border: '#fde68a' },
  { id: 'common', label: '常识', icon: Lightbulb, color: '#10b981', bg: '#ecfdf5', border: '#a7f3d0' },
]

const TIME_FILTERS = [
  { id: 'today', label: '今天' },
  { id: 'yesterday', label: '昨天' },
  { id: 'week', label: '本周' },
  { id: 'all', label: '全部' },
]

function getCatMeta(id) {
  return CATEGORIES.find(c => c.id === id) || CATEGORIES[2]
}

function filterByTime(entries, filter) {
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const yesterdayStart = todayStart - 86400000
  const weekStart = todayStart - (now.getDay() || 7) * 86400000 + 86400000

  return entries.filter(e => {
    const t = new Date(e.createdAt).getTime()
    switch (filter) {
      case 'today': return t >= todayStart
      case 'yesterday': return t >= yesterdayStart && t < todayStart
      case 'week': return t >= weekStart
      default: return true
    }
  })
}

function groupByDate(entries) {
  const groups = {}
  const now = new Date()
  const todayStr = now.toLocaleDateString('zh-CN')

  for (const e of entries) {
    const d = new Date(e.createdAt)
    const dateStr = d.toLocaleDateString('zh-CN')
    const label = dateStr === todayStr
      ? '今天'
      : dateStr === new Date(now - 86400000).toLocaleDateString('zh-CN')
        ? '昨天'
        : dateStr
    if (!groups[label]) groups[label] = []
    groups[label].push(e)
  }
  return Object.entries(groups)
}

export default function KnowledgeView() {
  const [entries, setEntries] = useState([])
  const [catFilter, setCatFilter] = useState('all')
  const [timeFilter, setTimeFilter] = useState('today')
  const [input, setInput] = useState('')
  const [selCat, setSelCat] = useState('ai')
  const [saving, setSaving] = useState(false)
  const inputRef = useRef(null)

  const load = useCallback(async () => {
    let data = null
    if (window.electronAPI?.knowledgeLoad) {
      data = await window.electronAPI.knowledgeLoad()
    } else {
      try { data = JSON.parse(localStorage.getItem('sb-knowledge') || 'null') } catch {}
    }
    if (data?.entries) setEntries(data.entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
  }, [])

  useEffect(() => { load() }, [load])

  const saveEntry = useCallback(async () => {
    const text = input.trim()
    if (!text || saving) return
    setSaving(true)
    const newEntry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      content: text,
      category: selCat,
      createdAt: new Date().toISOString(),
    }
    const updated = [newEntry, ...entries]
    try {
      if (window.electronAPI?.knowledgeSave) {
        await window.electronAPI.knowledgeSave({ entries: updated })
      } else {
        localStorage.setItem('sb-knowledge', JSON.stringify({ entries: updated }))
      }
      setEntries(updated)
      setInput('')
    } catch (e) {
      console.error('知识保存失败:', e)
    }
    setSaving(false)
    inputRef.current?.focus()
  }, [input, selCat, entries, saving])

  const deleteEntry = useCallback(async (id) => {
    const updated = entries.filter(e => e.id !== id)
    if (window.electronAPI?.knowledgeSave) {
      await window.electronAPI.knowledgeSave({ entries: updated })
    } else {
      localStorage.setItem('sb-knowledge', JSON.stringify({ entries: updated }))
    }
    setEntries(updated)
  }, [entries])

  const filtered = filterByTime(
    catFilter === 'all' ? entries : entries.filter(e => e.category === catFilter),
    timeFilter
  )
  const grouped = groupByDate(filtered)

  const stats = {
    total: entries.length,
    ai: entries.filter(e => e.category === 'ai').length,
    finance: entries.filter(e => e.category === 'finance').length,
    common: entries.filter(e => e.category === 'common').length,
    today: filterByTime(entries, 'today').length,
  }

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-[#f6f8fa] via-white to-[#f0f4f8]">
      {/* Header */}
      <div className="flex items-center px-6 py-4 bg-white/90 border-b border-[#e4ece8]">
        <BookOpen size={20} className="text-indigo-500 mr-2.5" />
        <h1 className="text-lg font-bold text-[#1a3040]">知识积累</h1>
        <span className="ml-3 text-xs text-[#8aa09a]">每日学习记录</span>
        <div className="ml-auto flex items-center gap-3 text-[11px] text-slate-500">
          <span>共 <b className="text-[#1a3040]">{stats.total}</b> 条</span>
          <span>今日 <b className="text-indigo-500">{stats.today}</b></span>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left: entries */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Filters */}
          <div className="flex items-center gap-2 px-6 py-3 border-b border-[#e4ece8] bg-white/60">
            <div className="flex items-center gap-1">
              <button onClick={() => setCatFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                  catFilter === 'all' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:bg-gray-100'
                }`}>全部</button>
              {CATEGORIES.map(cat => {
                const Icon = cat.icon
                return (
                  <button key={cat.id} onClick={() => setCatFilter(cat.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-colors ${
                      catFilter === cat.id ? 'text-white' : 'text-slate-500 hover:bg-gray-100'
                    }`}
                    style={catFilter === cat.id ? { backgroundColor: cat.color } : undefined}
                  >
                    <Icon size={12} />{cat.label}
                  </button>
                )
              })}
            </div>
            <div className="ml-auto flex items-center gap-1">
              {TIME_FILTERS.map(tf => (
                <button key={tf.id} onClick={() => setTimeFilter(tf.id)}
                  className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                    timeFilter === tf.id ? 'bg-slate-200 text-slate-700' : 'text-slate-400 hover:bg-gray-100'
                  }`}>{tf.label}</button>
              ))}
            </div>
          </div>

          {/* Entry list */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {grouped.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <BookOpen size={40} className="mb-3 opacity-30" />
                <p className="text-sm">暂无记录</p>
                <p className="text-[11px] mt-1">在下方输入今天学到的知识</p>
              </div>
            ) : (
              <div className="space-y-6 max-w-3xl">
                {grouped.map(([dateLabel, items]) => (
                  <div key={dateLabel}>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-[12px] font-bold text-[#1a3040]">{dateLabel}</span>
                      <span className="text-[10px] text-slate-400">{items.length} 条</span>
                      <div className="flex-1 h-px bg-[#e4ece8]" />
                    </div>
                    <div className="space-y-2">
                      {items.map(entry => {
                        const cat = getCatMeta(entry.category)
                        const Icon = cat.icon
                        const time = new Date(entry.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
                        return (
                          <div key={entry.id}
                            className="group flex gap-3 px-4 py-3 rounded-xl bg-white border border-gray-100 hover:border-gray-200 transition-colors">
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                              style={{ backgroundColor: cat.bg, border: `1px solid ${cat.border}` }}>
                              <Icon size={14} style={{ color: cat.color }} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-[12px] text-[#1a3040] leading-relaxed whitespace-pre-wrap">{entry.content}</div>
                              <div className="flex items-center gap-2 mt-1.5">
                                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded"
                                  style={{ backgroundColor: cat.bg, color: cat.color }}>{cat.label}</span>
                                <span className="text-[10px] text-slate-400">{time}</span>
                              </div>
                            </div>
                            <button onClick={() => deleteEntry(entry.id)}
                              className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 transition-all shrink-0 mt-1">
                              <Trash2 size={13} />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Input area */}
          <div className="px-6 py-4 border-t border-[#e4ece8] bg-white/90">
            <div className="flex gap-2 max-w-3xl">
              <div className="relative">
                <select value={selCat} onChange={e => setSelCat(e.target.value)}
                  className="appearance-none h-10 pl-3 pr-7 rounded-xl border border-[#e4ece8] bg-white text-[12px] font-medium text-[#1a3040] focus:outline-none focus:ring-2 focus:ring-indigo-200 cursor-pointer"
                  style={{ color: getCatMeta(selCat).color }}>
                  {CATEGORIES.map(c => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
                <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) saveEntry()
                }}
                placeholder="记录今天学到的知识... (Ctrl+Enter 保存)"
                rows={1}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#e4ece8] bg-white text-[12px] text-[#1a3040] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 resize-none min-h-[40px] max-h-[120px]"
                style={{ height: 'auto', overflow: 'hidden' }}
                onInput={e => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px' }}
              />
              <button onClick={saveEntry} disabled={!input.trim() || saving}
                className="h-10 px-4 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-[12px] font-medium flex items-center gap-1.5 transition-colors disabled:opacity-40 shrink-0">
                <Plus size={14} /> 记录
              </button>
            </div>
          </div>
        </div>

        {/* Right: stats sidebar */}
        <div className="w-52 border-l border-[#e4ece8] bg-white/60 p-4 overflow-y-auto hidden xl:block">
          <h3 className="text-[12px] font-bold text-[#1a3040] mb-3">统计</h3>
          <div className="space-y-2">
            {CATEGORIES.map(cat => {
              const Icon = cat.icon
              const count = stats[cat.id]
              const pct = stats.total > 0 ? Math.round(count / stats.total * 100) : 0
              return (
                <div key={cat.id} className="p-3 rounded-xl" style={{ backgroundColor: cat.bg }}>
                  <div className="flex items-center gap-2 mb-1">
                    <Icon size={14} style={{ color: cat.color }} />
                    <span className="text-[12px] font-semibold" style={{ color: cat.color }}>{cat.label}</span>
                    <span className="text-[11px] font-bold ml-auto" style={{ color: cat.color }}>{count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/80">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: cat.color }} />
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-4 p-3 rounded-xl bg-gray-50">
            <div className="text-[10px] text-slate-400 mb-1">累计知识点</div>
            <div className="text-2xl font-bold text-[#1a3040]">{stats.total}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
