import React from 'react'
import { Minus, Square, X } from 'lucide-react'
import avatar from '../assets/avatar.jpg'

export default function TitleBar() {
  const isElectron = !!window.electronAPI

  return (
    <div className="h-11 flex items-center justify-between px-4 bg-white select-none relative"
      style={{ WebkitAppRegion: 'drag' }}>
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#d4e4dc] to-transparent" />
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl overflow-hidden border border-[#e4ece8] bg-white shadow-sm shadow-[#1a3040]/5">
          <img src={avatar} alt="Second Brain" className="w-full h-full object-cover" draggable="false" />
        </div>
        <span className="text-sm font-bold text-[#1a3040] tracking-wider" style={{letterSpacing:'0.08em'}}>Second Brain</span>
        <span className="text-[9px] text-[#9ab0a8] font-mono">v1.0</span>
      </div>

      {isElectron && (
        <div className="flex items-center gap-0.5" style={{ WebkitAppRegion: 'no-drag' }}>
          <button onClick={() => window.electronAPI.minimize()}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors">
            <Minus size={14} className="text-[#9ab0a8]" />
          </button>
          <button onClick={() => window.electronAPI.maximize()}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors">
            <Square size={11} className="text-[#9ab0a8]" />
          </button>
          <button onClick={() => window.electronAPI.close()}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 transition-colors group">
            <X size={14} className="text-[#9ab0a8] group-hover:text-red-400" />
          </button>
        </div>
      )}
    </div>
  )
}
