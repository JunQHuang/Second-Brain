import React, { useState, useMemo } from 'react'
import { Plus, Search, ArrowUpDown, Filter } from 'lucide-react'
import { format } from 'date-fns'

const PRIORITY_BADGES = {
  high: { label: '高', cls: 'bg-red-400/15 text-red-400' },
  medium: { label: '中', cls: 'bg-amber-400/15 text-amber-400' },
  low: { label: '低', cls: 'bg-emerald-400/15 text-emerald-400' },
}

export default function TableView({ store, onEditCard, onNewCard }) {
  const { cards, columns, tags } = store
  const [search, setSearch] = useState('')
  const [sortField, setSortField] = useState('updatedAt')
  const [sortDir, setSortDir] = useState('desc')
  const [filterCol, setFilterCol] = useState('all')

  const toggleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('desc') }
  }

  const filtered = useMemo(() => {
    let list = [...cards]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(c =>
        (c.title || '').toLowerCase().includes(q) ||
        (c.content || '').toLowerCase().includes(q)
      )
    }
    if (filterCol !== 'all') {
      list = list.filter(c => c.columnId === filterCol)
    }
    list.sort((a, b) => {
      let va = a[sortField] || ''
      let vb = b[sortField] || ''
      if (sortField === 'priority') {
        const order = { high: 3, medium: 2, low: 1 }
        va = order[va] || 0; vb = order[vb] || 0
      }
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return list
  }, [cards, search, sortField, sortDir, filterCol])

  const getColumnTitle = (colId) => columns.find(c => c.id === colId)?.title || colId

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.04]">
        <div>
          <h1 className="text-lg font-semibold text-white">数据表格</h1>
          <p className="text-xs text-dark-400 mt-0.5">全部信息一览</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500" />
            <input type="text" placeholder="搜索..." value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-9 w-52" />
          </div>
          {/* Filter */}
          <select value={filterCol} onChange={e => setFilterCol(e.target.value)}
            className="input-field w-32">
            <option value="all">全部状态</option>
            {columns.map(col => (
              <option key={col.id} value={col.id}>{col.title}</option>
            ))}
          </select>
          <button onClick={onNewCard} className="btn-primary flex items-center gap-1.5">
            <Plus size={15} /> 新建
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto px-6 py-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.06]">
              {[
                { key: 'title', label: '标题' },
                { key: 'columnId', label: '状态' },
                { key: 'priority', label: '优先级' },
                { key: 'tags', label: '标签' },
                { key: 'targetDate', label: '目标日期' },
                { key: 'updatedAt', label: '更新时间' },
              ].map(col => (
                <th key={col.key}
                  onClick={() => toggleSort(col.key)}
                  className="text-left py-3 px-3 text-xs text-dark-400 font-medium cursor-pointer hover:text-dark-200 transition-colors">
                  <span className="flex items-center gap-1">
                    {col.label}
                    <ArrowUpDown size={11} className={sortField === col.key ? 'text-accent-blue' : 'text-dark-600'} />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-dark-600 text-sm">暂无数据</td>
              </tr>
            )}
            {filtered.map(card => {
              const cardTags = (card.tags || []).map(tid => tags.find(t => t.id === tid)).filter(Boolean)
              const pb = PRIORITY_BADGES[card.priority] || PRIORITY_BADGES.medium
              return (
                <tr key={card.id}
                  onClick={() => onEditCard(card)}
                  className="border-b border-white/[0.03] hover:bg-white/[0.02] cursor-pointer transition-colors">
                  <td className="py-3 px-3 text-white font-medium max-w-[250px] truncate">{card.title || '未命名'}</td>
                  <td className="py-3 px-3 text-dark-300 text-xs">{getColumnTitle(card.columnId)}</td>
                  <td className="py-3 px-3">
                    <span className={`tag-pill ${pb.cls}`}>{pb.label}</span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex flex-wrap gap-1">
                      {cardTags.map(tag => (
                        <span key={tag.id} className="text-[10px] px-1.5 py-0.5 rounded-full"
                          style={{ backgroundColor: tag.color + '20', color: tag.color }}>
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-dark-400 text-xs font-mono">
                    {card.targetDate ? format(new Date(card.targetDate), 'yyyy-MM-dd') : '-'}
                  </td>
                  <td className="py-3 px-3 text-dark-500 text-xs font-mono">
                    {format(new Date(card.updatedAt), 'MM-dd HH:mm')}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
