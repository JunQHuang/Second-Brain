import React, { useState, useEffect, useCallback } from 'react'
import { Compass, Save, Check, ImageIcon, FileText, RefreshCw, BookOpen, LayoutGrid } from 'lucide-react'
import AnnualGuide2026 from './AnnualGuide2026'

const EMPTY_NOTES = { general: '', qimen: '', ziwei: '' }

export default function FengShuiView() {
  const [notes, setNotes] = useState(EMPTY_NOTES)
  const [images, setImages] = useState({})
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('guide')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      if (window.electronAPI?.fengshuiLoadNotes) {
        const n = await window.electronAPI.fengshuiLoadNotes()
        setNotes({ ...EMPTY_NOTES, ...n })
      } else {
        const raw = localStorage.getItem('fengshui-notes')
        if (raw) setNotes({ ...EMPTY_NOTES, ...JSON.parse(raw) })
      }
      if (window.electronAPI?.fengshuiLoadImages) {
        const imgs = await window.electronAPI.fengshuiLoadImages()
        setImages(imgs || {})
      }
    } catch (e) {
      console.error('加载风水命盘数据失败:', e)
    }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const handleSave = useCallback(async () => {
    try {
      if (window.electronAPI?.fengshuiSaveNotes) {
        await window.electronAPI.fengshuiSaveNotes(notes)
      } else {
        localStorage.setItem('fengshui-notes', JSON.stringify(notes))
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (e) {
      alert('保存失败: ' + e.message)
    }
  }, [notes])

  const updateNote = useCallback((key, value) => {
    setNotes(prev => ({ ...prev, [key]: value }))
    setSaved(false)
  }, [])

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-[#f8f6f0] via-white to-[#f0ece4]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-400 text-sm">加载中...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-[#f8f6f0] via-white to-[#f0ece4] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-[#e4ddd2] bg-white/90 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center">
            <Compass size={18} className="text-amber-600 mr-2" />
            <h1 className="text-lg font-bold text-[#1a3040]">风水命盘</h1>
          </div>
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            <button onClick={() => setActiveTab('guide')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                activeTab === 'guide' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}>
              <BookOpen size={13} />
              2026运势指南
            </button>
            <button onClick={() => setActiveTab('notes')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                activeTab === 'notes' ? 'bg-white text-amber-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}>
              <LayoutGrid size={13} />
              命盘笔记
            </button>
          </div>
        </div>
        {activeTab === 'notes' && (
          <div className="flex items-center gap-2">
            <button onClick={load}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors">
              <RefreshCw size={13} />
              刷新图片
            </button>
            <button onClick={handleSave}
              className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-lg transition-all duration-300 ${
                saved
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                  : 'bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-200'
              }`}>
              {saved ? <Check size={13} /> : <Save size={13} />}
              {saved ? '已保存' : '保存'}
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {activeTab === 'guide' ? (
          <div className="max-w-6xl mx-auto">
            <AnnualGuide2026 />
          </div>
        ) : (
        <div className="max-w-5xl mx-auto space-y-6">

          {/* General Notes */}
          <div className="bg-white rounded-2xl shadow-sm border border-[#e8e0d4] overflow-hidden">
            <div className="px-5 py-3 border-b border-[#e8e0d4] bg-gradient-to-r from-amber-50 to-orange-50">
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-amber-600" />
                <h2 className="font-semibold text-[#1a3040]">分析笔记</h2>
                <span className="text-xs text-[#8a7a6a]">记录命盘分析要点与提示</span>
              </div>
            </div>
            <div className="p-4">
              <textarea
                value={notes.general}
                onChange={e => updateNote('general', e.target.value)}
                placeholder="在此输入整体分析、年运提示、注意事项等..."
                className="w-full h-40 px-4 py-3 rounded-xl border border-gray-200 bg-[#faf8f5] text-sm text-[#1a3040] placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-transparent transition-all leading-relaxed"
              />
            </div>
          </div>

          {/* Two Charts Side by Side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* 奇门遁甲盘 */}
            <div className="bg-white rounded-2xl shadow-sm border border-[#e8e0d4] overflow-hidden">
              <div className="px-5 py-3 border-b border-[#e8e0d4] bg-gradient-to-r from-indigo-50 to-purple-50">
                <h2 className="font-semibold text-[#1a3040] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-indigo-500 text-white text-xs flex items-center justify-center font-bold">奇</span>
                  奇门遁甲盘
                </h2>
              </div>
              <div className="p-4 space-y-4">
                {/* Image */}
                <div className="rounded-xl border-2 border-dashed border-gray-200 bg-[#faf8f5] overflow-hidden flex items-center justify-center min-h-[280px]">
                  {images.qimen ? (
                    <img src={images.qimen} alt="奇门遁甲盘" className="w-full h-auto object-contain max-h-[500px]" />
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-12 text-gray-400">
                      <ImageIcon size={40} strokeWidth={1} />
                      <span className="text-sm">请将图片放入</span>
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">secondhand/fengshui/qimen.png</code>
                    </div>
                  )}
                </div>
                {/* Note */}
                <textarea
                  value={notes.qimen}
                  onChange={e => updateNote('qimen', e.target.value)}
                  placeholder="奇门遁甲盘解读笔记..."
                  className="w-full h-28 px-4 py-3 rounded-xl border border-gray-200 bg-[#faf8f5] text-sm text-[#1a3040] placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent transition-all leading-relaxed"
                />
              </div>
            </div>

            {/* 紫微斗数盘 */}
            <div className="bg-white rounded-2xl shadow-sm border border-[#e8e0d4] overflow-hidden">
              <div className="px-5 py-3 border-b border-[#e8e0d4] bg-gradient-to-r from-rose-50 to-pink-50">
                <h2 className="font-semibold text-[#1a3040] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-rose-500 text-white text-xs flex items-center justify-center font-bold">紫</span>
                  紫微斗数盘
                </h2>
              </div>
              <div className="p-4 space-y-4">
                {/* Image */}
                <div className="rounded-xl border-2 border-dashed border-gray-200 bg-[#faf8f5] overflow-hidden flex items-center justify-center min-h-[280px]">
                  {images.ziwei ? (
                    <img src={images.ziwei} alt="紫微斗数盘" className="w-full h-auto object-contain max-h-[500px]" />
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-12 text-gray-400">
                      <ImageIcon size={40} strokeWidth={1} />
                      <span className="text-sm">请将图片放入</span>
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">secondhand/fengshui/ziwei.png</code>
                    </div>
                  )}
                </div>
                {/* Note */}
                <textarea
                  value={notes.ziwei}
                  onChange={e => updateNote('ziwei', e.target.value)}
                  placeholder="紫微斗数盘解读笔记..."
                  className="w-full h-28 px-4 py-3 rounded-xl border border-gray-200 bg-[#faf8f5] text-sm text-[#1a3040] placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all leading-relaxed"
                />
              </div>
            </div>

          </div>
        </div>
        )}
      </div>
    </div>
  )
}
