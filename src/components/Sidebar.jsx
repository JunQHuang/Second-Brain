import React from 'react'
import { LayoutDashboard, GitFork, ListTodo, FolderOpen, Sparkles, BookOpen, Bot, BarChart3, Compass, GraduationCap } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'kanban', label: '看板', icon: LayoutDashboard },
  { id: 'playbook', label: '交易秘籍', icon: BookOpen },
  { id: 'todo', label: '待办', icon: ListTodo },
  { id: 'mindmap', label: '图谱', icon: GitFork },
  { id: 'secondhand', label: '第二大脑', icon: FolderOpen },
  { id: 'showcase', label: '展示页面', icon: Sparkles },
  { id: 'quant', label: '量化面板', icon: BarChart3 },
  { id: 'fengshui', label: '风水命盘', icon: Compass },
  { id: 'knowledge', label: '知识库', icon: GraduationCap },
  { id: 'agent', label: 'AI Agent', icon: Bot },
]

export default function Sidebar({ activeView, onViewChange }) {
  return (
    <aside className="w-14 flex flex-col items-center py-4 gap-1 bg-white border-r border-[#e4ece8]">
      <div className="flex flex-col gap-1">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon
          const isActive = activeView === item.id
          return (
            <button key={item.id} onClick={() => onViewChange(item.id)}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 group relative
                ${isActive
                  ? 'bg-[#eef6f2] text-[#2d9d78]'
                  : 'text-[#9ab0a8] hover:text-[#2d9d78] hover:bg-[#f5faf8]'
                }`}>
              <Icon size={18} />
              <span className="absolute left-full ml-2 px-2 py-1 bg-[#1a3040] text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}
