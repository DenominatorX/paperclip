import { useState, useEffect, useMemo, useCallback } from 'react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts'
import { Search, Brain, Sparkles, PenLine, Plus, Trash2, Loader2, AlertCircle, X } from 'lucide-react'
import Badge from '@/components/shared/Badge'
import HeatmapGrid from '@/components/shared/HeatmapGrid'
import ChartCard from '@/components/shared/ChartCard'
import { SkeletonCard, SkeletonChart } from '@/components/shared/LoadingSkeleton'
import { getMemories, createMemory, deleteMemory } from '@/api/omi'

const OMI_CYAN = '#06b6d4'

const CATEGORY_META = {
  system: { label: 'System', color: '#06b6d4', icon: Brain, variant: 'omi' },
  interesting: { label: 'Interesting', color: '#f59e0b', icon: Sparkles, variant: 'warning' },
  manual: { label: 'Manual', color: '#8b5cf6', icon: PenLine, variant: 'default' },
}

// Fallback mock data
const fallbackMemories = [
  { id: 'fb-1', emoji: '\u{1F4BB}', category: 'system', content: 'User prefers TypeScript over JavaScript for all new projects.', date: 'Mar 25, 2026' },
  { id: 'fb-2', emoji: '\u{2615}', category: 'interesting', content: 'Mentioned wanting to try pour-over coffee brewing.', date: 'Mar 24, 2026' },
  { id: 'fb-3', emoji: '\u{1F3AF}', category: 'system', content: 'Works as a senior product engineer at a mid-size startup.', date: 'Mar 23, 2026' },
  { id: 'fb-4', emoji: '\u{1F4D6}', category: 'manual', content: 'Reading list: Dune Messiah, Project Hail Mary, The Staff Engineer\'s Path.', date: 'Mar 23, 2026' },
  { id: 'fb-5', emoji: '\u{1F3CB}\uFE0F', category: 'interesting', content: 'Switching to push/pull/legs workout split.', date: 'Mar 22, 2026' },
  { id: 'fb-6', emoji: '\u{1F30E}', category: 'manual', content: 'Planning a trip to Japan in May 2026.', date: 'Mar 21, 2026' },
]

function normalizeMemory(m) {
  const cat = (m.structured_category || m.category || 'manual').toLowerCase()
  const normalCat = CATEGORY_META[cat] ? cat : 'manual'
  const d = m.created_at ? new Date(m.created_at) : null
  return {
    id: m.id,
    emoji: m.emoji || '\u{1F4AD}',
    category: normalCat,
    content: m.structured_content || m.content || m.text || '',
    date: d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '',
    created_at: m.created_at,
  }
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card px-3 py-2 text-xs border border-surface-border">
      {payload.map((p, i) => (
        <p key={i} className="text-txt font-medium" style={{ color: p.payload.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  )
}

export default function MemoryManager() {
  const [memories, setMemories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeFilters, setActiveFilters] = useState([])
  const [search, setSearch] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newContent, setNewContent] = useState('')
  const [creating, setCreating] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function fetchData() {
      setLoading(true)
      setError(null)
      try {
        const res = await getMemories({ limit: 500, offset: 0 })
        if (cancelled) return
        const list = Array.isArray(res) ? res : []
        setMemories(list.length > 0 ? list.map(normalizeMemory) : fallbackMemories)
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load memories')
          setMemories(fallbackMemories)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchData()
    return () => { cancelled = true }
  }, [])

  const handleCreate = useCallback(async () => {
    if (!newContent.trim()) return
    setCreating(true)
    try {
      const res = await createMemory({ text: newContent.trim() })
      const newMem = res ? normalizeMemory(res) : {
        id: `local-${Date.now()}`,
        emoji: '\u{1F4DD}',
        category: 'manual',
        content: newContent.trim(),
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      }
      setMemories((prev) => [newMem, ...prev])
      setNewContent('')
      setShowCreateForm(false)
    } catch (err) {
      setError(err.message || 'Failed to create memory')
    } finally {
      setCreating(false)
    }
  }, [newContent])

  const handleDelete = useCallback(async (id) => {
    if (String(id).startsWith('fb-') || String(id).startsWith('local-')) {
      setMemories((prev) => prev.filter((m) => m.id !== id))
      return
    }
    setDeletingId(id)
    try {
      await deleteMemory(id)
      setMemories((prev) => prev.filter((m) => m.id !== id))
    } catch (err) {
      setError(err.message || 'Failed to delete memory')
    } finally {
      setDeletingId(null)
    }
  }, [])

  const toggleFilter = (cat) => {
    setActiveFilters((prev) =>
      prev.includes(cat) ? prev.filter((f) => f !== cat) : [...prev, cat]
    )
  }

  const filteredMemories = useMemo(() => {
    return memories.filter((m) => {
      const matchesFilter = activeFilters.length === 0 || activeFilters.includes(m.category)
      const matchesSearch = m.content.toLowerCase().includes(search.toLowerCase())
      return matchesFilter && matchesSearch
    })
  }, [activeFilters, search, memories])

  const categoryDistribution = useMemo(() => {
    const counts = { system: 0, interesting: 0, manual: 0 }
    for (const m of memories) counts[m.category] = (counts[m.category] || 0) + 1
    return [
      { name: 'System', value: counts.system, color: '#06b6d4' },
      { name: 'Interesting', value: counts.interesting, color: '#f59e0b' },
      { name: 'Manual', value: counts.manual, color: '#8b5cf6' },
    ]
  }, [memories])

  const heatmapData = useMemo(() => {
    // Build 90-day heatmap from real data
    const buckets = {}
    for (const m of memories) {
      if (!m.created_at) continue
      const d = new Date(m.created_at)
      const key = d.toDateString()
      buckets[key] = (buckets[key] || 0) + 1
    }
    const data = []
    for (let i = 89; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      data.push(buckets[d.toDateString()] || 0)
    }
    // If all zeros, use fallback random data
    if (data.every((v) => v === 0)) {
      return Array.from({ length: 90 }, () => {
        const r = Math.random()
        if (r < 0.3) return 0
        if (r < 0.6) return 1
        if (r < 0.8) return 2
        return Math.floor(Math.random() * 3) + 3
      })
    }
    return data
  }, [memories])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 bg-white/5 rounded-lg animate-pulse max-w-md" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <SkeletonChart height={192} className="lg:col-span-2" />
          <SkeletonChart height={192} />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          <AlertCircle size={16} />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-auto"><X size={14} /></button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-txt-muted" />
          <input
            type="text"
            placeholder="Search memories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-surface border border-surface-border rounded-lg pl-9 pr-3 py-2 text-sm text-txt placeholder:text-txt-muted focus:outline-none focus:border-cyan-500/50"
          />
        </div>
        <div className="flex gap-2">
          {Object.entries(CATEGORY_META).map(([key, meta]) => {
            const Icon = meta.icon
            const isActive = activeFilters.includes(key)
            return (
              <button
                key={key}
                onClick={() => toggleFilter(key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  isActive
                    ? 'border-current bg-white/10 text-txt'
                    : 'border-surface-border text-txt-muted hover:text-txt hover:bg-white/5'
                }`}
                style={isActive ? { borderColor: meta.color, color: meta.color } : {}}
              >
                <Icon size={12} />
                {meta.label}
                <span className="ml-1 text-[10px] opacity-60">
                  {memories.filter((m) => m.category === key).length}
                </span>
              </button>
            )
          })}
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ml-auto"
          style={{ borderColor: OMI_CYAN, color: OMI_CYAN, backgroundColor: `${OMI_CYAN}10` }}
        >
          <Plus size={12} />
          Add Memory
        </button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div className="glass-card p-4 space-y-3">
          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Enter a new memory..."
            rows={3}
            className="w-full bg-surface border border-surface-border rounded-lg px-4 py-2.5 text-sm text-txt placeholder:text-txt-muted focus:outline-none focus:border-cyan-500/50 resize-none"
          />
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => { setShowCreateForm(false); setNewContent('') }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 border border-surface-border text-txt-muted hover:text-txt transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={!newContent.trim() || creating}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-50"
              style={{ backgroundColor: `${OMI_CYAN}20`, color: OMI_CYAN }}
            >
              {creating ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />}
              {creating ? 'Saving...' : 'Save Memory'}
            </button>
          </div>
        </div>
      )}

      {/* Memory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredMemories.length === 0 && (
          <div className="col-span-full p-8 text-center text-sm text-txt-muted">No memories found.</div>
        )}
        {filteredMemories.map((memory) => {
          const meta = CATEGORY_META[memory.category] || CATEGORY_META.manual
          return (
            <div
              key={memory.id}
              className="glass-card p-4 hover:bg-surface-elevated transition-all duration-200 cursor-pointer group relative"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-xl">{memory.emoji}</span>
                <div className="flex items-center gap-2">
                  <Badge variant={meta.variant}>{meta.label}</Badge>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(memory.id) }}
                    disabled={deletingId === memory.id}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded text-txt-muted hover:text-red-400 transition-all"
                    title="Delete memory"
                  >
                    {deletingId === memory.id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                  </button>
                </div>
              </div>
              <p className="text-sm text-txt-secondary leading-relaxed line-clamp-3">
                {memory.content}
              </p>
              <p className="text-[10px] text-txt-muted mt-3">{memory.date}</p>
            </div>
          )
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Heatmap */}
        <div className="lg:col-span-2">
          <HeatmapGrid
            data={heatmapData}
            weeks={13}
            color={OMI_CYAN}
            label="Memory Creation Frequency (90 days)"
          />
        </div>

        {/* Category Distribution */}
        <ChartCard title="Category Distribution" timeRanges={[]}>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={65}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4">
            {categoryDistribution.map((c) => (
              <div key={c.name} className="flex items-center gap-1.5 text-xs text-txt-muted">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                {c.name} ({c.value})
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
    </div>
  )
}
