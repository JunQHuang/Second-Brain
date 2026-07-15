import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Search, LayoutDashboard, BookOpen, ListTodo, GitFork, FolderOpen, Sparkles, BarChart3, Compass, GraduationCap, Bot, X, ArrowRight } from 'lucide-react'

const VIEWS = [
  { id: 'kanban', label: '看板', icon: LayoutDashboard, keywords: '投研 看板 事件 执行 倒计时' },
  { id: 'playbook', label: '交易秘籍', icon: BookOpen, keywords: '规则 纪律 入场 出场 风控 心态 复盘' },
  { id: 'todo', label: '待办', icon: ListTodo, keywords: '任务 待办 todo' },
  { id: 'mindmap', label: '图谱', icon: GitFork, keywords: '思维 图谱 节点 mindmap' },
  { id: 'secondhand', label: '第二大脑', icon: FolderOpen, keywords: '文件 笔记 second brain' },
  { id: 'showcase', label: '展示页面', icon: Sparkles, keywords: '展示 个人' },
  { id: 'quant', label: '量化面板', icon: BarChart3, keywords: '量化 因子 信号 quant' },
  { id: 'fengshui', label: '风水命盘', icon: Compass, keywords: '风水 命盘 奇门 紫微' },
  { id: 'knowledge', label: '知识库', icon: GraduationCap, keywords: '知识 学习 AI 金融' },
  { id: 'agent', label: 'AI Agent', icon: Bot, keywords: 'AI agent openclaw hermes 小龙虾' },
]

const DATA_KEYS = [
  { key: 'ts-panel-events', label: '看板 · 事件信息', view: 'kanban' },
  { key: 'ts-panel-plan', label: '看板 · 执行计划', view: 'kanban' },
  { key: 'ts-tip', label: '看板 · TIPS', view: 'kanban' },
  { key: 'ts-info-sources', label: '看板 · 信息来源', view: 'kanban' },
  { key: 'ts-playbook', label: '交易秘籍', view: 'playbook', parse: true },
  { key: 'ts-todos', label: '待办事项', view: 'todo', parse: true },
]

function stripHtml(html) {
  const tmp = document.createElement('div')
  tmp.innerHTML = html
  return tmp.textContent || tmp.innerText || ''
}

function searchData(query) {
  if (!query || query.length < 2) return []
  const q = query.toLowerCase()
  const results = []

  for (const dk of DATA_KEYS) {
    try {
      const raw = localStorage.getItem(dk.key)
      if (!raw) continue

      if (dk.parse) {
        const parsed = JSON.parse(raw)
        if (dk.key === 'ts-playbook' && Array.isArray(parsed)) {
          for (const section of parsed) {
            for (const item of (section.items || [])) {
              if (item.text?.toLowerCase().includes(q)) {
                results.push({
                  text: item.text,
                  source: `${dk.label} · ${section.title}`,
                  view: dk.view,
                })
              }
            }
          }
        } else if (dk.key === 'ts-todos' && Array.isArray(parsed)) {
          for (const todo of parsed) {
            if (todo.text?.toLowerCase().includes(q)) {
              results.push({
                text: todo.text,
                source: dk.label,
                view: dk.view,
              })
            }
          }
        }
      } else {
        const text = stripHtml(raw)
        if (text.toLowerCase().includes(q)) {
          const idx = text.toLowerCase().indexOf(q)
          const start = Math.max(0, idx - 30)
          const end = Math.min(text.length, idx + query.length + 50)
          const snippet = (start > 0 ? '...' : '') + text.slice(start, end) + (end < text.length ? '...' : '')
          results.push({
            text: snippet,
            source: dk.label,
            view: dk.view,
          })
        }
      }
    } catch {}
  }

  return results.slice(0, 15)
}

export default function CommandPalette({ open, onClose, onNavigate }) {
  const [query, setQuery] = useState('')
  const [selectedIdx, setSelectedIdx] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setSelectedIdx(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  const q = query.toLowerCase().trim()

  const viewResults = q
    ? VIEWS.filter(v =>
        v.label.toLowerCase().includes(q) ||
        v.id.toLowerCase().includes(q) ||
        v.keywords.toLowerCase().includes(q)
      )
    : VIEWS

  const dataResults = searchData(q)

  const allItems = [
    ...viewResults.map(v => ({ type: 'view', ...v })),
    ...dataResults.map(d => ({ type: 'data', ...d })),
  ]

  useEffect(() => { setSelectedIdx(0) }, [query])

  const handleSelect = useCallback((item) => {
    if (item.type === 'view') {
      onNavigate(item.id)
    } else if (item.type === 'data') {
      onNavigate(item.view)
    }
    onClose()
  }, [onNavigate, onClose])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') { onClose(); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx(i => Math.min(i + 1, allItems.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx(i => Math.max(i - 1, 0)) }
    if (e.key === 'Enter' && allItems[selectedIdx]) { handleSelect(allItems[selectedIdx]) }
  }, [allItems, selectedIdx, handleSelect, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-[15vh]"
      onClick={onClose}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      <div className="relative w-[520px] bg-white rounded-2xl shadow-2xl shadow-black/20 overflow-hidden"
        onClick={e => e.stopPropagation()}>
        {/* Search input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#e8ede8]">
          <Search size={18} className="text-[#9ab0a8] shrink-0" />
          <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="搜索视图、内容..."
            className="flex-1 text-[15px] text-[#1a3040] outline-none placeholder-[#c0d0c8] bg-transparent" />
          <kbd className="text-[10px] text-[#b0c0ba] bg-[#f0f5f3] px-1.5 py-0.5 rounded font-mono">ESC</kbd>
        </div>

        {/* Results */}
        <div className="max-h-[400px] overflow-y-auto">
          {/* View results */}
          {viewResults.length > 0 && (
            <div>
              <div className="px-5 py-1.5 text-[10px] font-semibold text-[#9ab0a8] uppercase tracking-wider bg-[#fafcfb]">
                {q ? '匹配视图' : '快速跳转'}
              </div>
              {viewResults.map((v, i) => {
                const Icon = v.icon
                const globalIdx = i
                return (
                  <button key={v.id}
                    onClick={() => handleSelect({ type: 'view', ...v })}
                    onMouseEnter={() => setSelectedIdx(globalIdx)}
                    className={`w-full flex items-center gap-3 px-5 py-2.5 text-left transition-colors ${
                      selectedIdx === globalIdx ? 'bg-[#eef6f2]' : 'hover:bg-[#f8faf9]'
                    }`}>
                    <div className="w-8 h-8 rounded-lg bg-[#f0f5f3] flex items-center justify-center shrink-0">
                      <Icon size={15} className={selectedIdx === globalIdx ? 'text-[#2d9d78]' : 'text-[#9ab0a8]'} />
                    </div>
                    <span className={`text-[13px] font-medium ${selectedIdx === globalIdx ? 'text-[#2d9d78]' : 'text-[#1a3040]'}`}>
                      {v.label}
                    </span>
                    {selectedIdx === globalIdx && (
                      <ArrowRight size={12} className="ml-auto text-[#2d9d78]" />
                    )}
                  </button>
                )
              })}
            </div>
          )}

          {/* Data results */}
          {dataResults.length > 0 && (
            <div>
              <div className="px-5 py-1.5 text-[10px] font-semibold text-[#9ab0a8] uppercase tracking-wider bg-[#fafcfb]">
                内容匹配
              </div>
              {dataResults.map((d, i) => {
                const globalIdx = viewResults.length + i
                return (
                  <button key={`data-${i}`}
                    onClick={() => handleSelect({ type: 'data', ...d })}
                    onMouseEnter={() => setSelectedIdx(globalIdx)}
                    className={`w-full flex flex-col gap-0.5 px-5 py-2.5 text-left transition-colors ${
                      selectedIdx === globalIdx ? 'bg-[#eef6f2]' : 'hover:bg-[#f8faf9]'
                    }`}>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-[#8aa09a] bg-[#f0f5f3] px-1.5 py-0.5 rounded">{d.source}</span>
                    </div>
                    <span className={`text-[12px] leading-relaxed ${selectedIdx === globalIdx ? 'text-[#1a3040]' : 'text-[#6a8a80]'}`}>
                      {highlightMatch(d.text, q)}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          {q && viewResults.length === 0 && dataResults.length === 0 && (
            <div className="px-5 py-8 text-center text-[#b0c0ba] text-sm">
              没有找到匹配内容
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-4 px-5 py-2.5 border-t border-[#f0f3f1] bg-[#fafcfb]">
          <span className="text-[10px] text-[#b0c0ba]">
            <kbd className="bg-[#e8ede8] px-1 py-0.5 rounded font-mono mr-1">↑↓</kbd> 选择
          </span>
          <span className="text-[10px] text-[#b0c0ba]">
            <kbd className="bg-[#e8ede8] px-1 py-0.5 rounded font-mono mr-1">Enter</kbd> 跳转
          </span>
          <span className="text-[10px] text-[#b0c0ba]">
            <kbd className="bg-[#e8ede8] px-1 py-0.5 rounded font-mono mr-1">Esc</kbd> 关闭
          </span>
        </div>
      </div>
    </div>
  )
}

function highlightMatch(text, query) {
  if (!query || !text) return text
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-yellow-200/60 text-[#1a3040] rounded-sm px-0.5">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  )
}
