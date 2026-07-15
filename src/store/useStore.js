import { useState, useEffect, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'

const DEFAULT_COLUMNS = [
  { id: 'watch', title: '📡 观察中', color: 'bg-accent-cyan' },
  { id: 'ready', title: '🎯 待执行', color: 'bg-accent-amber' },
  { id: 'active', title: '🔥 持仓中', color: 'bg-accent-emerald' },
  { id: 'done', title: '✅ 已完成', color: 'bg-accent-purple' },
]

const DEFAULT_DATA = {
  cards: [],
  columns: DEFAULT_COLUMNS,
  tags: [
    { id: 'long', name: '做多', color: '#10b981' },
    { id: 'short', name: '做空', color: '#f43f5e' },
    { id: 'crypto', name: '加密', color: '#6366f1' },
    { id: 'stock', name: '股票', color: '#f59e0b' },
    { id: 'forex', name: '外汇', color: '#06b6d4' },
    { id: 'futures', name: '期货', color: '#f97316' },
    { id: 'important', name: '重要', color: '#ef4444' },
  ],
  settings: { theme: 'dark' },
}

function getLocalData() {
  try {
    const raw = localStorage.getItem('second-brain-data') || localStorage.getItem('trade-sentinel-data')
    if (raw) return JSON.parse(raw)
  } catch (e) { /* ignore */ }
  return null
}

function saveLocalData(data) {
  localStorage.setItem('second-brain-data', JSON.stringify(data))
}

export function useStore() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      let loaded = null
      if (window.electronAPI) {
        try { loaded = await window.electronAPI.readData() } catch (e) { /* fallback */ }
      }
      if (!loaded) loaded = getLocalData()
      if (!loaded || !loaded.columns || loaded.columns.length === 0) loaded = DEFAULT_DATA
      if (!loaded.tags) loaded.tags = DEFAULT_DATA.tags
      setData(loaded)
      setLoading(false)
    }
    load()
  }, [])

  const persist = useCallback((newData) => {
    setData(newData)
    saveLocalData(newData)
    if (window.electronAPI) {
      window.electronAPI.writeData(newData).catch(() => {})
    }
  }, [])

  const addCard = useCallback((card) => {
    const newCard = {
      id: uuidv4(),
      title: '',
      content: '',
      columnId: 'watch',
      tags: [],
      priority: 'medium',
      targetDate: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      notes: [],
      ...card,
    }
    const newData = { ...data, cards: [...data.cards, newCard] }
    persist(newData)
    return newCard
  }, [data, persist])

  const updateCard = useCallback((id, updates) => {
    const newData = {
      ...data,
      cards: data.cards.map(c =>
        c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
      ),
    }
    persist(newData)
  }, [data, persist])

  const deleteCard = useCallback((id) => {
    const newData = { ...data, cards: data.cards.filter(c => c.id !== id) }
    persist(newData)
  }, [data, persist])

  const moveCard = useCallback((cardId, toColumnId) => {
    updateCard(cardId, { columnId: toColumnId })
  }, [updateCard])

  const addNote = useCallback((cardId, noteText) => {
    const card = data.cards.find(c => c.id === cardId)
    if (!card) return
    const note = { id: uuidv4(), text: noteText, createdAt: new Date().toISOString() }
    updateCard(cardId, { notes: [...(card.notes || []), note] })
  }, [data, updateCard])

  return {
    data,
    loading,
    addCard,
    updateCard,
    deleteCard,
    moveCard,
    addNote,
    columns: data?.columns || DEFAULT_COLUMNS,
    cards: data?.cards || [],
    tags: data?.tags || DEFAULT_DATA.tags,
  }
}
