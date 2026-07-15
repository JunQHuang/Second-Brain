import React, { useState, useEffect } from 'react'
import { X, Trash2, Send, Clock, Tag, Flag, Columns, MessageSquare } from 'lucide-react'

const PRIORITY_OPTIONS = [
  { value: 'high', label: '🔴 高', color: 'text-red-400' },
  { value: 'medium', label: '🟡 中', color: 'text-amber-400' },
  { value: 'low', label: '🟢 低', color: 'text-emerald-400' },
]

export default function CardModal({ card, columns, tags, onSave, onClose, onDelete, onAddNote }) {
  const [form, setForm] = useState({
    title: '',
    content: '',
    columnId: 'watch',
    tags: [],
    priority: 'medium',
    targetDate: '',
  })
  const [noteText, setNoteText] = useState('')

  useEffect(() => {
    if (card) {
      setForm({
        title: card.title || '',
        content: card.content || '',
        columnId: card.columnId || 'watch',
        tags: card.tags || [],
        priority: card.priority || 'medium',
        targetDate: card.targetDate ? card.targetDate.slice(0, 10) : '',
      })
    }
  }, [card])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    onSave({
      ...form,
      targetDate: form.targetDate || null,
    })
  }

  const toggleTag = (tagId) => {
    setForm(prev => ({
      ...prev,
      tags: prev.tags.includes(tagId)
        ? prev.tags.filter(t => t !== tagId)
        : [...prev.tags, tagId],
    }))
  }

  const handleAddNote = () => {
    if (!noteText.trim() || !onAddNote) return
    onAddNote(noteText.trim())
    setNoteText('')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[85vh] glass-card glow-border p-0 animate-scale-in overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
          <h2 className="text-lg font-semibold text-white">
            {card ? '编辑信息卡' : '新建信息卡'}
          </h2>
          <div className="flex items-center gap-2">
            {onDelete && (
              <button onClick={onDelete}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-500/20 transition-colors group">
                <Trash2 size={16} className="text-dark-400 group-hover:text-red-400" />
              </button>
            )}
            <button onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/[0.06] transition-colors">
              <X size={16} className="text-dark-400" />
            </button>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Title */}
          <div>
            <input type="text" placeholder="标题 - 例如: BTC突破关键阻力位"
              value={form.title} onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
              className="input-field text-base font-medium" autoFocus />
          </div>

          {/* Content */}
          <div>
            <textarea placeholder="详细信息 - 分析逻辑、入场理由、止损止盈..."
              value={form.content} onChange={e => setForm(prev => ({ ...prev, content: e.target.value }))}
              rows={4}
              className="input-field resize-none" />
          </div>

          {/* Meta row */}
          <div className="grid grid-cols-3 gap-3">
            {/* Column */}
            <div>
              <label className="flex items-center gap-1.5 text-xs text-dark-400 mb-1.5">
                <Columns size={12} /> 状态
              </label>
              <select value={form.columnId} onChange={e => setForm(prev => ({ ...prev, columnId: e.target.value }))}
                className="input-field">
                {columns.map(col => (
                  <option key={col.id} value={col.id}>{col.title}</option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div>
              <label className="flex items-center gap-1.5 text-xs text-dark-400 mb-1.5">
                <Flag size={12} /> 优先级
              </label>
              <select value={form.priority} onChange={e => setForm(prev => ({ ...prev, priority: e.target.value }))}
                className="input-field">
                {PRIORITY_OPTIONS.map(p => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>

            {/* Target Date */}
            <div>
              <label className="flex items-center gap-1.5 text-xs text-dark-400 mb-1.5">
                <Clock size={12} /> 目标日期
              </label>
              <input type="date" value={form.targetDate}
                onChange={e => setForm(prev => ({ ...prev, targetDate: e.target.value }))}
                className="input-field" />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="flex items-center gap-1.5 text-xs text-dark-400 mb-2">
              <Tag size={12} /> 标签
            </label>
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => {
                const isSelected = form.tags.includes(tag.id)
                return (
                  <button key={tag.id} type="button" onClick={() => toggleTag(tag.id)}
                    className={`tag-pill transition-all duration-200 ${
                      isSelected
                        ? 'ring-1 ring-white/20'
                        : 'opacity-40 hover:opacity-70'
                    }`}
                    style={{ backgroundColor: tag.color + '25', color: tag.color }}>
                    {tag.name}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Notes (only for existing cards) */}
          {card && (
            <div>
              <label className="flex items-center gap-1.5 text-xs text-dark-400 mb-2">
                <MessageSquare size={12} /> 笔记 / 追踪记录
              </label>
              <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                {(card.notes || []).map(note => (
                  <div key={note.id} className="flex gap-2 text-sm">
                    <span className="text-dark-500 text-xs shrink-0 pt-0.5 font-mono">
                      {new Date(note.createdAt).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-dark-200">{note.text}</span>
                  </div>
                ))}
                {(!card.notes || card.notes.length === 0) && (
                  <span className="text-dark-500 text-xs">暂无笔记</span>
                )}
              </div>
              <div className="flex gap-2">
                <input type="text" placeholder="添加笔记..." value={noteText}
                  onChange={e => setNoteText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddNote() } }}
                  className="input-field flex-1" />
                <button type="button" onClick={handleAddNote}
                  className="btn-primary px-3">
                  <Send size={14} />
                </button>
              </div>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/[0.06]">
          <button type="button" onClick={onClose} className="btn-ghost">取消</button>
          <button onClick={handleSubmit} className="btn-primary">
            {card ? '保存修改' : '创建'}
          </button>
        </div>
      </div>
    </div>
  )
}
