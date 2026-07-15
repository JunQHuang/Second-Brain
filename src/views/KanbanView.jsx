import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Bold, Highlighter, Timer, Play, Pause, RotateCcw, Save, Type, Plus, Trash2, Check, Undo2, Redo2, ArrowRight, Flag, Clock, AlarmClock, X, ShoppingCart, LogOut } from 'lucide-react'

const FONT_SIZES = [
  { label: '小', value: '12px' },
  { label: '中', value: '14px' },
  { label: '大', value: '18px' },
]

function scanTradeMarks(html) {
  if (!html) return { buy: [], sell: [] }
  const tmp = document.createElement('div')
  tmp.innerHTML = html
  const buy = [], sell = []
  tmp.querySelectorAll('[data-trade]').forEach(el => {
    const text = el.textContent.trim()
    if (!text) return
    if (el.getAttribute('data-trade') === 'buy') buy.push(text)
    else if (el.getAttribute('data-trade') === 'sell') sell.push(text)
  })
  return { buy, sell }
}

function RichEditor({ storageKey, placeholder, showCheck, onTradeMarksChange }) {
  const editorRef = useRef(null)
  const [saved, setSaved] = useState(true)
  const [activeFontSize, setActiveFontSize] = useState('14px')
  const saveTimerRef = useRef(null)

  useEffect(() => {
    fetch('/api/load').then(r => r.json()).then(data => {
      if (data[storageKey]?.content && editorRef.current) {
        editorRef.current.innerHTML = data[storageKey].content
        if (onTradeMarksChange) onTradeMarksChange(scanTradeMarks(data[storageKey].content))
      }
    }).catch(() => {
      const content = localStorage.getItem(storageKey)
      if (content && editorRef.current) {
        editorRef.current.innerHTML = content
        if (onTradeMarksChange) onTradeMarksChange(scanTradeMarks(content))
      }
    })
  }, [storageKey])

  const persistNow = useCallback(() => {
    if (!editorRef.current) return
    const html = editorRef.current.innerHTML
    localStorage.setItem(storageKey, html)
    fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: storageKey, content: html }),
    }).then(() => setSaved(true)).catch(() => setSaved(true))
    if (onTradeMarksChange) onTradeMarksChange(scanTradeMarks(html))
  }, [storageKey, onTradeMarksChange])

  const handleInput = useCallback(() => {
    setSaved(false)
    clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(persistNow, 800)
  }, [persistNow])

  const moveCursorAfter = (node) => {
    const sel = window.getSelection()
    const r = document.createRange()
    r.setStartAfter(node)
    r.collapse(true)
    sel.removeAllRanges()
    sel.addRange(r)
  }

  const wrapSelectionHTML = (openTag, closeTag) => {
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return false
    const text = sel.toString()
    document.execCommand('insertHTML', false, openTag + text + closeTag)
    return true
  }

  const findAncestorWithFmt = (node, styleKey) => {
    let el = node?.nodeType === 3 ? node.parentElement : node
    while (el && el !== editorRef.current) {
      if (el.getAttribute && el.getAttribute('data-fmt') === styleKey) return el
      el = el.parentElement
    }
    return null
  }

  const toggleWrap = (styleKey, openTag, closeTag) => {
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return
    const range = sel.getRangeAt(0)
    const existing = findAncestorWithFmt(range.startContainer, styleKey)
    if (existing) {
      const frag = document.createDocumentFragment()
      while (existing.firstChild) frag.appendChild(existing.firstChild)
      existing.parentNode.replaceChild(frag, existing)
      sel.removeAllRanges()
    } else {
      const text = sel.toString()
      if (!text.trim()) return
      const tmp = document.createElement('div')
      tmp.innerHTML = openTag + text + closeTag
      const wrapper = tmp.firstChild
      range.deleteContents()
      range.insertNode(wrapper)
      sel.removeAllRanges()
      const r = document.createRange()
      r.selectNodeContents(wrapper)
      sel.addRange(r)
    }
    persistNow()
  }

  const execFormat = (command, value) => {
    if (command === 'highlight') {
      toggleWrap('hl', '<span data-fmt="hl" style="background-color:#fef08a;border-radius:2px;padding:0 1px">', '</span>')
    } else if (command === 'tag') {
      toggleWrap('tag', '<span data-fmt="tag" style="color:#3b82f6;background:#eff6ff;padding:1px 5px;border-radius:3px;margin:0 2px">', '</span>')
    } else if (command === 'trade-buy') {
      toggleWrap('trade-buy', '<span data-fmt="trade-buy" data-trade="buy" style="background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;font-weight:800;padding:2px 8px;border-radius:4px;margin:0 3px;font-size:13px;letter-spacing:0.5px;box-shadow:0 1px 3px rgba(34,197,94,0.3)">', '</span>')
    } else if (command === 'trade-sell') {
      toggleWrap('trade-sell', '<span data-fmt="trade-sell" data-trade="sell" style="background:linear-gradient(135deg,#3b82f6,#2563eb);color:#fff;font-weight:800;padding:2px 8px;border-radius:4px;margin:0 3px;font-size:13px;letter-spacing:0.5px;box-shadow:0 1px 3px rgba(59,130,246,0.3)">', '</span>')
    } else if (command === 'fontSize') {
      if (wrapSelectionHTML(`<span style="font-size:${value}">`, '</span>')) {
        setActiveFontSize(value)
      }
      persistNow()
    } else if (command === 'bold') {
      document.execCommand('bold', false, null)
      persistNow()
    } else {
      document.execCommand(command, false, value)
      persistNow()
    }
  }

  const handleKeyDown = (e) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 'b') { e.preventDefault(); execFormat('bold') }
      if (e.key === 'h') { e.preventDefault(); execFormat('highlight') }
    }
  }

  return (
    <div className="flex flex-col h-full min-w-0 overflow-hidden">
      <div className="flex items-center flex-wrap gap-0.5 px-3 py-1.5 border-b border-teal-50 shrink-0" onMouseDown={e => e.preventDefault()}>
        <button onClick={() => execFormat('bold')}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-teal-50 text-slate-400 hover:text-slate-700 transition-colors"
          title="加粗 (选中文字后点击)">
          <Bold size={14} />
        </button>
        <button onClick={() => execFormat('highlight')}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-yellow-50 text-yellow-500 hover:text-yellow-600 transition-colors"
          title="荧光笔 (选中文字后点击)">
          <Highlighter size={14} />
        </button>
        <button onClick={() => { editorRef.current?.focus(); document.execCommand('insertText', false, ' \u27F6 '); persistNow() }}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-teal-50 text-slate-400 hover:text-slate-600 transition-colors"
          title="插入箭头">
          <ArrowRight size={14} />
        </button>
        {showCheck && (<>
          <button onClick={() => execFormat('tag')}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-blue-50 text-blue-400 hover:text-blue-600 transition-colors text-[10px] font-bold"
            title="时间标签 (选中文字后点击)">
            标
          </button>
          <div className="w-px h-4 bg-emerald-100 mx-0.5" />
          <button onClick={() => execFormat('trade-buy')}
            className="h-7 px-2 flex items-center gap-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 hover:text-emerald-700 transition-colors text-[10px] font-black"
            title="标记买入 (选中股票名后点击)">
            <ShoppingCart size={11} /> 标买
          </button>
          <button onClick={() => execFormat('trade-sell')}
            className="h-7 px-2 flex items-center gap-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-500 hover:text-blue-600 transition-colors text-[10px] font-black"
            title="标记卖出 (选中股票名后点击)">
            <LogOut size={11} /> 标卖
          </button>
          <button onClick={() => { editorRef.current?.focus(); const s=window.getSelection(); if(s&&s.rangeCount){ const r=s.getRangeAt(0); r.collapse(false); r.insertNode(document.createTextNode(' ✅')); r.collapse(false) } persistNow() }}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-emerald-50 text-emerald-500 hover:text-emerald-600 transition-colors"
            title="插入打勾">
            <Check size={14} />
          </button>
          <button onClick={() => { editorRef.current?.focus(); const s=window.getSelection(); if(s&&s.rangeCount){ const r=s.getRangeAt(0); r.collapse(false); r.insertNode(document.createTextNode(' 🚩')); r.collapse(false) } persistNow() }}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-red-500 hover:text-red-600 transition-colors"
            title="插入红旗标记">
            <Flag size={14} />
          </button>
        </>)}
        <div className="w-px h-4 bg-teal-100 mx-1" />
        <button onClick={() => { document.execCommand('undo'); persistNow() }}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-teal-50 text-slate-400 hover:text-slate-600 transition-colors"
          title="撤回 (Ctrl+Z)">
          <Undo2 size={14} />
        </button>
        <button onClick={() => { document.execCommand('redo'); persistNow() }}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-teal-50 text-slate-400 hover:text-slate-600 transition-colors"
          title="重做 (Ctrl+Y)">
          <Redo2 size={14} />
        </button>
        <div className="w-px h-4 bg-teal-100 mx-1" />
        {FONT_SIZES.map(fs => (
          <button key={fs.value} onClick={() => execFormat('fontSize', fs.value)}
            className={`h-7 px-2 rounded-lg text-xs font-medium transition-colors ${
              activeFontSize === fs.value
                ? 'bg-teal-50 text-teal-600'
                : 'text-slate-400 hover:text-slate-600 hover:bg-teal-50/50'
            }`}
            title={`字号: ${fs.label}`}>
            {fs.label}
          </button>
        ))}
        <div className="flex-1" />
        <span className={`text-[10px] px-1.5 py-0.5 rounded ${saved ? 'text-emerald-500' : 'text-amber-400'}`}>
          {saved ? '已保存' : '保存中...'}
        </span>
      </div>
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        data-placeholder={placeholder}
        style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
        className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden px-4 py-3 pb-16 text-sm text-gray-800 leading-relaxed focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-gray-300 empty:before:pointer-events-none"
        suppressContentEditableWarning
      />
    </div>
  )
}

const MINUTE_OPTIONS = [1, 2, 3, 5, 10, 15, 20, 30, 45, 60]

function CountdownTimer() {
  const [mode, setMode] = useState('countdown') // countdown | alarm
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-center gap-1 px-2 py-1.5">
        <button onClick={() => setMode('countdown')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
            mode === 'countdown' ? 'bg-[#eef4f6] text-[#4a8a9a]' : 'text-[#9ab0a8] hover:text-[#4a8a9a]'
          }`}>
          <Timer size={12} /> 倒计时
        </button>
        <button onClick={() => setMode('alarm')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
            mode === 'alarm' ? 'bg-[#eef4f6] text-[#4a8a9a]' : 'text-[#9ab0a8] hover:text-[#4a8a9a]'
          }`}>
          <AlarmClock size={12} /> 定时
        </button>
      </div>
      <div className="flex-1 overflow-hidden">
        {mode === 'countdown' ? <CountdownMode /> : <AlarmMode />}
      </div>
    </div>
  )
}

function CountdownMode() {
  const [totalMin, setTotalMin] = useState(5)
  const [seconds, setSeconds] = useState(5 * 60)
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)
  const [picking, setPicking] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (running && seconds > 0) {
      intervalRef.current = setInterval(() => {
        setSeconds(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current)
            setRunning(false)
            setFinished(true)
            if (window.electronAPI?.showNotification) {
              window.electronAPI.showNotification('Second Brain', '倒计时结束 — 请执行 SELL 操作！')
            }
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(intervalRef.current)
  }, [running])

  const total = totalMin * 60
  const progress = total > 0 ? ((total - seconds) / total) * 100 : 0

  const formatTime = (s) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
  }

  const selectMinutes = (m) => {
    setTotalMin(m)
    setSeconds(m * 60)
    setFinished(false)
    setRunning(false)
    setPicking(false)
    clearInterval(intervalRef.current)
  }

  const handleStart = () => { setFinished(false); setRunning(true) }
  const handlePause = () => { setRunning(false) }
  const handleReset = () => {
    setRunning(false)
    setFinished(false)
    setSeconds(totalMin * 60)
    clearInterval(intervalRef.current)
  }

  const r = 52
  const circumference = 2 * Math.PI * r

  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 relative">
      {finished && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-50/90 z-10 rounded-b-2xl animate-pulse">
          <div className="text-center">
            <div className="text-5xl font-black text-red-500 tracking-widest mb-3">SELL</div>
            <p className="text-red-400 text-sm mb-4">计时结束，请执行操作！</p>
            <button onClick={handleReset}
              className="btn-timer bg-red-500 hover:bg-red-600 text-white">
              <RotateCcw size={14} className="inline mr-1.5" />重新开始
            </button>
          </div>
        </div>
      )}

      <div className="relative w-32 h-32 cursor-pointer" onClick={() => { if (!running) setPicking(!picking) }}>
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#e2e8f0" strokeWidth="7" />
          <circle cx="60" cy="60" r={r} fill="none"
            stroke={running ? '#4a8a9a' : '#a0c4cc'}
            strokeWidth="7" strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress / 100)}
            className="transition-all duration-1000" />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30) * (Math.PI / 180)
            const x1 = 60 + 45 * Math.cos(angle)
            const y1 = 60 + 45 * Math.sin(angle)
            const x2 = 60 + 48 * Math.cos(angle)
            const y2 = 60 + 48 * Math.sin(angle)
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#d0dce0" strokeWidth="1.5" />
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-800 font-mono tracking-wider">
            {formatTime(seconds)}
          </span>
          {!running && !finished && (
            <span className="text-[10px] text-[#8aaa9a] mt-1">点击选时间</span>
          )}
        </div>
      </div>

      {picking && !running && (
        <div className="flex flex-wrap justify-center gap-1.5 px-3 animate-fade-in">
          {MINUTE_OPTIONS.map(m => (
            <button key={m} onClick={() => selectMinutes(m)}
              className={`w-9 h-9 rounded-full text-[11px] font-semibold transition-all
                ${totalMin === m
                  ? 'bg-[#4a8a9a] text-white shadow-md shadow-[#4a8a9a]/20'
                  : 'bg-white text-[#6a8a8a] hover:bg-[#f0f5f4] hover:text-[#4a8a9a] border border-[#d0dce0]'
                }`}>
              {m}m
            </button>
          ))}
        </div>
      )}

      {!picking && (
        <div className="flex items-center gap-2">
          {!running ? (
            <button onClick={handleStart}
              className="btn-timer bg-[#4a8a9a] hover:bg-[#3a7a8a] text-white flex items-center gap-1.5 text-xs">
              <Play size={13} /> {seconds < total ? '继续' : '开始'}
            </button>
          ) : (
            <button onClick={handlePause}
              className="btn-timer bg-amber-500 hover:bg-amber-600 text-white flex items-center gap-1.5 text-xs" >
              <Pause size={13} /> 暂停
            </button>
          )}
          <button onClick={handleReset}
            className="btn-timer bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center gap-1.5 text-xs">
            <RotateCcw size={13} /> 重置
          </button>
        </div>
      )}
    </div>
  )
}

function AlarmMode() {
  const [alarms, setAlarms] = useState([])
  const [buyStock, setBuyStock] = useState('')
  const [buyTime, setBuyTime] = useState('')
  const [sellStock, setSellStock] = useState('')
  const [sellTime, setSellTime] = useState('')
  const [triggered, setTriggered] = useState(null)
  const [now, setNow] = useState(new Date())
  const tickRef = useRef(null)

  useEffect(() => {
    const saved = localStorage.getItem('ts-alarms')
    if (saved) try { setAlarms(JSON.parse(saved)) } catch {}
  }, [])

  useEffect(() => {
    tickRef.current = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(tickRef.current)
  }, [])

  useEffect(() => {
    if (triggered) return
    const hh = now.getHours()
    const mm = now.getMinutes()
    const nowStr = `${hh.toString().padStart(2,'0')}:${mm.toString().padStart(2,'0')}`
    const hit = alarms.find(a => a.time === nowStr && !a.fired)
    if (hit) {
      setTriggered(hit)
      if (window.electronAPI?.showNotification) {
        window.electronAPI.showNotification('Second Brain', `${hit.type === 'buy' ? 'BUY' : 'SELL'} ${hit.stock} — ${hit.time}`)
      }
      const updated = alarms.map(a => a.id === hit.id ? { ...a, fired: true } : a)
      setAlarms(updated)
      localStorage.setItem('ts-alarms', JSON.stringify(updated))
    }
  }, [now, alarms, triggered])

  const persistAlarms = (list) => {
    localStorage.setItem('ts-alarms', JSON.stringify(list))
  }

  const addAlarm = (type) => {
    const stock = type === 'buy' ? buyStock : sellStock
    const time = type === 'buy' ? buyTime : sellTime
    if (!time || !stock.trim()) return
    const a = { id: Date.now(), time, stock: stock.trim(), type, label: `${type === 'buy' ? 'BUY' : 'SELL'} ${stock.trim()}`, fired: false }
    const updated = [...alarms, a].sort((x, y) => x.time.localeCompare(y.time))
    setAlarms(updated)
    persistAlarms(updated)
    if (type === 'buy') { setBuyStock(''); setBuyTime('') }
    else { setSellStock(''); setSellTime('') }
  }

  const removeAlarm = (id) => {
    const updated = alarms.filter(a => a.id !== id)
    setAlarms(updated)
    persistAlarms(updated)
  }

  const resetAlarms = () => {
    const updated = alarms.map(a => ({ ...a, fired: false }))
    setAlarms(updated)
    persistAlarms(updated)
  }

  const dismissTriggered = () => setTriggered(null)

  const dayStart = 9 * 60
  const dayEnd = 23 * 60
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const dayProgress = Math.max(0, Math.min(100, ((nowMin - dayStart) / (dayEnd - dayStart)) * 100))

  const timeToPercent = (t) => {
    const [h, m] = t.split(':').map(Number)
    const mins = h * 60 + m
    return Math.max(0, Math.min(100, ((mins - dayStart) / (dayEnd - dayStart)) * 100))
  }

  return (
    <div className="flex flex-col h-full relative">
      {triggered && (
        <div className={`absolute inset-0 flex items-center justify-center z-10 rounded-b-2xl animate-pulse ${
          triggered.type === 'buy' ? 'bg-emerald-50/95' : 'bg-blue-50/95'
        }`}>
          <div className="text-center">
            <div className={`text-3xl font-black tracking-widest mb-1 ${
              triggered.type === 'buy' ? 'text-emerald-500' : 'text-blue-500'
            }`}>{triggered.type === 'buy' ? 'BUY' : 'SELL'}</div>
            <div className={`text-lg font-bold mb-1 ${
              triggered.type === 'buy' ? 'text-emerald-600' : 'text-blue-600'
            }`}>{triggered.stock}</div>
            <p className={`text-sm mb-3 ${triggered.type === 'buy' ? 'text-emerald-400' : 'text-blue-400'}`}>{triggered.time} 到了！</p>
            <button onClick={dismissTriggered}
              className={`btn-timer text-white text-xs ${
                triggered.type === 'buy' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-blue-500 hover:bg-blue-600'
              }`}>
              知道了
            </button>
          </div>
        </div>
      )}

      {/* Current time */}
      <div className="text-center py-1.5">
        <span className="text-lg font-bold font-mono text-slate-800">
          {now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </span>
      </div>

      {/* Timeline bar */}
      <div className="px-3 pb-1.5">
        <div className="relative h-5 bg-teal-100/50 rounded-full overflow-visible">
          <div className="absolute left-0 top-0 h-full bg-gradient-to-r from-teal-200 to-teal-500 rounded-full transition-all duration-1000"
            style={{ width: `${dayProgress}%` }} />
          <div className="absolute top-[-2px] w-2.5 h-[calc(100%+4px)] bg-teal-700 rounded-full shadow-sm transition-all duration-1000"
            style={{ left: `calc(${dayProgress}% - 5px)` }} />
          {alarms.map(a => (
            <div key={a.id}
              className={`absolute top-[-3px] w-0 h-0 transition-all ${a.fired ? 'opacity-40' : ''}`}
              style={{ left: `${timeToPercent(a.time)}%` }}
              title={`${a.time} ${a.label}`}>
              <div className={`w-2 h-[calc(20px+6px)] -ml-1 rounded-full ${
                a.fired ? 'bg-slate-400' : a.type === 'buy' ? 'bg-emerald-400' : 'bg-blue-400'
              }`} />
            </div>
          ))}
        </div>
        <div className="flex justify-between text-[9px] text-slate-400 font-medium mt-0.5 px-0.5">
          <span>9:00</span><span>12:00</span><span>15:00</span><span>18:00</span><span>23:00</span>
        </div>
      </div>

      {/* Add BUY alarm */}
      <div className="flex items-center gap-1 px-2 py-1 border-t border-emerald-100/60 shrink-0">
        <span className="text-[10px] font-black text-emerald-600 w-7 text-center shrink-0">B</span>
        <input value={buyStock} onChange={e => setBuyStock(e.target.value)}
          placeholder="股名"
          onKeyDown={e => e.key === 'Enter' && addAlarm('buy')}
          className="text-[11px] bg-white border border-emerald-200 rounded-lg px-1.5 py-1 outline-none text-slate-600 flex-1 min-w-0 placeholder-emerald-300" />
        <input type="time" value={buyTime} onChange={e => setBuyTime(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addAlarm('buy')}
          className="text-[10px] bg-white border border-emerald-200 rounded-lg px-1 py-1 outline-none text-slate-600 w-[72px] text-center" />
        <button onClick={() => addAlarm('buy')}
          className="h-6 w-6 flex items-center justify-center rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white shrink-0">
          <Plus size={11} />
        </button>
      </div>

      {/* Add SELL alarm */}
      <div className="flex items-center gap-1 px-2 py-1 border-t border-blue-100/60 shrink-0">
        <span className="text-[10px] font-black text-blue-500 w-7 text-center shrink-0">S</span>
        <input value={sellStock} onChange={e => setSellStock(e.target.value)}
          placeholder="股名"
          onKeyDown={e => e.key === 'Enter' && addAlarm('sell')}
          className="text-[11px] bg-white border border-blue-200 rounded-lg px-1.5 py-1 outline-none text-slate-600 flex-1 min-w-0 placeholder-blue-200" />
        <input type="time" value={sellTime} onChange={e => setSellTime(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addAlarm('sell')}
          className="text-[10px] bg-white border border-blue-200 rounded-lg px-1 py-1 outline-none text-slate-600 w-[72px] text-center" />
        <button onClick={() => addAlarm('sell')}
          className="h-6 w-6 flex items-center justify-center rounded-lg bg-blue-500 hover:bg-blue-600 text-white shrink-0">
          <Plus size={11} />
        </button>
      </div>

      {/* Alarm list */}
      <div className="flex-1 overflow-y-auto px-2 py-1 space-y-0.5">
        {alarms.map(a => (
          <div key={a.id}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-lg group text-xs ${
              a.fired ? 'opacity-40 bg-slate-50' : 'hover:bg-slate-50/50'
            }`}>
            <span className={`text-[9px] font-black px-1 py-0.5 rounded shrink-0 ${
              a.type === 'buy'
                ? 'bg-emerald-100 text-emerald-600'
                : 'bg-blue-100 text-blue-500'
            }`}>{a.type === 'buy' ? 'B' : 'S'}</span>
            <span className={`font-mono font-bold text-[11px] shrink-0 ${a.fired ? 'text-slate-400' : 'text-[#4a8a9a]'}`}>{a.time}</span>
            <span className={`flex-1 truncate font-medium ${a.fired ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{a.stock}</span>
            <button onClick={() => removeAlarm(a.id)}
              className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 transition-all shrink-0">
              <X size={11} />
            </button>
          </div>
        ))}
        {alarms.length === 0 && (
          <div className="text-center text-[#b0c4c0] text-[10px] py-3">填股名+时间，到点提醒</div>
        )}
      </div>

      {alarms.some(a => a.fired) && (
        <div className="px-3 py-1 border-t border-teal-50">
          <button onClick={resetAlarms}
            className="w-full text-[10px] text-[#6a9a8a] hover:text-[#4a8a9a] py-0.5 rounded-lg hover:bg-[#f0f5f4] transition-colors">
            重置全部
          </button>
        </div>
      )}
    </div>
  )
}

function TradeMarksPanel({ marks }) {
  const buy = marks?.buy || []
  const sell = marks?.sell || []

  return (
    <>
      {/* 待买入 */}
      <div className="flex-1 min-w-0 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-50/50 border border-emerald-100/60 px-2.5 py-2 overflow-hidden">
        <div className="flex items-center gap-1.5 mb-1">
          <ShoppingCart size={11} className="text-emerald-500" />
          <span className="text-[10px] font-bold text-emerald-600">待买入</span>
          {buy.length > 0 && <span className="text-[9px] text-emerald-400 ml-auto">{buy.length}</span>}
        </div>
        {buy.length > 0 ? (
          <div className="flex flex-col flex-wrap gap-x-4 gap-y-0.5 h-[calc(100%-22px)] content-start overflow-hidden">
            {buy.map((name, i) => (
              <div key={i} className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-[11px] font-bold text-emerald-700 whitespace-nowrap">{name}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-[10px] text-emerald-400 italic">选中股票名 → 点「标买」</div>
        )}
      </div>
      {/* 待卖出 */}
      <div className="flex-1 min-w-0 rounded-xl bg-gradient-to-br from-blue-50 to-blue-50/50 border border-blue-100/60 px-2.5 py-2 overflow-hidden">
        <div className="flex items-center gap-1.5 mb-1">
          <LogOut size={11} className="text-blue-400" />
          <span className="text-[10px] font-bold text-blue-500">待卖出</span>
          {sell.length > 0 && <span className="text-[9px] text-blue-300 ml-auto">{sell.length}</span>}
        </div>
        {sell.length > 0 ? (
          <div className="flex flex-col flex-wrap gap-x-4 gap-y-0.5 h-[calc(100%-22px)] content-start overflow-hidden">
            {sell.map((name, i) => (
              <div key={i} className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                <span className="text-[11px] font-bold text-blue-600 whitespace-nowrap">{name}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-[10px] text-blue-300 italic">选中股票名 → 点「标卖」</div>
        )}
      </div>
    </>
  )
}

function TipsBar() {
  const [tip, setTip] = useState('')
  const textareaRef = useRef(null)

  useEffect(() => {
    fetch('/api/load').then(r => r.json()).then(data => {
      if (data['ts-tip']?.content) setTip(data['ts-tip'].content)
    }).catch(() => {
      setTip(localStorage.getItem('ts-tip') || '')
    })
  }, [])

  const save = (val) => {
    setTip(val)
    localStorage.setItem('ts-tip', val)
    fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'ts-tip', content: val }),
    }).catch(() => {})
  }

  return (
    <div className="flex-1 px-3 py-2 rounded-xl bg-gradient-to-r from-[#f8f0d8] via-[#faf5ea] to-[#f5f8f2] shadow-sm shadow-[#c4a040]/8 flex flex-col overflow-hidden">
      <div className="flex items-center gap-1.5 mb-1 shrink-0">
        <span className="text-[#9a7a1a] text-[10px] font-bold">♦ TIPS</span>
      </div>
      <textarea
        ref={textareaRef}
        value={tip}
        onChange={e => setTip(e.target.value)}
        onBlur={() => save(tip)}
        placeholder="写下最重要的话提醒自己..."
        className="w-full flex-1 min-h-0 bg-transparent text-sm text-gray-700 font-bold outline-none placeholder-gray-300 resize-none leading-relaxed"
      />
    </div>
  )
}

function InfoSourcesBar() {
  const [text, setText] = useState('')
  const [editing, setEditing] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    fetch('/api/load').then(r => r.json()).then(data => {
      if (data['ts-info-sources']?.content) setText(data['ts-info-sources'].content)
    }).catch(() => {
      setText(localStorage.getItem('ts-info-sources') || '')
    })
  }, [])

  const save = (val) => {
    setText(val)
    localStorage.setItem('ts-info-sources', val)
    fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'ts-info-sources', content: val }),
    }).catch(() => {})
  }

  useEffect(() => {
    if (editing && inputRef.current) inputRef.current.focus()
  }, [editing])

  return (
    <div className="shrink-0 panel-card px-4 py-2 flex items-center gap-3 min-h-[40px]">
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="w-1.5 h-1.5 rounded-full bg-[#8a6ac4]" />
        <span className="text-[11px] font-semibold text-[#1a3040] whitespace-nowrap">每日信息来源</span>
      </div>
      {editing ? (
        <input ref={inputRef} value={text}
          onChange={e => setText(e.target.value)}
          onBlur={() => { save(text); setEditing(false) }}
          onKeyDown={e => { if (e.key === 'Enter') { save(text); setEditing(false) } }}
          className="flex-1 min-w-0 text-[11px] text-slate-600 bg-transparent outline-none border-b border-teal-200 py-0.5"
          placeholder="填写每天需要查看的信息渠道、网站、账号等..." />
      ) : (
        <div className="flex-1 min-w-0 text-[11px] text-slate-500 truncate cursor-pointer hover:text-slate-700 py-0.5"
          onClick={() => setEditing(true)}>
          {text || <span className="text-slate-300 italic">点击填写每天需要查看的信息渠道、网站、账号等...</span>}
        </div>
      )}
    </div>
  )
}

export default function KanbanView() {
  const [tradeMarks, setTradeMarks] = useState({ buy: [], sell: [] })

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-[#eef3f1] via-[#f0f5f2] to-[#e8f0ed]">
      {/* Header */}
      <div className="relative flex items-center px-6 py-4 bg-[#f5f8f6]/80">
        <div className="absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-[#c4a040]/50 via-[#d4b860]/30 to-transparent" />
        <h1 className="text-lg font-bold text-[#1a3040]">投研看板</h1>
        <span className="text-[13px] ml-2" title="财运亨通">💰📈</span>
        <span className="text-xs text-[#6a9a88] ml-3">实时信息整合 · 交易执行辅助</span>
      </div>

      {/* Tips + Trade Marks Row */}
      <div className="mx-4 mt-3 flex gap-2.5 shrink-0 h-[16vh] min-h-[100px]">
        <TipsBar />
        <TradeMarksPanel marks={tradeMarks} />
      </div>

      {/* Board */}
      <div className="flex-1 min-h-0 overflow-hidden p-4 flex flex-col gap-3">
        <div className="flex gap-4 flex-1 min-h-0">
          {/* Column 1: 事件信息 */}
          <div className="flex-1 flex flex-col panel-card overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[#e8ede8] bg-gradient-to-r from-[#f8faf8] to-[#faf8f0]">
              <div className="w-2 h-2 rounded-full bg-[#2d9d78]" />
              <span className="text-sm font-semibold text-[#1a3040]">事件信息</span>
            </div>
            <RichEditor storageKey="ts-panel-events" placeholder="在这里输入事件信息、市场动态、消息面..." />
          </div>

          {/* Column 2: 执行计划 */}
          <div className="flex-[1.5] flex flex-col panel-card overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[#e8ede8] bg-gradient-to-r from-[#faf8f0] to-[#f8faf8]">
              <div className="w-2 h-2 rounded-full bg-[#c4a856]" />
              <span className="text-sm font-semibold text-[#1a3040]">执行计划</span>
              <span className="ml-auto text-[9px] text-[#b89030]">♦</span>
            </div>
            <RichEditor storageKey="ts-panel-plan" placeholder="在这里输入执行计划、入场点位、止损止盈..." showCheck onTradeMarksChange={setTradeMarks} />
          </div>

          {/* Column 3: 倒计时器 */}
          <div className="w-[220px] flex flex-col panel-card overflow-hidden shrink-0">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[#e8ede8] bg-gradient-to-r from-[#f8faf8] to-[#f0f6fa]">
              <div className="w-2 h-2 rounded-full bg-[#4a8aaa]" />
              <span className="text-sm font-semibold text-[#1a3040]">倒计时</span>
              <Timer size={14} className="text-[#6a9a88]/50 ml-auto" />
            </div>
            <CountdownTimer />
          </div>
        </div>

        {/* Bottom bar: 信息来源 */}
        <InfoSourcesBar />
      </div>
    </div>
  )
}
