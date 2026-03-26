import { useState, useEffect, useCallback } from 'react'
import { Search, Filter, Clock, Zap, ChevronRight, User, Users, AlertCircle, Loader2, Trash2 } from 'lucide-react'
import Badge from '@/components/shared/Badge'
import { SkeletonRow } from '@/components/shared/LoadingSkeleton'
import { getConversations, getConversation, deleteConversation } from '@/api/omi'

const OMI_CYAN = '#06b6d4'

const CATEGORIES = ['All', 'Work', 'Personal', 'Health', 'Learning', 'Social']

const categoryBadgeVariant = {
  Work: 'omi',
  Personal: 'default',
  Health: 'success',
  Learning: 'warning',
  Social: 'error',
}

// Fallback mock data
const fallbackConversations = [
  {
    id: 'fallback-1',
    emoji: '\u{1F3E2}',
    title: 'Weekly standup sync',
    category: 'Work',
    date: 'Mar 25, 2026',
    time: '9:15 AM',
    duration: '23 min',
    actionItems: 3,
    summary: 'Team discussed sprint progress, blockers on the payments integration, and upcoming deadlines for the Q2 launch.',
    actions: [
      { id: 1, text: 'Follow up with Alex on payments API', done: true },
      { id: 2, text: 'Prepare demo slides for Thursday', done: false },
    ],
    transcript: [
      { speaker: 'User', time: '0:00', text: 'Good morning everyone. Let\'s go through the sprint updates.' },
      { speaker: 'Alex', time: '0:12', text: 'Sure. So the payments integration is about 80% done.' },
    ],
  },
]

function normalizeConversation(c) {
  const s = c.structured || {}
  const cat = s.category || c.category || 'Other'
  const catName = cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase()
  const d = c.created_at ? new Date(c.created_at) : null
  const durationMin = c.duration ? Math.round(c.duration / 60) : 0

  return {
    id: c.id,
    emoji: s.emoji || '\u{1F4AC}',
    title: s.title || c.title || 'Untitled conversation',
    category: catName,
    date: d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '',
    time: d ? d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '',
    duration: `${durationMin} min`,
    actionItems: (s.action_items || c.action_items || []).length,
    summary: s.overview || c.overview || s.summary || '',
    actions: (s.action_items || c.action_items || []).map((a, i) => ({
      id: a.id || i,
      text: a.description || a.text || a,
      done: a.completed || false,
    })),
    transcript: (c.transcript_segments || []).map((seg) => ({
      speaker: seg.is_user ? 'User' : (seg.speaker || seg.person_id ? `Speaker ${seg.speaker_id || ''}` : 'Other'),
      time: seg.start != null ? formatSeconds(seg.start) : '',
      text: seg.text || '',
    })),
    _raw: c,
  }
}

function formatSeconds(sec) {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function ConversationExplorer() {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailData, setDetailData] = useState(null)
  const [deleting, setDeleting] = useState(null)

  // Fetch conversation list
  useEffect(() => {
    let cancelled = false
    async function fetchList() {
      setLoading(true)
      setError(null)
      try {
        const res = await getConversations({ limit: 200, offset: 0 })
        if (cancelled) return
        const list = Array.isArray(res) ? res : []
        if (list.length > 0) {
          const normalized = list.map(normalizeConversation)
          setConversations(normalized)
          setSelectedId(normalized[0].id)
        } else {
          setConversations(fallbackConversations)
          setSelectedId(fallbackConversations[0].id)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load conversations')
          setConversations(fallbackConversations)
          setSelectedId(fallbackConversations[0].id)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchList()
    return () => { cancelled = true }
  }, [])

  // Fetch detail when selection changes (only for real IDs)
  useEffect(() => {
    if (!selectedId || String(selectedId).startsWith('fallback')) {
      setDetailData(null)
      return
    }
    let cancelled = false
    async function fetchDetail() {
      setDetailLoading(true)
      try {
        const res = await getConversation(selectedId)
        if (cancelled) return
        setDetailData(res ? normalizeConversation(res) : null)
      } catch {
        // Silently fall back to list data
        if (!cancelled) setDetailData(null)
      } finally {
        if (!cancelled) setDetailLoading(false)
      }
    }
    fetchDetail()
    return () => { cancelled = true }
  }, [selectedId])

  const handleDelete = useCallback(async (id) => {
    if (String(id).startsWith('fallback')) return
    setDeleting(id)
    try {
      await deleteConversation(id)
      setConversations((prev) => prev.filter((c) => c.id !== id))
      if (selectedId === id) {
        setConversations((prev) => {
          if (prev.length > 0) setSelectedId(prev[0].id)
          return prev
        })
      }
    } catch {
      // Ignore delete errors silently
    } finally {
      setDeleting(null)
    }
  }, [selectedId])

  const selected = detailData || conversations.find((c) => c.id === selectedId) || conversations[0]

  const filtered = conversations.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = categoryFilter === 'All' || c.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  if (loading) {
    return (
      <div className="flex gap-4 h-[calc(100vh-12rem)]">
        <div className="w-2/5 glass-card flex flex-col">
          <div className="p-4 space-y-3 border-b border-surface-border">
            <div className="h-9 bg-white/5 rounded-lg animate-pulse" />
          </div>
          <div className="flex-1 overflow-y-auto">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)}
          </div>
        </div>
        <div className="w-3/5 glass-card flex items-center justify-center">
          <Loader2 size={24} className="animate-spin text-txt-muted" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-4 h-[calc(100vh-12rem)]">
      {/* Error banner */}
      {error && (
        <div className="absolute top-0 left-0 right-0 z-10 flex items-center gap-2 px-4 py-2 bg-red-500/10 border-b border-red-500/20 text-red-400 text-xs">
          <AlertCircle size={14} />
          <span>{error} — showing sample data.</span>
        </div>
      )}

      {/* Left Panel */}
      <div className="w-2/5 glass-card flex flex-col">
        {/* Search & Filter */}
        <div className="p-4 space-y-3 border-b border-surface-border">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-txt-muted" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-surface border border-surface-border rounded-lg pl-9 pr-3 py-2 text-sm text-txt placeholder:text-txt-muted focus:outline-none focus:border-cyan-500/50"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={12} className="text-txt-muted" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-surface border border-surface-border rounded-lg px-3 py-1.5 text-xs text-txt focus:outline-none focus:border-cyan-500/50"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <span className="text-[10px] text-txt-muted ml-auto">{filtered.length} conversations</span>
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 && (
            <div className="p-8 text-center text-sm text-txt-muted">No conversations found.</div>
          )}
          {filtered.map((conv) => (
            <button
              key={conv.id}
              onClick={() => setSelectedId(conv.id)}
              className={`w-full text-left px-4 py-3 border-b border-surface-border/50 hover:bg-white/5 transition-colors ${
                conv.id === selectedId ? 'bg-cyan-500/10 border-l-2 border-l-cyan-500' : ''
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span className="text-lg mt-0.5">{conv.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-txt font-medium truncate">{conv.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant={categoryBadgeVariant[conv.category] || 'default'}>{conv.category}</Badge>
                    <span className="text-[10px] text-txt-muted">{conv.date}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-[10px] text-txt-muted">
                    <span className="flex items-center gap-1"><Clock size={9} /> {conv.duration}</span>
                    {conv.actionItems > 0 && (
                      <span className="flex items-center gap-1"><Zap size={9} /> {conv.actionItems} actions</span>
                    )}
                  </div>
                </div>
                <ChevronRight size={14} className="text-txt-muted mt-1 flex-shrink-0" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Panel - Detail */}
      <div className="w-3/5 glass-card flex flex-col overflow-hidden">
        {detailLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 size={24} className="animate-spin text-txt-muted" />
          </div>
        ) : selected ? (
          <>
            {/* Header */}
            <div className="px-5 py-4 border-b border-surface-border">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{selected.emoji}</span>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-txt">{selected.title}</h2>
                  <div className="flex items-center gap-3 mt-1">
                    <Badge variant={categoryBadgeVariant[selected.category] || 'default'}>{selected.category}</Badge>
                    <span className="text-xs text-txt-muted">{selected.date} at {selected.time}</span>
                    <span className="text-xs text-txt-muted flex items-center gap-1"><Clock size={10} /> {selected.duration}</span>
                  </div>
                </div>
                {!String(selected.id).startsWith('fallback') && (
                  <button
                    onClick={() => handleDelete(selected.id)}
                    disabled={deleting === selected.id}
                    className="p-2 rounded-lg text-txt-muted hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    title="Delete conversation"
                  >
                    {deleting === selected.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {/* Summary */}
              {selected.summary && (
                <div className="px-5 py-4 border-b border-surface-border/50">
                  <h3 className="text-xs font-semibold text-txt-muted uppercase tracking-wider mb-2">Overview</h3>
                  <p className="text-sm text-txt-secondary leading-relaxed">{selected.summary}</p>
                </div>
              )}

              {/* Action Items */}
              {selected.actions.length > 0 && (
                <div className="px-5 py-4 border-b border-surface-border/50">
                  <h3 className="text-xs font-semibold text-txt-muted uppercase tracking-wider mb-3">
                    Action Items ({selected.actions.length})
                  </h3>
                  <div className="space-y-2">
                    {selected.actions.map((action) => (
                      <label key={action.id} className="flex items-start gap-2.5 group cursor-pointer">
                        <input
                          type="checkbox"
                          defaultChecked={action.done}
                          className="mt-0.5 rounded border-surface-border bg-surface text-cyan-500 focus:ring-cyan-500/30 focus:ring-offset-0"
                        />
                        <span className={`text-sm ${action.done ? 'text-txt-muted line-through' : 'text-txt'}`}>
                          {action.text}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Transcript */}
              {selected.transcript.length > 0 ? (
                <div className="px-5 py-4">
                  <h3 className="text-xs font-semibold text-txt-muted uppercase tracking-wider mb-3">Transcript</h3>
                  <div className="space-y-3">
                    {selected.transcript.map((seg, i) => {
                      const isUser = seg.speaker === 'User'
                      return (
                        <div key={i} className="flex gap-3">
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                            style={{
                              backgroundColor: isUser ? `${OMI_CYAN}20` : 'rgba(139,92,246,0.15)',
                            }}
                          >
                            {isUser ? (
                              <User size={12} style={{ color: OMI_CYAN }} />
                            ) : (
                              <Users size={12} style={{ color: '#8b5cf6' }} />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span
                                className="text-xs font-semibold"
                                style={{ color: isUser ? OMI_CYAN : '#8b5cf6' }}
                              >
                                {seg.speaker}
                              </span>
                              <span className="text-[10px] text-txt-muted">{seg.time}</span>
                            </div>
                            <p className="text-sm text-txt-secondary leading-relaxed">{seg.text}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ) : (
                <div className="px-5 py-8 text-center text-sm text-txt-muted">
                  No transcript available for this conversation.
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-txt-muted">
            Select a conversation to view details.
          </div>
        )}
      </div>
    </div>
  )
}
