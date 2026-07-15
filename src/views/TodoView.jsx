import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Plus, Trash2, Check, Star, Calendar, Search, Filter, ChevronDown, ChevronRight, GripVertical } from 'lucide-react'

const STORAGE_KEY = 'ts-todos'
const CATEGORIES = ['全部', '交易', '研究', '生活', '其他']
const PRIORITY_COLORS = {
  high: { bg: 'bg-red-50', border: 'border-red-200', dot: 'bg-red-500', label: '高', text: 'text-red-600' },
  medium: { bg: 'bg-amber-50', border: 'border-amber-200', dot: 'bg-amber-500', label: '中', text: 'text-amber-600' },
  low: { bg: 'bg-blue-50', border: 'border-blue-200', dot: 'bg-blue-500', label: '低', text: 'text-blue-600' },
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

export default function TodoView() {
  const [todos, setTodos] = useState([])
  const [newText, setNewText] = useState('')
  const [newPriority, setNewPriority] = useState('medium')
  const [newCategory, setNewCategory] = useState('交易')
  const [newDueDate, setNewDueDate] = useState('')
  const [filterCat, setFilterCat] = useState('全部')
  const [filterDone, setFilterDone] = useState('all') // all, active, done
  const [searchText, setSearchText] = useState('')
  const [expandDone, setExpandDone] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    fetch('/api/load').then(r => r.json()).then(data => {
      if (data[STORAGE_KEY]?.content) {
        try { setTodos(JSON.parse(data[STORAGE_KEY].content)) } catch {}
      }
    }).catch(() => {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) try { setTodos(JSON.parse(raw)) } catch {}
    })
  }, [])

  const persist = useCallback((list) => {
    const json = JSON.stringify(list)
    localStorage.setItem(STORAGE_KEY, json)
    fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: STORAGE_KEY, content: json }),
    }).catch(() => {})
  }, [])

  const addTodo = () => {
    if (!newText.trim()) return
    const todo = {
      id: generateId(),
      text: newText.trim(),
      done: false,
      priority: newPriority,
      category: newCategory,
      dueDate: newDueDate || null,
      starred: false,
      createdAt: new Date().toISOString(),
      note: '',
    }
    const updated = [todo, ...todos]
    setTodos(updated)
    persist(updated)
    setNewText('')
    setNewDueDate('')
    inputRef.current?.focus()
  }

  const toggleDone = (id) => {
    const updated = todos.map(t => t.id === id ? { ...t, done: !t.done, doneAt: !t.done ? new Date().toISOString() : null } : t)
    setTodos(updated)
    persist(updated)
  }

  const toggleStar = (id) => {
    const updated = todos.map(t => t.id === id ? { ...t, starred: !t.starred } : t)
    setTodos(updated)
    persist(updated)
  }

  const removeTodo = (id) => {
    const updated = todos.filter(t => t.id !== id)
    setTodos(updated)
    persist(updated)
  }

  const startEdit = (todo) => {
    setEditingId(todo.id)
    setEditText(todo.text)
  }

  const saveEdit = (id) => {
    if (!editText.trim()) return
    const updated = todos.map(t => t.id === id ? { ...t, text: editText.trim() } : t)
    setTodos(updated)
    persist(updated)
    setEditingId(null)
  }

  const updateNote = (id, note) => {
    const updated = todos.map(t => t.id === id ? { ...t, note } : t)
    setTodos(updated)
    persist(updated)
  }

  const clearDone = () => {
    const updated = todos.filter(t => !t.done)
    setTodos(updated)
    persist(updated)
  }

  // Filtering
  const filtered = todos.filter(t => {
    if (filterCat !== '全部' && t.category !== filterCat) return false
    if (filterDone === 'active' && t.done) return false
    if (filterDone === 'done' && !t.done) return false
    if (searchText && !t.text.toLowerCase().includes(searchText.toLowerCase())) return false
    return true
  })

  // Sort: starred first, then by priority, then by date
  const priorityOrder = { high: 0, medium: 1, low: 2 }
  const sorted = [...filtered].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1
    if (a.starred !== b.starred) return a.starred ? -1 : 1
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) return priorityOrder[a.priority] - priorityOrder[b.priority]
    return new Date(b.createdAt) - new Date(a.createdAt)
  })

  const activeTodos = sorted.filter(t => !t.done)
  const doneTodos = sorted.filter(t => t.done)
  const totalActive = todos.filter(t => !t.done).length
  const totalDone = todos.filter(t => t.done).length

  const isOverdue = (todo) => {
    if (!todo.dueDate || todo.done) return false
    return new Date(todo.dueDate) < new Date(new Date().toDateString())
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    return `${d.getMonth() + 1}/${d.getDate()}`
  }

  const renderTodo = (todo) => {
    const p = PRIORITY_COLORS[todo.priority]
    const overdue = isOverdue(todo)
    return (
      <div key={todo.id}
        className={`group flex items-start gap-3 px-4 py-3 rounded-xl transition-all ${
          todo.done ? 'opacity-60' : overdue ? 'bg-red-50/50' : 'hover:bg-gray-50'
        }`}>
        <button onClick={() => toggleDone(todo.id)}
          className={`w-5 h-5 mt-0.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
            todo.done
              ? 'bg-emerald-500 border-emerald-500'
              : `border-gray-300 hover:border-indigo-400`
          }`}>
          {todo.done && <Check size={11} className="text-white" />}
        </button>

        <div className="flex-1 min-w-0">
          {editingId === todo.id ? (
            <input value={editText}
              onChange={e => setEditText(e.target.value)}
              onBlur={() => saveEdit(todo.id)}
              onKeyDown={e => { if (e.key === 'Enter') saveEdit(todo.id); if (e.key === 'Escape') setEditingId(null) }}
              autoFocus
              className="w-full text-sm bg-white border border-indigo-200 rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-indigo-300" />
          ) : (
            <span onDoubleClick={() => startEdit(todo)}
              className={`text-sm cursor-default ${
                todo.done ? 'line-through text-gray-400' : 'text-gray-800'
              }`}>
              {todo.text}
            </span>
          )}

          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${p.bg} ${p.text} font-medium`}>
              {p.label}
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-gray-100 text-gray-500">
              {todo.category}
            </span>
            {todo.dueDate && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md flex items-center gap-0.5 ${
                overdue ? 'bg-red-100 text-red-600 font-semibold' : 'bg-gray-100 text-gray-500'
              }`}>
                <Calendar size={9} />
                {formatDate(todo.dueDate)}
                {overdue && ' 逾期'}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button onClick={() => toggleStar(todo.id)}
            className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors ${
              todo.starred ? 'text-amber-400' : 'text-gray-300 opacity-0 group-hover:opacity-100'
            } hover:text-amber-500`}>
            <Star size={14} fill={todo.starred ? 'currentColor' : 'none'} />
          </button>
          <button onClick={() => removeTodo(todo.id)}
            className="w-7 h-7 flex items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 hover:bg-red-50 transition-all">
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-gray-50/50">
      {/* Header */}
      <div className="flex items-center px-6 py-4 border-b border-gray-200 bg-white">
        <h1 className="text-lg font-bold text-gray-800">待办事项</h1>
        <span className="text-xs text-gray-400 ml-3">
          {totalActive} 项待完成 · {totalDone} 项已完成
        </span>
      </div>

      {/* Add + Filter bar */}
      <div className="px-5 pt-4 pb-2 space-y-3">
        {/* Add todo */}
        <div className="flex items-center gap-2 bg-white rounded-xl px-4 py-2.5 border border-gray-200 shadow-sm">
          <input
            ref={inputRef}
            value={newText}
            onChange={e => setNewText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') addTodo() }}
            placeholder="添加新的待办事项..."
            className="flex-1 text-sm bg-transparent outline-none text-gray-700 placeholder-gray-300"
          />
          <select value={newPriority} onChange={e => setNewPriority(e.target.value)}
            className="text-[11px] bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 outline-none text-gray-600">
            <option value="high">高优</option>
            <option value="medium">中优</option>
            <option value="low">低优</option>
          </select>
          <select value={newCategory} onChange={e => setNewCategory(e.target.value)}
            className="text-[11px] bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 outline-none text-gray-600">
            {CATEGORIES.filter(c => c !== '全部').map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input type="date" value={newDueDate} onChange={e => setNewDueDate(e.target.value)}
            className="text-[11px] bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 outline-none text-gray-500" />
          <button onClick={addTodo}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white transition-colors shrink-0">
            <Plus size={16} />
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white rounded-lg border border-gray-200 px-1 py-0.5">
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setFilterCat(c)}
                className={`text-[11px] px-2.5 py-1 rounded-md transition-colors ${
                  filterCat === c ? 'bg-indigo-50 text-indigo-600 font-semibold' : 'text-gray-500 hover:text-gray-700'
                }`}>
                {c}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 bg-white rounded-lg border border-gray-200 px-1 py-0.5">
            {[['all', '全部'], ['active', '待办'], ['done', '已完成']].map(([v, l]) => (
              <button key={v} onClick={() => setFilterDone(v)}
                className={`text-[11px] px-2.5 py-1 rounded-md transition-colors ${
                  filterDone === v ? 'bg-indigo-50 text-indigo-600 font-semibold' : 'text-gray-500 hover:text-gray-700'
                }`}>
                {l}
              </button>
            ))}
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-1.5 bg-white rounded-lg border border-gray-200 px-2.5 py-1">
            <Search size={12} className="text-gray-400" />
            <input value={searchText} onChange={e => setSearchText(e.target.value)}
              placeholder="搜索..."
              className="text-[11px] bg-transparent outline-none text-gray-600 placeholder-gray-300 w-24" />
          </div>
          {totalDone > 0 && (
            <button onClick={clearDone}
              className="text-[11px] text-red-400 hover:text-red-500 px-2 py-1 rounded-lg hover:bg-red-50 transition-colors">
              清除已完成
            </button>
          )}
        </div>
      </div>

      {/* Todo list */}
      <div className="flex-1 overflow-y-auto px-5 pb-4">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {activeTodos.length === 0 && doneTodos.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-gray-300">
              <Check size={32} className="mb-3" />
              <span className="text-sm">暂无待办事项</span>
            </div>
          )}

          {/* Active todos */}
          <div className="divide-y divide-gray-50">
            {activeTodos.map(renderTodo)}
          </div>

          {/* Done todos */}
          {doneTodos.length > 0 && filterDone !== 'active' && (
            <div className="border-t border-gray-100">
              <button onClick={() => setExpandDone(!expandDone)}
                className="flex items-center gap-2 px-4 py-2.5 text-xs text-gray-400 hover:text-gray-600 w-full transition-colors">
                {expandDone ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                已完成 ({doneTodos.length})
              </button>
              {expandDone && (
                <div className="divide-y divide-gray-50">
                  {doneTodos.map(renderTodo)}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
