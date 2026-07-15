import React, { useState } from 'react'
import { Bot, Heart } from 'lucide-react'
import OpenClawView from './OpenClawView'
import HermesView from './HermesView'

const AGENTS = [
  { id: 'openclaw', label: '小龙虾', icon: Bot, color: '#ef4444', bg: '#fef2f2' },
  { id: 'hermes', label: 'Hermes', icon: Heart, color: '#8b5cf6', bg: '#f5f3ff' },
]

export default function AIAgentView() {
  const [active, setActive] = useState('openclaw')

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-1 px-4 py-2 bg-white border-b border-[#e4ece8]">
        {AGENTS.map(agent => {
          const Icon = agent.icon
          const isActive = active === agent.id
          return (
            <button key={agent.id} onClick={() => setActive(agent.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all ${
                isActive
                  ? 'text-white shadow-sm'
                  : 'text-slate-500 hover:bg-gray-100'
              }`}
              style={isActive ? { backgroundColor: agent.color } : undefined}
            >
              <Icon size={14} />
              {agent.label}
            </button>
          )
        })}
      </div>
      <div className="flex-1 overflow-hidden">
        {active === 'openclaw' ? <OpenClawView /> : <HermesView />}
      </div>
    </div>
  )
}
