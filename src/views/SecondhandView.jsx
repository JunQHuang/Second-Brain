import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { FileText, FolderOpen, ChevronRight, ChevronDown, Search, RefreshCw, File, Zap, Briefcase, GraduationCap, BookOpen, Layers, Brain, Sparkles } from 'lucide-react'

const CATEGORIES = [
  { key: 'all', label: '全部', icon: Layers, color: '#4a8a9a', desc: '所有文件总览', group: null },
  { key: 'skills', label: 'AI Skills', icon: Zap, color: '#f59e0b', desc: 'Agent 工具指南 — 供 OpenClaw 等 AI 读取调用的 Prompt / Skill 文件', folder: 'skills', group: 'ai' },
  { key: 'projects', label: '项目经历', icon: Briefcase, color: '#6366f1', desc: '项目文档、技术方案、架构复盘、作品集', folder: 'projects', group: 'kb' },
  { key: 'interview', label: '面试题库', icon: GraduationCap, color: '#f43f5e', desc: '八股文、算法题解、系统设计、行为面试 Q&A', folder: 'interview', group: 'kb' },
  { key: 'knowledge', label: '知识积累', icon: BookOpen, color: '#10b981', desc: '日常学习笔记、技术博文摘要、读书心得、灵感碎片', folder: 'knowledge', group: 'kb' },
]

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function countFiles(nodes) {
  let count = 0
  for (const n of nodes) {
    if (n.type === 'file') count++
    else if (n.children) count += countFiles(n.children)
  }
  return count
}

function FileTreeItem({ node, depth = 0, search, onPreview }) {
  const [open, setOpen] = useState(depth < 1)
  const isFolder = node.type === 'folder'
  const hasChildren = isFolder && node.children && node.children.length > 0

  const matchesSearch = search
    ? node.name.toLowerCase().includes(search.toLowerCase())
    : true

  const childMatches = isFolder && search
    ? (node.children || []).some(function check(c) {
        if (c.name.toLowerCase().includes(search.toLowerCase())) return true
        if (c.type === 'folder' && c.children) return c.children.some(check)
        return false
      })
    : false

  if (search && !matchesSearch && !childMatches) return null

  return (
    <div>
      <div
        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl cursor-pointer transition-colors group
          ${isFolder ? 'hover:bg-[#eef4f6]' : 'hover:bg-[#f6faf8]'}`}
        style={{ paddingLeft: 12 + depth * 16 }}
        onClick={() => {
          if (isFolder) setOpen(!open)
          else if (onPreview) onPreview(node)
        }}
      >
        {isFolder ? (
          <>
            {open ? <ChevronDown size={14} className="text-[#4a8a9a] shrink-0" /> : <ChevronRight size={14} className="text-[#9ab0a8] shrink-0" />}
            <FolderOpen size={15} className="text-[#c4a856] shrink-0" />
          </>
        ) : (
          <>
            <span className="w-[14px] shrink-0" />
            <File size={14} className="text-[#4a8a9a] shrink-0" />
          </>
        )}
        <span className={`text-sm truncate ${isFolder ? 'font-semibold text-[#1a3040]' : 'text-[#3a5050]'}`}>
          {node.name}
        </span>
        {!isFolder && node.size != null && (
          <span className="ml-auto text-[10px] text-[#9ab0a8] shrink-0">{formatSize(node.size)}</span>
        )}
        {isFolder && hasChildren && (
          <span className="ml-auto text-[10px] text-[#9ab0a8] shrink-0">{node.children.length}</span>
        )}
      </div>
      {isFolder && open && hasChildren && (
        <div>
          {node.children.map((child, i) => (
            <FileTreeItem key={child.name + i} node={child} depth={depth + 1} search={search} onPreview={onPreview} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function SecondhandView() {
  const [tree, setTree] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState(null)
  const [previewContent, setPreviewContent] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')

  const isElectron = !!window.electronAPI?.secondhandList

  const loadTree = useCallback(async () => {
    if (!isElectron) return
    setLoading(true)
    try {
      const data = await window.electronAPI.secondhandList()
      setTree(data || [])
    } catch { setTree([]) }
    setLoading(false)
  }, [isElectron])

  useEffect(() => { loadTree() }, [loadTree])

  const handlePreview = useCallback(async (node) => {
    if (!window.electronAPI?.secondhandReadFile) return
    setPreview(node)
    const ext = node.name.split('.').pop().toLowerCase()
    const textExts = ['txt', 'md', 'json', 'js', 'jsx', 'ts', 'tsx', 'css', 'html', 'py', 'yaml', 'yml', 'toml', 'csv', 'xml', 'log', 'sh', 'bat', 'ps1', 'cfg', 'ini', 'env']
    if (textExts.includes(ext)) {
      const content = await window.electronAPI.secondhandReadFile(node.path)
      setPreviewContent(content || '(无法读取)')
    } else {
      setPreviewContent(`[${ext.toUpperCase()} 文件] 暂不支持预览\n路径: ${node.path}`)
    }
  }, [])

  const activeCat = CATEGORIES.find(c => c.key === activeCategory)

  const filteredTree = useMemo(() => {
    if (activeCategory === 'all') return tree
    const folderName = activeCat?.folder
    if (!folderName) return tree
    const matched = tree.find(n => n.type === 'folder' && n.name.toLowerCase() === folderName.toLowerCase())
    return matched ? (matched.children || []) : []
  }, [tree, activeCategory, activeCat])

  const categoryStats = useMemo(() => {
    const stats = {}
    for (const cat of CATEGORIES) {
      if (cat.key === 'all') {
        stats.all = countFiles(tree)
      } else {
        const matched = tree.find(n => n.type === 'folder' && n.name.toLowerCase() === cat.folder.toLowerCase())
        stats[cat.key] = matched ? countFiles(matched.children || []) : 0
      }
    }
    return stats
  }, [tree])

  const totalFiles = categoryStats.all || 0

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-[#f6faf8] via-white to-[#f2f6f8]">
      <div className="flex items-center px-6 py-4 border-b border-[#e4ece8] bg-white/90">
        <Brain size={18} className="text-indigo-500 mr-2" />
        <h1 className="text-lg font-bold text-[#1a3040]">第二大脑</h1>
        <span className="ml-3 text-xs text-[#8aa09a]">./secondhand 知识库</span>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs text-[#a07d20] bg-[#faf5e7] px-2 py-1 rounded-lg">{totalFiles} 文件</span>
          <button onClick={loadTree} className="w-8 h-8 rounded-xl hover:bg-[#eef4f6] text-[#4a8a9a] flex items-center justify-center transition-colors" title="刷新">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* 分区标签栏 */}
      <div className="px-6 py-3 border-b border-[#e4ece8] bg-white/60 flex items-center gap-2 overflow-x-auto">
        {CATEGORIES.map((cat, idx) => {
          const Icon = cat.icon
          const isActive = activeCategory === cat.key
          const fileCount = categoryStats[cat.key] || 0
          const prevGroup = idx > 0 ? CATEGORIES[idx - 1].group : null
          const showSep = cat.group && cat.group !== prevGroup
          return (
            <React.Fragment key={cat.key}>
              {showSep && (
                <div className="flex items-center gap-1.5 ml-1 mr-0.5">
                  <div className="w-px h-4 bg-gray-200" />
                  <span className="text-[9px] text-[#b0c0ba] font-medium uppercase tracking-wider">
                    {cat.group === 'ai' ? 'AI' : '知识库'}
                  </span>
                </div>
              )}
              <button
                onClick={() => { setActiveCategory(cat.key); setPreview(null); setPreviewContent('') }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap
                  ${isActive
                    ? 'bg-white shadow-sm border border-gray-200 text-[#1a3040]'
                    : 'text-[#8aa09a] hover:text-[#4a6a6a] hover:bg-white/50'}`}
              >
                <Icon size={13} style={{ color: isActive ? cat.color : undefined }} />
                {cat.label}
                {fileCount > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? 'bg-gray-100 text-gray-600' : 'bg-gray-50 text-gray-400'}`}>
                    {fileCount}
                  </span>
                )}
              </button>
            </React.Fragment>
          )
        })}
      </div>

      <div className="flex-1 min-h-0 p-4 flex gap-4 overflow-hidden">
        <div className="w-[280px] panel-card flex flex-col shrink-0 overflow-hidden">
          <div className="px-4 py-3 border-b border-[#edf2ef] flex items-center gap-2">
            {activeCat && <activeCat.icon size={15} style={{ color: activeCat.color }} />}
            <span className="text-sm font-semibold text-[#1a3040]">{activeCat?.label || '文件目录'}</span>
          </div>
          {activeCat && activeCat.key !== 'all' && (
            <div className="px-4 py-2 border-b border-[#edf2ef] bg-[#fafcfb]">
              <p className="text-[10px] text-[#8aa09a] leading-relaxed">{activeCat.desc}</p>
              <p className="text-[10px] text-[#b0c0ba] mt-0.5">📁 ./secondhand/{activeCat.folder}/</p>
            </div>
          )}
          <div className="px-3 py-2 border-b border-[#edf2ef]">
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#b0c0ba]" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="搜索文件名"
                className="w-full h-8 rounded-lg border border-[#e4ece8] bg-[#fbfcfc] pl-8 pr-3 text-xs outline-none text-[#1a3040] placeholder-[#b0c0ba]" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto py-2">
            {!isElectron && (
              <div className="px-4 py-8 text-center text-[#9ab0a8] text-xs">
                请在 Electron 环境下运行以读取本地文件
              </div>
            )}
            {isElectron && filteredTree.length === 0 && !loading && (
              <div className="px-4 py-8 text-center text-[#9ab0a8] text-xs">
                {activeCategory !== 'all' ? (
                  <>
                    <div className="mb-2">该分区暂无文件</div>
                    <div>请在 ./secondhand/{activeCat?.folder}/ 下添加文件</div>
                  </>
                ) : (
                  <>
                    <div className="mb-2">./secondhand 目录为空</div>
                    <div>把文件放到项目的 secondhand 文件夹下即可</div>
                  </>
                )}
              </div>
            )}
            {filteredTree.map((node, i) => (
              <FileTreeItem key={node.name + i} node={node} depth={0} search={search} onPreview={handlePreview} />
            ))}
          </div>
        </div>

        <div className="flex-1 min-h-0 panel-card flex flex-col overflow-hidden">
          {preview ? (
            <>
              <div className="px-4 py-3 border-b border-[#edf2ef] flex items-center gap-2">
                <FileText size={15} className="text-[#4a8a9a]" />
                <span className="text-sm font-semibold text-[#1a3040] truncate">{preview.name}</span>
                {preview.size != null && (
                  <span className="text-[10px] text-[#9ab0a8] ml-2">{formatSize(preview.size)}</span>
                )}
                <button onClick={() => { setPreview(null); setPreviewContent('') }}
                  className="ml-auto text-xs text-[#9ab0a8] hover:text-[#4a8a9a] px-2 py-1 rounded-lg hover:bg-[#eef4f6] transition-colors">
                  关闭
                </button>
              </div>
              <div className="flex-1 overflow-auto p-4">
                <pre className="text-sm text-[#3a5050] font-mono whitespace-pre-wrap leading-relaxed break-all">{previewContent}</pre>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-[#9fb2ad] gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#f3f7f6] flex items-center justify-center">
                {activeCat && activeCat.key !== 'all'
                  ? <activeCat.icon size={24} style={{ color: activeCat.color }} />
                  : <Brain size={24} className="text-[#8aa09a]" />}
              </div>
              <div className="text-center">
                <div className="text-sm font-medium text-[#1a3040]">
                  {activeCat?.key !== 'all' ? activeCat?.label : '第二大脑知识库'}
                </div>
                <div className="text-xs mt-1 text-[#b0c0ba] max-w-xs">
                  {activeCat?.key !== 'all' ? activeCat?.desc : '选择左侧分区浏览，或点击文件预览内容'}
                </div>
              </div>
              {activeCat?.key !== 'all' && (
                <div className="mt-2 flex items-center gap-2">
                  <Sparkles size={12} className="text-amber-400" />
                  <span className="text-[10px] text-[#b0c0ba]">未来可接入 AI 自动学习、温习、模拟面试</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
