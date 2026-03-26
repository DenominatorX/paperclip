import { useState, useEffect, useMemo } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import {
  MessageSquare,
  Calendar,
  Brain,
  Zap,
  CheckCircle2,
  Clock,
  Tag,
  TrendingUp,
  AlertCircle,
} from 'lucide-react'
import StatCard from '@/components/shared/StatCard'
import ChartCard from '@/components/shared/ChartCard'
import Badge from '@/components/shared/Badge'
import { SkeletonCard, SkeletonChart, SkeletonRow } from '@/components/shared/LoadingSkeleton'
import { getConversations, getMemories, getActionItems } from '@/api/omi'

const OMI_CYAN = '#06b6d4'

// --- Fallback mock data (used when API returns empty or errors) ---

const fallbackDailyVolume = Array.from({ length: 30 }, (_, i) => ({
  day: `Mar ${i + 1}`,
  conversations: Math.floor(Math.random() * 7) + 1,
}))
fallbackDailyVolume[4].conversations = 0
fallbackDailyVolume[11].conversations = 0

const fallbackCategoryDistribution = [
  { name: 'Work', value: 35, color: '#06b6d4' },
  { name: 'Personal', value: 25, color: '#8b5cf6' },
  { name: 'Health', value: 15, color: '#10b981' },
  { name: 'Learning', value: 12, color: '#f59e0b' },
  { name: 'Social', value: 8, color: '#ec4899' },
  { name: 'Other', value: 5, color: '#6b7280' },
]

const fallbackActionItemStatus = [
  { name: 'Pending', value: 12, color: '#f59e0b' },
  { name: 'In Progress', value: 5, color: '#06b6d4' },
  { name: 'Completed', value: 34, color: '#10b981' },
]

const fallbackRecentActivity = [
  { id: 1, emoji: '\u{1F3E2}', title: 'Weekly standup sync', time: '2 hours ago', category: 'Work', duration: '23 min' },
  { id: 2, emoji: '\u{1F4A1}', title: 'Product brainstorm session', time: '5 hours ago', category: 'Work', duration: '41 min' },
  { id: 3, emoji: '\u{1F3E5}', title: 'Doctor appointment notes', time: 'Yesterday', category: 'Health', duration: '12 min' },
  { id: 4, emoji: '\u{1F4DA}', title: 'Machine learning study notes', time: 'Yesterday', category: 'Learning', duration: '35 min' },
  { id: 5, emoji: '\u{1F37D}\uFE0F', title: 'Dinner plans with Sarah', time: 'Yesterday', category: 'Social', duration: '8 min' },
]

const categoryColorMap = {
  work: '#06b6d4',
  personal: '#8b5cf6',
  health: '#10b981',
  learning: '#f59e0b',
  social: '#ec4899',
  other: '#6b7280',
}

const categoryBadgeVariant = {
  Work: 'omi',
  Personal: 'default',
  Health: 'success',
  Learning: 'warning',
  Social: 'error',
  Other: 'default',
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card px-3 py-2 text-xs border border-surface-border">
      <p className="text-txt-muted">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-txt font-medium" style={{ color: p.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  )
}

const PieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, name, percent }) => {
  const RADIAN = Math.PI / 180
  const radius = innerRadius + (outerRadius - innerRadius) * 1.4
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  if (percent < 0.06) return null
  return (
    <text x={x} y={y} fill="#9ca3af" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={11}>
      {name} {(percent * 100).toFixed(0)}%
    </text>
  )
}

// Helpers to compute stats from raw API data
function computeDailyVolume(conversations) {
  const buckets = {}
  for (const c of conversations) {
    const d = c.created_at ? new Date(c.created_at) : null
    if (!d) continue
    const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    buckets[key] = (buckets[key] || 0) + 1
  }
  // Last 30 days
  const days = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    days.push({ day: key, conversations: buckets[key] || 0 })
  }
  return days
}

function computeCategoryDistribution(conversations) {
  const counts = {}
  for (const c of conversations) {
    const cat = c.structured?.category || c.category || 'Other'
    const name = cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase()
    counts[name] = (counts[name] || 0) + 1
  }
  const colors = { Work: '#06b6d4', Personal: '#8b5cf6', Health: '#10b981', Learning: '#f59e0b', Social: '#ec4899', Other: '#6b7280' }
  return Object.entries(counts).map(([name, value]) => ({
    name,
    value,
    color: colors[name] || '#6b7280',
  }))
}

function computeActionItemStatus(actionItems) {
  let pending = 0, inProgress = 0, completed = 0
  for (const a of actionItems) {
    const s = (a.status || a.completed === true ? 'completed' : 'pending').toLowerCase()
    if (s === 'completed' || s === 'done' || a.completed) completed++
    else if (s === 'in_progress' || s === 'in progress') inProgress++
    else pending++
  }
  return [
    { name: 'Pending', value: pending, color: '#f59e0b' },
    { name: 'In Progress', value: inProgress, color: '#06b6d4' },
    { name: 'Completed', value: completed, color: '#10b981' },
  ]
}

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const now = new Date()
  const diffMs = now - d
  const diffH = Math.floor(diffMs / 3600000)
  if (diffH < 1) return 'Just now'
  if (diffH < 24) return `${diffH} hour${diffH > 1 ? 's' : ''} ago`
  const diffD = Math.floor(diffH / 24)
  if (diffD === 1) return 'Yesterday'
  return `${diffD} days ago`
}

function formatDuration(seconds) {
  if (!seconds) return '0 min'
  const m = Math.round(seconds / 60)
  return `${m} min`
}

function buildRecentActivity(conversations) {
  return conversations.slice(0, 10).map((c) => {
    const cat = c.structured?.category || c.category || 'Other'
    const catName = cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase()
    return {
      id: c.id,
      emoji: c.structured?.emoji || '\u{1F4AC}',
      title: c.structured?.title || c.title || 'Untitled conversation',
      time: timeAgo(c.created_at),
      category: catName,
      duration: formatDuration(c.duration),
    }
  })
}

export default function OmiOverview() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [conversations, setConversations] = useState([])
  const [memories, setMemories] = useState([])
  const [actionItems, setActionItems] = useState([])

  useEffect(() => {
    let cancelled = false
    async function fetchData() {
      setLoading(true)
      setError(null)
      try {
        const [convRes, memRes, actRes] = await Promise.all([
          getConversations({ limit: 500, offset: 0 }),
          getMemories({ limit: 500, offset: 0 }),
          getActionItems({ limit: 500, offset: 0 }),
        ])
        if (cancelled) return
        setConversations(Array.isArray(convRes) ? convRes : [])
        setMemories(Array.isArray(memRes) ? memRes : [])
        setActionItems(Array.isArray(actRes) ? actRes : [])
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load data')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchData()
    return () => { cancelled = true }
  }, [])

  // Compute stats from real data, fall back to mock when empty
  const hasConversations = conversations.length > 0
  const hasActionItems = actionItems.length > 0

  const dailyVolume = useMemo(
    () => hasConversations ? computeDailyVolume(conversations) : fallbackDailyVolume,
    [conversations, hasConversations]
  )

  const categoryDistribution = useMemo(
    () => hasConversations ? computeCategoryDistribution(conversations) : fallbackCategoryDistribution,
    [conversations, hasConversations]
  )

  const actionItemStatus = useMemo(
    () => hasActionItems ? computeActionItemStatus(actionItems) : fallbackActionItemStatus,
    [actionItems, hasActionItems]
  )

  const recentActivity = useMemo(
    () => hasConversations ? buildRecentActivity(conversations) : fallbackRecentActivity,
    [conversations, hasConversations]
  )

  // Stat values
  const totalConversations = hasConversations ? conversations.length : 247
  const todayCount = hasConversations
    ? conversations.filter((c) => {
        const d = c.created_at ? new Date(c.created_at) : null
        return d && d.toDateString() === new Date().toDateString()
      }).length
    : 3
  const totalMemories = memories.length || 89
  const pendingActions = hasActionItems
    ? actionItems.filter((a) => !a.completed && (a.status || '').toLowerCase() !== 'completed').length
    : 12
  const completedActions = hasActionItems
    ? actionItems.filter((a) => a.completed || (a.status || '').toLowerCase() === 'completed').length
    : 34

  const avgDuration = hasConversations
    ? Math.round(conversations.reduce((s, c) => s + (c.duration || 0), 0) / conversations.length / 60)
    : 18

  const topCategory = useMemo(() => {
    if (!hasConversations) return 'Work \u{1F3E2}'
    const counts = {}
    for (const c of conversations) {
      const cat = c.structured?.category || c.category || 'Other'
      counts[cat] = (counts[cat] || 0) + 1
    }
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
    return top ? `${top[0].charAt(0).toUpperCase() + top[0].slice(1)}` : 'Other'
  }, [conversations, hasConversations])

  const completionRate = hasActionItems && actionItems.length > 0
    ? Math.round((completedActions / actionItems.length) * 100)
    : 74

  const sparkConversations = useMemo(() => {
    if (!hasConversations) return [3, 5, 2, 7, 4, 6, 3, 5, 8, 4, 6, 3, 2, 5]
    const days = []
    for (let i = 13; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i)
      const key = d.toDateString()
      days.push(conversations.filter((c) => c.created_at && new Date(c.created_at).toDateString() === key).length)
    }
    return days
  }, [conversations, hasConversations])

  const sparkMemories = useMemo(() => {
    if (memories.length === 0) return [1, 2, 0, 3, 1, 2, 4, 1, 0, 2, 3, 1, 2, 1]
    const days = []
    for (let i = 13; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i)
      const key = d.toDateString()
      days.push(memories.filter((m) => m.created_at && new Date(m.created_at).toDateString() === key).length)
    }
    return days
  }, [memories])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SkeletonChart height={224} />
          <SkeletonChart height={224} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <SkeletonChart height={192} />
          <div className="lg:col-span-2">
            {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
          </div>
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
          <span>Failed to load data: {error}. Showing cached/sample data.</span>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total Conversations" value={String(totalConversations)} icon={MessageSquare} color={OMI_CYAN} sparklineData={sparkConversations} />
        <StatCard label="Today" value={String(todayCount)} icon={Calendar} color={OMI_CYAN} />
        <StatCard label="Total Memories" value={String(totalMemories)} icon={Brain} color="#8b5cf6" sparklineData={sparkMemories} />
        <StatCard label="Active Actions" value={String(pendingActions)} icon={Zap} color="#f59e0b" />
        <StatCard label="Completed Actions" value={String(completedActions)} icon={CheckCircle2} color="#10b981" />
        <StatCard label="Avg Length" value={String(avgDuration)} unit="min" icon={Clock} color={OMI_CYAN} />
        <StatCard label="Top Category" value={topCategory} icon={Tag} color={OMI_CYAN} />
        <StatCard label="Completion Rate" value={`${completionRate}%`} icon={TrendingUp} color="#10b981" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Daily Volume */}
        <ChartCard title="Daily Conversation Volume" subtitle="Last 30 days" timeRanges={['7D', '14D', '30D']} defaultRange="30D">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyVolume} barSize={8}>
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={4} />
                <YAxis tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="conversations" name="Conversations" fill={OMI_CYAN} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Category Distribution */}
        <ChartCard title="Category Distribution" subtitle="All conversations" timeRanges={[]}>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  label={PieLabel}
                  labelLine={false}
                >
                  {categoryDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Action Items Status */}
        <ChartCard title="Action Items Status" timeRanges={[]}>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={actionItemStatus}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={65}
                  paddingAngle={4}
                  dataKey="value"
                  label={PieLabel}
                  labelLine={false}
                >
                  {actionItemStatus.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
            {actionItemStatus.map((s) => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs text-txt-muted">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                {s.name} ({s.value})
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Recent Activity Feed */}
        <div className="glass-card col-span-1 lg:col-span-2 flex flex-col">
          <div className="px-5 pt-4 pb-2">
            <h3 className="text-sm font-semibold text-txt">Recent Activity</h3>
            <p className="text-xs text-txt-muted mt-0.5">Latest conversations</p>
          </div>
          <div className="flex-1 overflow-y-auto max-h-72 px-4 pb-4 space-y-1">
            {recentActivity.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer group"
              >
                <span className="text-xl">{item.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-txt font-medium truncate group-hover:text-cyan-400 transition-colors">
                    {item.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[11px] text-txt-muted">{item.time}</span>
                    <span className="text-txt-muted text-[11px]">&middot;</span>
                    <span className="text-[11px] text-txt-muted">{item.duration}</span>
                  </div>
                </div>
                <Badge variant={categoryBadgeVariant[item.category] || 'default'}>{item.category}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
