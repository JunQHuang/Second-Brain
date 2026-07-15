import React, { useState } from 'react'
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns'
import { zhCN } from 'date-fns/locale'

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

const PRIORITY_DOTS = {
  high: 'bg-red-400',
  medium: 'bg-amber-400',
  low: 'bg-emerald-400',
}

export default function CalendarView({ store, onEditCard }) {
  const { cards, tags } = store
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(monthStart)
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })

  const days = []
  let day = calStart
  while (day <= calEnd) {
    days.push(day)
    day = addDays(day, 1)
  }

  const getCardsForDate = (date) =>
    cards.filter(c => c.targetDate && isSameDay(new Date(c.targetDate), date))

  const selectedCards = getCardsForDate(selectedDate)

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.04]">
        <div>
          <h1 className="text-lg font-semibold text-white">日历视图</h1>
          <p className="text-xs text-dark-400 mt-0.5">按日期查看交易计划</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="btn-ghost p-2">
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-medium text-dark-200 min-w-[120px] text-center">
            {format(currentMonth, 'yyyy年 M月', { locale: zhCN })}
          </span>
          <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="btn-ghost p-2">
            <ChevronRight size={16} />
          </button>
          <button onClick={() => { setCurrentMonth(new Date()); setSelectedDate(new Date()) }}
            className="btn-ghost text-xs ml-2">今天</button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Calendar Grid */}
        <div className="flex-1 p-6 flex flex-col">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 mb-2">
            {WEEKDAYS.map(d => (
              <div key={d} className="text-center text-xs text-dark-500 font-medium py-1">{d}</div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 flex-1 gap-1">
            {days.map((d, i) => {
              const dayCards = getCardsForDate(d)
              const inMonth = isSameMonth(d, currentMonth)
              const today = isToday(d)
              const selected = isSameDay(d, selectedDate)
              return (
                <button key={i} onClick={() => setSelectedDate(d)}
                  className={`relative flex flex-col items-center pt-1.5 rounded-xl transition-all text-xs
                    ${!inMonth ? 'opacity-25' : ''}
                    ${selected ? 'bg-accent-blue/15 border border-accent-blue/30' : 'hover:bg-white/[0.03] border border-transparent'}
                    ${today && !selected ? 'border border-accent-blue/20' : ''}
                  `}>
                  <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs
                    ${today ? 'bg-accent-blue text-white font-bold' : 'text-dark-300'}`}>
                    {format(d, 'd')}
                  </span>
                  {dayCards.length > 0 && (
                    <div className="flex gap-0.5 mt-1">
                      {dayCards.slice(0, 3).map(c => (
                        <div key={c.id} className={`w-1 h-1 rounded-full ${PRIORITY_DOTS[c.priority] || PRIORITY_DOTS.medium}`} />
                      ))}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Selected date detail */}
        <div className="w-72 border-l border-white/[0.04] p-4 overflow-y-auto">
          <h3 className="text-sm font-medium text-dark-200 mb-3">
            {format(selectedDate, 'M月d日 EEEE', { locale: zhCN })}
          </h3>
          {selectedCards.length === 0 ? (
            <p className="text-xs text-dark-600">该日暂无交易计划</p>
          ) : (
            <div className="space-y-2">
              {selectedCards.map(card => {
                const cardTags = (card.tags || []).map(tid => tags.find(t => t.id === tid)).filter(Boolean)
                return (
                  <div key={card.id} onClick={() => onEditCard(card)}
                    className="glass-card-hover p-3 cursor-pointer">
                    <div className="flex items-start gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${PRIORITY_DOTS[card.priority]}`} />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-white truncate">{card.title}</h4>
                        {card.content && (
                          <p className="text-xs text-dark-400 mt-1 line-clamp-2">{card.content}</p>
                        )}
                        {cardTags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {cardTags.map(tag => (
                              <span key={tag.id} className="text-[10px] px-1.5 py-0.5 rounded-full"
                                style={{ backgroundColor: tag.color + '20', color: tag.color }}>
                                {tag.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
