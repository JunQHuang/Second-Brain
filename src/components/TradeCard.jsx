import React from 'react'
import { Clock, Flag, MessageSquare, GripVertical } from 'lucide-react'
import { format, isPast, isToday } from 'date-fns'

const PRIORITY_COLORS = {
  high: 'border-l-red-400',
  medium: 'border-l-amber-400',
  low: 'border-l-emerald-400',
}

const PRIORITY_DOTS = {
  high: 'bg-red-400',
  medium: 'bg-amber-400',
  low: 'bg-emerald-400',
}

export default function TradeCard({ card, tags, onClick }) {
  const cardTags = (card.tags || []).map(tid => tags.find(t => t.id === tid)).filter(Boolean)
  const hasDate = !!card.targetDate
  const dateObj = hasDate ? new Date(card.targetDate) : null
  const isOverdue = hasDate && isPast(dateObj) && !isToday(dateObj)
  const isTargetToday = hasDate && isToday(dateObj)

  return (
    <div onClick={() => onClick(card)}
      className={`glass-card-hover cursor-pointer border-l-2 ${PRIORITY_COLORS[card.priority] || PRIORITY_COLORS.medium} p-3.5 group`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <h4 className="text-sm font-medium text-white leading-snug line-clamp-2 flex-1">
          {card.title || '未命名'}
        </h4>
        <GripVertical size={14} className="text-dark-600 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5" />
      </div>

      {/* Content preview */}
      {card.content && (
        <p className="text-xs text-dark-400 line-clamp-2 mb-2 leading-relaxed">
          {card.content}
        </p>
      )}

      {/* Tags */}
      {cardTags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {cardTags.map(tag => (
            <span key={tag.id} className="tag-pill text-[10px]"
              style={{ backgroundColor: tag.color + '20', color: tag.color }}>
              {tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {hasDate && (
            <span className={`flex items-center gap-1 text-[11px] ${
              isOverdue ? 'text-red-400' : isTargetToday ? 'text-accent-blue' : 'text-dark-500'
            }`}>
              <Clock size={11} />
              {format(dateObj, 'MM/dd')}
            </span>
          )}
          {(card.notes || []).length > 0 && (
            <span className="flex items-center gap-1 text-[11px] text-dark-500">
              <MessageSquare size={11} />
              {card.notes.length}
            </span>
          )}
        </div>
        <div className={`w-1.5 h-1.5 rounded-full ${PRIORITY_DOTS[card.priority] || PRIORITY_DOTS.medium}`} />
      </div>
    </div>
  )
}
