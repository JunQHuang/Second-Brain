import React, { useState, useCallback, useRef, useEffect } from 'react'
import ReactFlow, {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  Background,
  Controls,
  MiniMap,
  MarkerType,
  Handle,
  Position,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { Plus, Trash2, Palette } from 'lucide-react'

const NODE_COLORS = [
  { label: '白', value: '#ffffff', border: '#e5e7eb' },
  { label: '蓝', value: '#eff6ff', border: '#93c5fd' },
  { label: '绿', value: '#f0fdf4', border: '#86efac' },
  { label: '黄', value: '#fefce8', border: '#fde047' },
  { label: '红', value: '#fef2f2', border: '#fca5a5' },
  { label: '紫', value: '#faf5ff', border: '#d8b4fe' },
]

function EditableNode({ id, data }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(data.label || '')
  const inputRef = useRef(null)
  const color = NODE_COLORS.find(c => c.value === data.bg) || NODE_COLORS[0]

  useEffect(() => {
    if (editing && inputRef.current) inputRef.current.focus()
  }, [editing])

  const handleBlur = () => {
    setEditing(false)
    if (data.onLabelChange) data.onLabelChange(id, text)
  }

  return (
    <div
      className="relative px-4 py-2.5 rounded-xl shadow-sm min-w-[80px] max-w-[220px] text-center cursor-pointer"
      style={{ backgroundColor: color.value, border: `1.5px solid ${color.border}` }}
      onDoubleClick={() => setEditing(true)}
    >
      <Handle type="target" position={Position.Top} className="!w-2 !h-2 !bg-indigo-400 !border-white" />
      <Handle type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-indigo-400 !border-white" />
      <Handle type="target" position={Position.Left} id="left-t" className="!w-2 !h-2 !bg-indigo-400 !border-white" />
      <Handle type="source" position={Position.Right} id="right-s" className="!w-2 !h-2 !bg-indigo-400 !border-white" />
      {editing ? (
        <input
          ref={inputRef}
          value={text}
          onChange={e => setText(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={e => { if (e.key === 'Enter') handleBlur() }}
          className="bg-transparent text-sm text-gray-800 text-center outline-none w-full"
        />
      ) : (
        <span className="text-sm text-gray-800 font-medium select-none whitespace-pre-wrap break-words">
          {text || '双击编辑'}
        </span>
      )}
    </div>
  )
}

const nodeTypes = { editable: EditableNode }

const DEFAULT_NODES = [
  { id: '1', type: 'editable', position: { x: 300, y: 50 }, data: { label: '核心逻辑', bg: '#eff6ff' } },
  { id: '2', type: 'editable', position: { x: 120, y: 180 }, data: { label: '利多因素', bg: '#f0fdf4' } },
  { id: '3', type: 'editable', position: { x: 480, y: 180 }, data: { label: '利空因素', bg: '#fef2f2' } },
]

const DEFAULT_EDGES = [
  { id: 'e1-2', source: '1', target: '2', markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' }, style: { stroke: '#94a3b8', strokeWidth: 1.5 } },
  { id: 'e1-3', source: '1', target: '3', markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' }, style: { stroke: '#94a3b8', strokeWidth: 1.5 } },
]

function loadMapData() {
  try {
    const raw = localStorage.getItem('ts-mindmap')
    if (raw) return JSON.parse(raw)
  } catch (e) {}
  return null
}

export default function MindMapView() {
  const saved = loadMapData()
  const [nodes, setNodes] = useState(saved?.nodes || DEFAULT_NODES)
  const [edges, setEdges] = useState(saved?.edges || DEFAULT_EDGES)
  const [selectedColor, setSelectedColor] = useState('#ffffff')
  const idCounter = useRef(Math.max(10, ...nodes.map(n => parseInt(n.id) || 0)) + 1)

  const persist = useCallback((ns, es) => {
    const data = { nodes: ns, edges: es }
    localStorage.setItem('ts-mindmap', JSON.stringify(data))
    fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'ts-mindmap', content: JSON.stringify(data) }),
    }).catch(() => {})
  }, [])

  const onLabelChange = useCallback((nodeId, newLabel) => {
    setNodes(nds => {
      const updated = nds.map(n => n.id === nodeId ? { ...n, data: { ...n.data, label: newLabel, onLabelChange } } : n)
      persist(updated, edges)
      return updated
    })
  }, [edges, persist])

  const nodesWithCallbacks = nodes.map(n => ({
    ...n,
    data: { ...n.data, onLabelChange },
  }))

  const onNodesChange = useCallback((changes) => {
    setNodes(nds => {
      const updated = applyNodeChanges(changes, nds)
      persist(updated, edges)
      return updated
    })
  }, [edges, persist])

  const onEdgesChange = useCallback((changes) => {
    setEdges(eds => {
      const updated = applyEdgeChanges(changes, eds)
      persist(nodes, updated)
      return updated
    })
  }, [nodes, persist])

  const onConnect = useCallback((params) => {
    setEdges(eds => {
      const newEdge = {
        ...params,
        markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' },
        style: { stroke: '#94a3b8', strokeWidth: 1.5 },
      }
      const updated = addEdge(newEdge, eds)
      persist(nodes, updated)
      return updated
    })
  }, [nodes, persist])

  const addNode = () => {
    const newId = String(idCounter.current++)
    const newNode = {
      id: newId,
      type: 'editable',
      position: { x: 200 + Math.random() * 200, y: 100 + Math.random() * 200 },
      data: { label: '新节点', bg: selectedColor, onLabelChange },
    }
    setNodes(nds => {
      const updated = [...nds, newNode]
      persist(updated, edges)
      return updated
    })
  }

  const deleteSelected = () => {
    setNodes(nds => {
      const updated = nds.filter(n => !n.selected)
      const removedIds = new Set(nds.filter(n => n.selected).map(n => n.id))
      setEdges(eds => {
        const updatedEdges = eds.filter(e => !e.selected && !removedIds.has(e.source) && !removedIds.has(e.target))
        persist(updated, updatedEdges)
        return updatedEdges
      })
      return updated
    })
  }

  return (
    <div className="h-full flex flex-col bg-gray-50/50">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white">
        <div>
          <h1 className="text-lg font-bold text-gray-800">思维图谱</h1>
          <span className="text-xs text-gray-400">双击节点编辑 · 拖拽连接点创建箭头</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 mr-2">
            {NODE_COLORS.map(c => (
              <button key={c.value} onClick={() => setSelectedColor(c.value)}
                className={`w-5 h-5 rounded-full border-2 transition-all ${selectedColor === c.value ? 'border-indigo-400 scale-110' : 'border-gray-200'}`}
                style={{ backgroundColor: c.value }}
                title={c.label} />
            ))}
          </div>
          <button onClick={addNode} className="btn-primary flex items-center gap-1.5">
            <Plus size={15} /> 添加节点
          </button>
          <button onClick={deleteSelected} className="btn-ghost flex items-center gap-1.5 text-red-400 hover:text-red-500 hover:bg-red-50">
            <Trash2 size={15} /> 删除选中
          </button>
        </div>
      </div>

      <div className="flex-1">
        <ReactFlow
          nodes={nodesWithCallbacks}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          deleteKeyCode={['Backspace', 'Delete']}
          className="bg-gray-50"
        >
          <Background color="#e5e7eb" gap={20} size={1} />
          <Controls className="!bg-white !border-gray-200 !shadow-sm" />
          <MiniMap
            nodeColor={(n) => n.data?.bg || '#fff'}
            className="!bg-white !border-gray-200"
            maskColor="rgba(0,0,0,0.05)"
          />
        </ReactFlow>
      </div>
    </div>
  )
}
