import { useState, useEffect, useMemo } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import {
  Clock,
  CalendarDays,
  Flame,
  Sun,
  Brain,
  Lightbulb,
  AlertCircle,
} from 'lucide-react'
import StatCard from '@/components/shared/StatCard'
import ChartCard from '@/components/shared/ChartCard'
import { SkeletonCard, SkeletonChart } from '@/components/shared/LoadingSkeleton'
import { getConversations, getMemories } from '@/api/omi'

const OMI_CYAN = '#06b6d4'

const categoryColors = {
  Work: '#06b6d4',
  Personal: '#8b5cf6',
  Health: '#10b981',
  Learning: '#f59e0b',
  Social: '#ec4899',
  Other: '#6b7280',
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// --- Fallback mock data ---
const fallbackDurationHistogram = [
  { range: '0-5 min', count: 42 },
  { range: '5-15 min', count: 78 },
  { range: '15-30 min', count: 65 },
  { range: '30-60 min', count: 45 },
  { range: '60+ min', count: 17 },
]

const fallbackCategoryTrends = [
  { week: 'W1', Work: 12, Personal: 8, Health: 4, Learning: 3, Social: 2, Other: 1 },
  { week: 'W2', Work: 14, Personal: 6, Health: 5, Learning: 4, Social: 3, Other: 2 },
  { week: 'W3', Work: 10, Personal: 9, Health: 3, Learning: 5, Social: 4, Other: 1 },
  { week: 'W4', Work: 16, Personal: 7, Health: 6, Learning: 3, Social: 2, Other: 2 },
]

const fallbackHourOfDay = Array.from({ length: 24 }, (_, i) => ({ hour: `${i}:00`, count: Math.floor(Math.random() * 20) }))
const fallbackDayOfWeek = DAY_NAMES.map((d) => ({ day: d, count: Math.floor(Math.random() * 40) + 10 }))

// Helpers
function computeDurationHistogram(conversations) {
  const buckets = { '0-5 min': 0, '5-15 min': 0, '15-30 min': 0, '30-60 min': 0, '60+ min': 0 }
  for (const c of conversations) {
    const m = (c.duration || 0) / 60
    if (m <= 5) buckets['0-5 min']++
    else if (m <= 15) buckets['5-15 min']++
    else if (m <= 30) buckets['15-30 min']++
    else if (m <= 60) buckets['30-60 min']++
    else buckets['60+ min']++
  }
  return Object.entries(buckets).map(([range, count]) => ({ range, count }))
}

function computeCategoryTrends(conversations) {
  // Group by week, count per category
  const weekBuckets = {}
  for (const c of conversations) {
    if (!c.created_at) continue
    const d = new Date(c.created_at)
    const weekStart = new Date(d)
    weekStart.setDate(weekStart.getDate() - weekStart.getDay())
    const weekKey = weekStart.toISOString().slice(0, 10)
    if (!weekBuckets[weekKey]) weekBuckets[weekKey] = {}
    const cat = (c.structured?.category || c.category || 'Other')
    const name = cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase()
    weekBuckets[weekKey][name] = (weekBuckets[weekKey][name] || 0) + 1
  }
  const weeks = Object.keys(weekBuckets).sort()
  return weeks.slice(-8).map((w, i) => {
    const entry = { week: `W${i + 1}` }
    for (const cat of Object.keys(categoryColors)) {
      entry[cat] = weekBuckets[w][cat] || 0
    }
    return entry
  })
}

function computeHourOfDay(conversations) {
  const counts = Array(24).fill(0)
  for (const c of conversations) {
    if (!c.created_at) continue
    const h = new Date(c.created_at).getHours()
    counts[h]++
  }
  return counts.map((count, i) => ({ hour: `${i}:00`, count }))
}

function computeDayOfWeek(conversations) {
  const counts = Array(7).fill(0)
  for (const c of conversations) {
    if (!c.created_at) continue
    counts[new Date(c.created_at).getDay()]++
  }
  return DAY_NAMES.map((day, i) => ({ day, count: counts[i] }))
}

function computeSpeakerParticipation(conversations) {
  let userSegments = 0, otherSegments = 0
  for (const c of conversations) {
    for (const seg of (c.transcript_segments || [])) {
      if (seg.is_user) userSegments++
      else otherSegments++
    }
  }
  const total = userSegments + otherSegments
  if (total === 0) return [{ name: 'You', value: 55, color: OMI_CYAN }, { name: 'Others', value: 45, color: '#8b5cf6' }]
  return [
    { name: 'You', value: Math.round((userSegments / total) * 100), color: OMI_CYAN },
    { name: 'Others', value: Math.round((otherSegments / total) * 100), color: '#8b5cf6' },
  ]
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card px-3 py-2 text-xs border border-surface-border">
      <p className="text-txt-muted mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-txt font-medium" style={{ color: p.color || p.stroke || p.fill }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  )
}

const PieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, name, percent }) => {
  const RADIAN = Math.PI / 180
  const radius = innerRadius + (outerRadius - innerRadius) * 1.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="#9ca3af" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={11}>
      {name} {(percent * 100).toFixed(0)}%
    </text>
  )
}

export default function OmiAnalytics() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [conversations, setConversations] = useState([])
  const [memories, setMemories] = useState([])

  useEffect(() => {
    let cancelled = false
    async function fetchData() {
      setLoading(true)
      setError(null)
      try {
        const [convRes, memRes] = await Promise.all([
          getConversations({ limit: 500, offset: 0 }),
          getMemories({ limit: 500, offset: 0 }),
        ])
        if (cancelled) return
        setConversations(Array.isArray(convRes) ? convRes : [])
        setMemories(Array.isArray(memRes) ? memRes : [])
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load analytics data')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchData()
    return () => { cancelled = true }
  }, [])

  const hasData = conversations.length > 0

  // Computed analytics
  const totalHours = useMemo(() => {
    if (!hasData) return 74.1
    return +(conversations.reduce((s, c) => s + (c.duration || 0), 0) / 3600).toFixed(1)
  }, [conversations, hasData])

  const avgPerDay = useMemo(() => {
    if (!hasData) return 3.2
    const days = new Set(conversations.filter((c) => c.created_at).map((c) => new Date(c.created_at).toDateString()))
    return days.size > 0 ? +(totalHours / days.size).toFixed(1) : 0
  }, [conversations, hasData, totalHours])

  const busiestDay = useMemo(() => {
    if (!hasData) return 'Friday'
    const dow = computeDayOfWeek(conversations)
    const max = dow.reduce((a, b) => a.count > b.count ? a : b)
    return max.day
  }, [conversations, hasData])

  const mostProductiveHour = useMemo(() => {
    if (!hasData) return '9-11am'
    const hod = computeHourOfDay(conversations)
    const sorted = [...hod].sort((a, b) => b.count - a.count)
    if (sorted.length < 2) return sorted[0]?.hour || 'N/A'
    const top = sorted[0]
    const h = parseInt(top.hour)
    const fmt = (n) => {
      if (n === 0 || n === 24) return '12am'
      if (n === 12) return '12pm'
      return n > 12 ? `${n - 12}pm` : `${n}am`
    }
    return `${fmt(h)}-${fmt(h + 2)}`
  }, [conversations, hasData])

  const memoriesPerConv = useMemo(() => {
    if (!hasData || conversations.length === 0) return '0.36'
    return (memories.length / conversations.length).toFixed(2)
  }, [conversations, memories, hasData])

  const durationHistogram = useMemo(() => hasData ? computeDurationHistogram(conversations) : fallbackDurationHistogram, [conversations, hasData])
  const categoryTrends = useMemo(() => {
    if (!hasData) return fallbackCategoryTrends
    const result = computeCategoryTrends(conversations)
    return result.length > 0 ? result : fallbackCategoryTrends
  }, [conversations, hasData])
  const hourOfDay = useMemo(() => hasData ? computeHourOfDay(conversations) : fallbackHourOfDay, [conversations, hasData])
  const dayOfWeek = useMemo(() => hasData ? computeDayOfWeek(conversations) : fallbackDayOfWeek, [conversations, hasData])
  const speakerParticipation = useMemo(() => hasData ? computeSpeakerParticipation(conversations) : [{ name: 'You', value: 55, color: OMI_CYAN }, { name: 'Others', value: 45, color: '#8b5cf6' }], [conversations, hasData])

  const actionsPerConversation = useMemo(() => {
    if (!hasData) {
      return [
        { week: 'W1', avg: 1.8 }, { week: 'W2', avg: 2.1 }, { week: 'W3', avg: 1.5 }, { week: 'W4', avg: 2.4 },
        { week: 'W5', avg: 1.9 }, { week: 'W6', avg: 2.6 }, { week: 'W7', avg: 2.0 }, { week: 'W8', avg: 2.3 },
      ]
    }
    const weekBuckets = {}
    for (const c of conversations) {
      if (!c.created_at) continue
      const d = new Date(c.created_at)
      const weekStart = new Date(d)
      weekStart.setDate(weekStart.getDate() - weekStart.getDay())
      const weekKey = weekStart.toISOString().slice(0, 10)
      if (!weekBuckets[weekKey]) weekBuckets[weekKey] = { totalActions: 0, count: 0 }
      weekBuckets[weekKey].totalActions += (c.structured?.action_items || c.action_items || []).length
      weekBuckets[weekKey].count++
    }
    const weeks = Object.keys(weekBuckets).sort().slice(-8)
    return weeks.map((w, i) => ({
      week: `W${i + 1}`,
      avg: weekBuckets[w].count > 0 ? +(weekBuckets[w].totalActions / weekBuckets[w].count).toFixed(1) : 0,
    }))
  }, [conversations, hasData])

  const sparkHours = useMemo(() => {
    if (!hasData) return [2.8, 3.1, 2.5, 3.6, 3.2, 2.9, 3.4, 3.0, 3.5, 3.2, 2.8, 3.1, 3.4, 3.2]
    const days = []
    for (let i = 13; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i)
      const key = d.toDateString()
      const dayConvs = conversations.filter((c) => c.created_at && new Date(c.created_at).toDateString() === key)
      days.push(+(dayConvs.reduce((s, c) => s + (c.duration || 0), 0) / 3600).toFixed(1))
    }
    return days
  }, [conversations, hasData])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SkeletonChart height={224} />
          <SkeletonChart height={224} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SkeletonChart height={224} />
          <SkeletonChart height={224} />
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
          <span>Failed to load analytics: {error}. Showing sample data.</span>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="Total Hours" value={String(totalHours)} unit="hrs" icon={Clock} color={OMI_CYAN} sparklineData={sparkHours} />
        <StatCard label="Avg / Day" value={String(avgPerDay)} unit="hrs" icon={CalendarDays} color={OMI_CYAN} />
        <StatCard label="Busiest Day" value={busiestDay} icon={Flame} color="#f59e0b" />
        <StatCard label="Most Productive" value={mostProductiveHour} icon={Sun} color="#10b981" />
        <StatCard label="Memories / Conv" value={memoriesPerConv} icon={Brain} color="#8b5cf6" />
        <StatCard label="Total Conversations" value={String(conversations.length || 247)} icon={Lightbulb} color={OMI_CYAN} />
      </div>

      {/* Row 1: Duration + Category Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Conversation Length Distribution" subtitle="Duration histogram" timeRanges={[]}>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={durationHistogram} barSize={36}>
                <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Conversations" fill={OMI_CYAN} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Category Trends" subtitle="Last 8 weeks" timeRanges={[]}>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={categoryTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                {Object.entries(categoryColors).map(([name, color]) => (
                  <Area
                    key={name}
                    type="monotone"
                    dataKey={name}
                    stackId="1"
                    stroke={color}
                    fill={color}
                    fillOpacity={0.3}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Row 2: Hour + Day of Week */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Conversations by Hour of Day" timeRanges={[]}>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourOfDay} barSize={10}>
                <XAxis dataKey="hour" tick={{ fontSize: 9, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={2} />
                <YAxis tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Conversations" fill={OMI_CYAN} radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Conversations by Day of Week" timeRanges={[]}>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dayOfWeek} barSize={28}>
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Conversations" fill={OMI_CYAN} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Row 3: Speaker + Actions per Conversation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Speaker Participation" timeRanges={[]}>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={speakerParticipation}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                  label={PieLabel}
                  labelLine={false}
                >
                  {speakerParticipation.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6">
            {speakerParticipation.map((s) => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs text-txt-muted">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                {s.name} ({s.value}%)
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="Action Items per Conversation" subtitle="Weekly average" timeRanges={[]}>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={actionsPerConversation}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} domain={[0, 'auto']} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="avg"
                  name="Avg Actions"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#f59e0b' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  )
}
