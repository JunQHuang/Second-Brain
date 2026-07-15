import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { Plus, Trash2, ChevronRight, ChevronDown, BookOpen, Shield, Target, Zap, AlertTriangle, TrendingUp, ClipboardList, Check, X, Calendar, ArrowUpDown, BarChart3 } from 'lucide-react'

const SECTION_ICONS = {
  entry: { icon: Target, color: '#2d9d78', bg: '#eef6f2', label: '入场规则' },
  exit: { icon: TrendingUp, color: '#c4a040', bg: '#faf5e7', label: '出场规则' },
  risk: { icon: Shield, color: '#3b82f6', bg: '#eff6ff', label: '风控纪律' },
  mindset: { icon: Zap, color: '#8b5cf6', bg: '#f5f3ff', label: '心态管理' },
  mistake: { icon: AlertTriangle, color: '#ef4444', bg: '#fef2f2', label: '常犯错误' },
  custom: { icon: BookOpen, color: '#4a8a9a', bg: '#eef4f6', label: '自定义' },
}

const DEFAULT_SECTIONS = [
  { id: 'entry', type: 'entry', title: '入场规则', items: [] },
  { id: 'exit', type: 'exit', title: '出场规则', items: [] },
  { id: 'risk', type: 'risk', title: '风控纪律', items: [] },
  { id: 'mindset', type: 'mindset', title: '心态管理', items: [] },
  { id: 'mistake', type: 'mistake', title: '常犯错误', items: [] },
]

const STORAGE_KEY = 'ts-playbook'
const REVIEW_KEY = 'ts-reviews'
const DIRECTIONS = ['做多', '做空']
const EMOTIONS = ['冷静', '贪婪', 'FOMO', '恐惧', '犹豫', '冲动', '纪律执行']

// ─── PlaybookSection (unchanged logic) ───
function PlaybookSection({ section, onUpdate }) {
  const [open, setOpen] = useState(true)
  const [newItem, setNewItem] = useState('')
  const [editingTitle, setEditingTitle] = useState(false)
  const titleRef = useRef(null)
  const inputRef = useRef(null)

  const iconCfg = SECTION_ICONS[section.type] || SECTION_ICONS.custom
  const Icon = iconCfg.icon

  const addItem = () => {
    if (!newItem.trim()) return
    const item = { id: Date.now().toString(), text: newItem.trim(), checked: false }
    onUpdate({ ...section, items: [...section.items, item] })
    setNewItem('')
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const toggleItem = (itemId) => {
    onUpdate({ ...section, items: section.items.map(i => i.id === itemId ? { ...i, checked: !i.checked } : i) })
  }

  const removeItem = (itemId) => {
    onUpdate({ ...section, items: section.items.filter(i => i.id !== itemId) })
  }

  const updateItemText = (itemId, text) => {
    onUpdate({ ...section, items: section.items.map(i => i.id === itemId ? { ...i, text } : i) })
  }

  const updateTitle = (title) => { onUpdate({ ...section, title }); setEditingTitle(false) }

  useEffect(() => { if (editingTitle && titleRef.current) titleRef.current.focus() }, [editingTitle])

  return (
    <div className="panel-card overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#edf2ef] cursor-pointer select-none"
        style={{ background: `linear-gradient(135deg, ${iconCfg.bg}, white)` }}
        onClick={() => setOpen(!open)}>
        <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: iconCfg.bg }}>
          <Icon size={14} style={{ color: iconCfg.color }} />
        </div>
        {editingTitle ? (
          <input ref={titleRef} defaultValue={section.title} onClick={e => e.stopPropagation()}
            onBlur={e => updateTitle(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') updateTitle(e.target.value) }}
            className="text-sm font-semibold text-[#1a3040] bg-transparent outline-none border-b border-[#4a8a9a] flex-1 min-w-0" />
        ) : (
          <span className="text-sm font-semibold text-[#1a3040] flex-1 min-w-0 truncate"
            onDoubleClick={e => { e.stopPropagation(); setEditingTitle(true) }}>{section.title}</span>
        )}
        <span className="text-[10px] text-[#9ab0a8] shrink-0">{section.items.filter(i => i.checked).length}/{section.items.length}</span>
        {open ? <ChevronDown size={14} className="text-[#9ab0a8] shrink-0" /> : <ChevronRight size={14} className="text-[#9ab0a8] shrink-0" />}
      </div>
      {open && (
        <div className="px-3 py-2">
          <div className="space-y-0.5">
            {section.items.map(item => (
              <div key={item.id} className="flex items-start gap-2 px-2 py-1.5 rounded-lg group hover:bg-[#f8faf9] transition-colors">
                <button onClick={() => toggleItem(item.id)}
                  className={`mt-0.5 w-4 h-4 rounded border-2 shrink-0 flex items-center justify-center transition-all ${item.checked ? 'border-[#2d9d78] bg-[#2d9d78] text-white' : 'border-[#c8d8d0] hover:border-[#4a8a9a]'}`}>
                  {item.checked && <span className="text-[9px] leading-none">✓</span>}
                </button>
                <input value={item.text} onChange={e => updateItemText(item.id, e.target.value)}
                  className={`flex-1 min-w-0 text-[12px] bg-transparent outline-none leading-relaxed ${item.checked ? 'text-[#9ab0a8] line-through' : 'text-[#2a4040]'}`} />
                <button onClick={() => removeItem(item.id)}
                  className="opacity-0 group-hover:opacity-100 text-[#c8d8d0] hover:text-red-400 transition-all shrink-0 mt-0.5"><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-1.5 px-2">
            <div className="w-4 h-4 rounded border-2 border-dashed border-[#d0dce0] shrink-0 flex items-center justify-center"><Plus size={9} className="text-[#b0c4c0]" /></div>
            <input ref={inputRef} value={newItem} onChange={e => setNewItem(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') addItem() }}
              placeholder="添加新条目..." className="flex-1 min-w-0 text-[12px] bg-transparent outline-none text-[#2a4040] placeholder-[#c0d0c8]" />
          </div>
        </div>
      )}
    </div>
  )
}

// ─── ReviewForm ───
function ReviewForm({ allRules, onSave, onCancel, initial }) {
  const [stock, setStock] = useState(initial?.stock || '')
  const [direction, setDirection] = useState(initial?.direction || '做多')
  const [entryPrice, setEntryPrice] = useState(initial?.entryPrice || '')
  const [exitPrice, setExitPrice] = useState(initial?.exitPrice || '')
  const [pnl, setPnl] = useState(initial?.pnl || '')
  const [emotion, setEmotion] = useState(initial?.emotion || '')
  const [followedRules, setFollowedRules] = useState(initial?.followedRules || [])
  const [violatedRules, setViolatedRules] = useState(initial?.violatedRules || [])
  const [notes, setNotes] = useState(initial?.notes || '')

  const toggleRule = (ruleId, list, setList) => {
    setList(prev => prev.includes(ruleId) ? prev.filter(r => r !== ruleId) : [...prev, ruleId])
  }

  const handleSave = () => {
    if (!stock.trim()) return
    onSave({
      id: initial?.id || Date.now().toString(),
      date: initial?.date || new Date().toISOString(),
      stock: stock.trim(), direction, entryPrice, exitPrice, pnl,
      emotion, followedRules, violatedRules, notes,
    })
  }

  return (
    <div className="panel-card overflow-hidden">
      <div className="px-4 py-3 border-b border-[#edf2ef] bg-gradient-to-r from-[#fff8f0] to-white flex items-center justify-between">
        <span className="text-sm font-semibold text-[#1a3040]">{initial ? '编辑复盘' : '新建复盘'}</span>
        <div className="flex gap-1.5">
          <button onClick={onCancel} className="h-7 px-2.5 rounded-lg text-[11px] text-[#9ab0a8] hover:bg-gray-100">取消</button>
          <button onClick={handleSave} className="h-7 px-3 rounded-lg bg-[#c4a040] hover:bg-[#b39030] text-white text-[11px] font-medium">保存</button>
        </div>
      </div>
      <div className="p-4 space-y-3">
        {/* Row 1: basic info */}
        <div className="flex gap-2">
          <input value={stock} onChange={e => setStock(e.target.value)} placeholder="标的名称 *"
            className="flex-1 h-8 px-3 rounded-lg border border-[#e4ece8] text-[12px] text-[#1a3040] outline-none placeholder-[#c0d0c8] bg-white" />
          <select value={direction} onChange={e => setDirection(e.target.value)}
            className="h-8 px-2 rounded-lg border border-[#e4ece8] text-[12px] text-[#1a3040] outline-none bg-white">
            {DIRECTIONS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        {/* Row 2: prices */}
        <div className="flex gap-2">
          <input value={entryPrice} onChange={e => setEntryPrice(e.target.value)} placeholder="入场价" type="number" step="any"
            className="flex-1 h-8 px-3 rounded-lg border border-[#e4ece8] text-[12px] text-[#1a3040] outline-none placeholder-[#c0d0c8] bg-white" />
          <input value={exitPrice} onChange={e => setExitPrice(e.target.value)} placeholder="出场价" type="number" step="any"
            className="flex-1 h-8 px-3 rounded-lg border border-[#e4ece8] text-[12px] text-[#1a3040] outline-none placeholder-[#c0d0c8] bg-white" />
          <input value={pnl} onChange={e => setPnl(e.target.value)} placeholder="盈亏 (如 +500 / -200)"
            className="flex-1 h-8 px-3 rounded-lg border border-[#e4ece8] text-[12px] text-[#1a3040] outline-none placeholder-[#c0d0c8] bg-white" />
        </div>
        {/* Emotion */}
        <div>
          <div className="text-[11px] text-[#8aa09a] mb-1.5">交易时情绪</div>
          <div className="flex flex-wrap gap-1.5">
            {EMOTIONS.map(em => (
              <button key={em} onClick={() => setEmotion(em)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                  emotion === em ? 'bg-[#c4a040] text-white' : 'bg-[#f5f0e5] text-[#8a7a50] hover:bg-[#efe8d5]'
                }`}>{em}</button>
            ))}
          </div>
        </div>
        {/* Rules reference */}
        {allRules.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-[11px] text-[#2d9d78] font-medium mb-1.5">✅ 遵守的规则</div>
              <div className="space-y-1 max-h-[120px] overflow-y-auto">
                {allRules.map(r => (
                  <button key={r.id} onClick={() => toggleRule(r.id, followedRules, setFollowedRules)}
                    className={`w-full text-left flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] transition-colors ${
                      followedRules.includes(r.id) ? 'bg-[#eef6f2] text-[#2d9d78]' : 'text-[#6a8a80] hover:bg-[#f8faf9]'
                    }`}>
                    <div className={`w-3.5 h-3.5 rounded border shrink-0 flex items-center justify-center ${
                      followedRules.includes(r.id) ? 'border-[#2d9d78] bg-[#2d9d78]' : 'border-[#c8d8d0]'
                    }`}>{followedRules.includes(r.id) && <Check size={8} className="text-white" />}</div>
                    <span className="truncate">{r.section}: {r.text}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#ef4444] font-medium mb-1.5">❌ 违反的规则</div>
              <div className="space-y-1 max-h-[120px] overflow-y-auto">
                {allRules.map(r => (
                  <button key={r.id} onClick={() => toggleRule(r.id, violatedRules, setViolatedRules)}
                    className={`w-full text-left flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] transition-colors ${
                      violatedRules.includes(r.id) ? 'bg-[#fef2f2] text-[#ef4444]' : 'text-[#6a8a80] hover:bg-[#f8faf9]'
                    }`}>
                    <div className={`w-3.5 h-3.5 rounded border shrink-0 flex items-center justify-center ${
                      violatedRules.includes(r.id) ? 'border-[#ef4444] bg-[#ef4444]' : 'border-[#c8d8d0]'
                    }`}>{violatedRules.includes(r.id) && <X size={8} className="text-white" />}</div>
                    <span className="truncate">{r.section}: {r.text}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        {/* Notes */}
        <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="复盘笔记：哪里做对了？哪里做错了？下次如何改进？"
          rows={3} className="w-full px-3 py-2 rounded-lg border border-[#e4ece8] text-[12px] text-[#1a3040] outline-none placeholder-[#c0d0c8] bg-white resize-none" />
      </div>
    </div>
  )
}

// ─── ReviewCard ───
function ReviewCard({ review, allRules, onEdit, onDelete }) {
  const pnlNum = parseFloat(review.pnl)
  const isProfit = !isNaN(pnlNum) && pnlNum > 0
  const isLoss = !isNaN(pnlNum) && pnlNum < 0

  const getRuleText = (ruleId) => {
    const r = allRules.find(x => x.id === ruleId)
    return r ? `${r.section}: ${r.text}` : ruleId
  }

  return (
    <div className="panel-card overflow-hidden group">
      <div className="px-4 py-3 flex items-center gap-3">
        {/* Date + PnL indicator */}
        <div className={`w-1.5 h-10 rounded-full shrink-0 ${isProfit ? 'bg-[#2d9d78]' : isLoss ? 'bg-[#ef4444]' : 'bg-[#d0dce0]'}`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-bold text-[#1a3040]">{review.stock}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
              review.direction === '做多' ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600'
            }`}>{review.direction}</span>
            {review.emotion && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#f5f0e5] text-[#8a7a50]">{review.emotion}</span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-0.5 text-[11px] text-[#8aa09a]">
            <span>{new Date(review.date).toLocaleDateString('zh-CN')}</span>
            {review.entryPrice && <span>入 {review.entryPrice}</span>}
            {review.exitPrice && <span>出 {review.exitPrice}</span>}
            {review.pnl && (
              <span className={`font-bold ${isProfit ? 'text-[#2d9d78]' : isLoss ? 'text-[#ef4444]' : 'text-[#8aa09a]'}`}>
                {review.pnl}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onEdit(review)} className="text-[#9ab0a8] hover:text-[#4a8a9a]"><ClipboardList size={13} /></button>
          <button onClick={() => onDelete(review.id)} className="text-[#c8d8d0] hover:text-red-400"><Trash2 size={13} /></button>
        </div>
      </div>
      {/* Rule tags + notes */}
      {(review.followedRules?.length > 0 || review.violatedRules?.length > 0 || review.notes) && (
        <div className="px-4 pb-3 space-y-1.5">
          {review.followedRules?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {review.followedRules.map(rid => (
                <span key={rid} className="text-[10px] px-1.5 py-0.5 rounded bg-[#eef6f2] text-[#2d9d78] truncate max-w-[200px]">✅ {getRuleText(rid)}</span>
              ))}
            </div>
          )}
          {review.violatedRules?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {review.violatedRules.map(rid => (
                <span key={rid} className="text-[10px] px-1.5 py-0.5 rounded bg-[#fef2f2] text-[#ef4444] truncate max-w-[200px]">❌ {getRuleText(rid)}</span>
              ))}
            </div>
          )}
          {review.notes && <div className="text-[11px] text-[#6a8a80] leading-relaxed">{review.notes}</div>}
        </div>
      )}
    </div>
  )
}

// ─── Stats Panel ───
function StatsPanel({ reviews, allRules }) {
  if (reviews.length === 0) return null

  const wins = reviews.filter(r => { const n = parseFloat(r.pnl); return !isNaN(n) && n > 0 }).length
  const losses = reviews.filter(r => { const n = parseFloat(r.pnl); return !isNaN(n) && n < 0 }).length
  const total = wins + losses
  const winRate = total > 0 ? ((wins / total) * 100).toFixed(0) : '-'

  // Most violated rules
  const violationCount = {}
  for (const r of reviews) {
    for (const rid of (r.violatedRules || [])) {
      violationCount[rid] = (violationCount[rid] || 0) + 1
    }
  }
  const topViolations = Object.entries(violationCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([rid, count]) => {
      const rule = allRules.find(r => r.id === rid)
      return { text: rule ? `${rule.section}: ${rule.text}` : rid, count }
    })

  return (
    <div className="panel-card overflow-hidden px-4 py-3 mb-3">
      <div className="flex items-center gap-6">
        <div className="text-center">
          <div className="text-[20px] font-bold text-[#1a3040]">{reviews.length}</div>
          <div className="text-[10px] text-[#9ab0a8]">总复盘</div>
        </div>
        <div className="text-center">
          <div className={`text-[20px] font-bold ${parseInt(winRate) >= 50 ? 'text-[#2d9d78]' : 'text-[#ef4444]'}`}>{winRate}%</div>
          <div className="text-[10px] text-[#9ab0a8]">胜率</div>
        </div>
        <div className="text-center">
          <div className="text-[20px] font-bold text-[#2d9d78]">{wins}</div>
          <div className="text-[10px] text-[#9ab0a8]">盈利</div>
        </div>
        <div className="text-center">
          <div className="text-[20px] font-bold text-[#ef4444]">{losses}</div>
          <div className="text-[10px] text-[#9ab0a8]">亏损</div>
        </div>
        {topViolations.length > 0 && (
          <div className="flex-1 min-w-0 ml-4 pl-4 border-l border-[#e4ece8]">
            <div className="text-[10px] text-[#ef4444] font-medium mb-1">最常违反的规则</div>
            {topViolations.map((v, i) => (
              <div key={i} className="text-[11px] text-[#6a8a80] truncate">
                <span className="text-[#ef4444] font-bold mr-1">{v.count}次</span>{v.text}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Main PlaybookView ───
export default function PlaybookView() {
  const [tab, setTab] = useState('rules')
  const [sections, setSections] = useState(DEFAULT_SECTIONS)
  const [reviews, setReviews] = useState([])
  const [saved, setSaved] = useState(true)
  const [editing, setEditing] = useState(null) // null | 'new' | review object
  const saveTimer = useRef(null)
  const reviewTimer = useRef(null)

  // Load playbook
  useEffect(() => {
    fetch('/api/load').then(r => r.json()).then(data => {
      if (data[STORAGE_KEY]?.content) {
        try { const p = JSON.parse(data[STORAGE_KEY].content); if (Array.isArray(p) && p.length > 0) setSections(p) } catch {}
      }
      if (data[REVIEW_KEY]?.content) {
        try { const r = JSON.parse(data[REVIEW_KEY].content); if (Array.isArray(r)) setReviews(r) } catch {}
      }
    }).catch(() => {
      const local = localStorage.getItem(STORAGE_KEY)
      if (local) try { const p = JSON.parse(local); if (Array.isArray(p) && p.length > 0) setSections(p) } catch {}
      const localR = localStorage.getItem(REVIEW_KEY)
      if (localR) try { const r = JSON.parse(localR); if (Array.isArray(r)) setReviews(r) } catch {}
    })
  }, [])

  const persistSections = useCallback((data) => {
    setSaved(false)
    const json = JSON.stringify(data)
    localStorage.setItem(STORAGE_KEY, json)
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      fetch('/api/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: STORAGE_KEY, content: json }) })
        .then(() => setSaved(true)).catch(() => setSaved(true))
    }, 600)
  }, [])

  const persistReviews = useCallback((data) => {
    setSaved(false)
    const json = JSON.stringify(data)
    localStorage.setItem(REVIEW_KEY, json)
    clearTimeout(reviewTimer.current)
    reviewTimer.current = setTimeout(() => {
      fetch('/api/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: REVIEW_KEY, content: json }) })
        .then(() => setSaved(true)).catch(() => setSaved(true))
    }, 600)
  }, [])

  const updateSection = (updated) => { const next = sections.map(s => s.id === updated.id ? updated : s); setSections(next); persistSections(next) }
  const deleteSection = (id) => { const next = sections.filter(s => s.id !== id); setSections(next); persistSections(next) }
  const addSection = () => {
    const s = { id: Date.now().toString(), type: 'custom', title: '新板块', items: [] }
    const next = [...sections, s]; setSections(next); persistSections(next)
  }

  // Flatten all rules for review reference
  const allRules = useMemo(() => {
    const rules = []
    for (const s of sections) {
      for (const item of (s.items || [])) {
        rules.push({ id: item.id, text: item.text, section: s.title })
      }
    }
    return rules
  }, [sections])

  const handleSaveReview = (review) => {
    const exists = reviews.find(r => r.id === review.id)
    const next = exists ? reviews.map(r => r.id === review.id ? review : r) : [review, ...reviews]
    setReviews(next)
    persistReviews(next)
    setEditing(null)
  }

  const handleDeleteReview = (id) => {
    const next = reviews.filter(r => r.id !== id)
    setReviews(next)
    persistReviews(next)
  }

  const totalItems = sections.reduce((sum, s) => sum + s.items.length, 0)
  const checkedItems = sections.reduce((sum, s) => sum + s.items.filter(i => i.checked).length, 0)

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-[#f6f8fa] via-[#f8faf8] to-[#f2f6f4]">
      {/* Header */}
      <div className="relative flex items-center px-6 py-4 bg-white/80 border-b border-[#e4ece8]">
        <div className="absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-[#4a8a9a]/30 via-[#4a8a9a]/10 to-transparent" />
        <BookOpen size={20} className="text-[#4a8a9a] mr-2.5" />
        <h1 className="text-lg font-bold text-[#1a3040]">交易秘籍</h1>

        {/* Tabs */}
        <div className="flex items-center gap-1 ml-5">
          <button onClick={() => setTab('rules')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors ${
              tab === 'rules' ? 'bg-[#eef6f2] text-[#2d9d78]' : 'text-[#9ab0a8] hover:text-[#2d9d78] hover:bg-[#f5faf8]'
            }`}>
            <BookOpen size={13} /> 秘籍
          </button>
          <button onClick={() => setTab('review')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors ${
              tab === 'review' ? 'bg-[#fff8f0] text-[#c4a040]' : 'text-[#9ab0a8] hover:text-[#c4a040] hover:bg-[#fffcf5]'
            }`}>
            <ClipboardList size={13} /> 复盘 <span className="text-[10px] ml-0.5 opacity-70">{reviews.length}</span>
          </button>
        </div>

        <div className="ml-auto flex items-center gap-3">
          {tab === 'rules' && (
            <span className="text-[11px] text-[#9ab0a8]">{checkedItems}/{totalItems} 条已掌握</span>
          )}
          <span className={`text-[10px] px-2 py-0.5 rounded-full ${saved ? 'text-emerald-500 bg-emerald-50' : 'text-amber-500 bg-amber-50'}`}>
            {saved ? '✓ 已保存' : '保存中...'}
          </span>
          {tab === 'rules' ? (
            <button onClick={addSection}
              className="h-7 px-2.5 rounded-lg bg-[#4a8a9a] hover:bg-[#3a7a8a] text-white text-[11px] font-medium flex items-center gap-1 transition-colors">
              <Plus size={12} /> 新板块
            </button>
          ) : (
            <button onClick={() => setEditing('new')}
              className="h-7 px-2.5 rounded-lg bg-[#c4a040] hover:bg-[#b39030] text-white text-[11px] font-medium flex items-center gap-1 transition-colors">
              <Plus size={12} /> 新复盘
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5">
        <div className="max-w-3xl mx-auto space-y-3">
          {tab === 'rules' ? (
            <>
              {sections.map(section => (
                <PlaybookSection key={section.id} section={section} onUpdate={updateSection} onDelete={deleteSection} />
              ))}
              {sections.length === 0 && (
                <div className="text-center py-16 text-[#9ab0a8]">
                  <BookOpen size={36} className="mx-auto mb-3 opacity-40" />
                  <p className="text-sm">还没有内容，点击「新板块」开始编写你的交易秘籍</p>
                </div>
              )}
            </>
          ) : (
            <>
              <StatsPanel reviews={reviews} allRules={allRules} />
              {editing && (
                <ReviewForm allRules={allRules} initial={editing === 'new' ? null : editing}
                  onSave={handleSaveReview} onCancel={() => setEditing(null)} />
              )}
              {reviews.map(review => (
                <ReviewCard key={review.id} review={review} allRules={allRules}
                  onEdit={setEditing} onDelete={handleDeleteReview} />
              ))}
              {reviews.length === 0 && !editing && (
                <div className="text-center py-16 text-[#9ab0a8]">
                  <ClipboardList size={36} className="mx-auto mb-3 opacity-40" />
                  <p className="text-sm">还没有复盘记录，点击「新复盘」开始</p>
                  <p className="text-[11px] mt-1 text-[#b0c0ba]">复盘时可以勾选遵守/违反了哪些秘籍规则</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
