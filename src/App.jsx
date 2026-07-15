import React, { useState, useEffect, useCallback } from 'react'
import TitleBar from './components/TitleBar'
import Sidebar from './components/Sidebar'
import CommandPalette from './components/CommandPalette'
import KanbanView from './views/KanbanView'
import TodoView from './views/TodoView'
import MindMapView from './views/MindMapView'
import SecondhandView from './views/SecondhandView'
import ShowcaseView from './views/ShowcaseView'
import PlaybookView from './views/PlaybookView'
import AIAgentView from './views/AIAgentView'
import KnowledgeView from './views/KnowledgeView'
import QuantView from './views/QuantView'
import FengShuiView from './views/FengShuiView'
import { useStore } from './store/useStore'

export default function App() {
  const store = useStore()
  const [activeView, setActiveView] = useState('kanban')
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setPaletteOpen(v => !v)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  if (store.loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-400 text-sm">加载中...</span>
        </div>
      </div>
    )
  }

  const renderView = () => {
    switch (activeView) {
      case 'kanban':
        return <KanbanView />
      case 'playbook':
        return <PlaybookView />
      case 'todo':
        return <TodoView />
      case 'mindmap':
        return <MindMapView />
      case 'secondhand':
        return <SecondhandView />
      case 'showcase':
        return <ShowcaseView />
      case 'quant':
        return <QuantView />
      case 'fengshui':
        return <FengShuiView />
      case 'agent':
        return <AIAgentView />
      case 'knowledge':
        return <KnowledgeView />
      default:
        return <KanbanView />
    }
  }

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      <TitleBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeView={activeView} onViewChange={setActiveView} />
        <main className="flex-1 overflow-hidden">
          {renderView()}
        </main>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onNavigate={setActiveView} />
    </div>
  )
}
