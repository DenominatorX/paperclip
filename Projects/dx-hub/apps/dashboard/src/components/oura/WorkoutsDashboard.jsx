import { useMemo } from 'react'
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { Dumbbell, Clock, Flame, Heart, Route, TrendingUp, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import StatCard from '@/components/shared/StatCard'
import ChartCard from '@/components/shared/ChartCard'
import DataTable from '@/components/shared/DataTable'
import Badge from '@/components/shared/Badge'
import ConnectOuraPrompt from '@/components/oura/ConnectOuraPrompt'
import useOuraStore from '@/stores/useOuraStore'
import useOuraData from '@/hooks/useOuraData'
import { getWorkout } from '@/api/oura'

const tt = {
  contentStyle: {
    backgroundColor: 'rgba(17,17,24,0.95)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '8px',
    fontSize: '12px',
    color: '#e0e0e6',
  },
}

// ── Type colors ───────────────────────────────────────────────────────
const typeColors = {
  Running: '#ef4444',
  running: '#ef4444',
  Cycling: '#f59e0b',
  cycling: '#f59e0b',
  Swimming: '#06b6d4',
  swimming: '#06b6d4',
  'Weight Training': '#8b5cf6',
  weight_training: '#8b5cf6',
  strength_training: '#8b5cf6',
  Yoga: '#22c55e',
  yoga: '#22c55e',
  walking: '#10b981',
  Walking: '#10b981',
  hiking: '#84cc16',
  other: '#6b7585',
}

function getTypeColor(type) {
  return typeColors[type] || typeColors[type?.toLowerCase()] || '#6b7585'
}

function formatType(type) {
  if (!type) return 'Other'
  return type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

// ── Mock Data (fallback) ──────────────────────────────────────────────

const mockWorkouts = [
  { id: 1, date: '2026-03-25', type: 'Running', duration: 42, calories: 420, avgHR: 148, maxHR: 172, distance: '5.2 km' },
  { id: 2, date: '2026-03-24', type: 'Weight Training', duration: 55, calories: 320, avgHR: 118, maxHR: 142, distance: '—' },
  { id: 3, date: '2026-03-23', type: 'Yoga', duration: 60, calories: 180, avgHR: 82, maxHR: 98, distance: '—' },
  { id: 4, date: '2026-03-22', type: 'Cycling', duration: 65, calories: 510, avgHR: 138, maxHR: 165, distance: '22.4 km' },
  { id: 5, date: '2026-03-20', type: 'Running', duration: 35, calories: 380, avgHR: 152, maxHR: 178, distance: '4.5 km' },
  { id: 6, date: '2026-03-19', type: 'Swimming', duration: 45, calories: 350, avgHR: 125, maxHR: 148, distance: '1.8 km' },
  { id: 7, date: '2026-03-18', type: 'Weight Training', duration: 50, calories: 290, avgHR: 115, maxHR: 138, distance: '—' },
  { id: 8, date: '2026-03-16', type: 'Running', duration: 55, calories: 520, avgHR: 145, maxHR: 170, distance: '7.1 km' },
  { id: 9, date: '2026-03-15', type: 'Yoga', duration: 45, calories: 140, avgHR: 78, maxHR: 92, distance: '—' },
  { id: 10, date: '2026-03-14', type: 'Cycling', duration: 90, calories: 680, avgHR: 132, maxHR: 158, distance: '35.0 km' },
  { id: 11, date: '2026-03-12', type: 'Weight Training', duration: 60, calories: 340, avgHR: 120, maxHR: 145, distance: '—' },
  { id: 12, date: '2026-03-11', type: 'Swimming', duration: 40, calories: 310, avgHR: 128, maxHR: 150, distance: '1.5 km' },
  { id: 13, date: '2026-03-09', type: 'Running', duration: 48, calories: 460, avgHR: 150, maxHR: 175, distance: '6.0 km' },
  { id: 14, date: '2026-03-08', type: 'Yoga', duration: 75, calories: 210, avgHR: 80, maxHR: 95, distance: '—' },
  { id: 15, date: '2026-03-06', type: 'Cycling', duration: 50, calories: 390, avgHR: 135, maxHR: 160, distance: '18.5 km' },
]

const columns = [
  {
    key: 'date',
    label: 'Date',
    render: (val) => <span className="text-txt font-medium">{val}</span>,
  },
  {
    key: 'type',
    label: 'Type',
    render: (val) => (
      <span className="inline-flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getTypeColor(val) }} />
        <span className="text-txt-secondary">{formatType(val)}</span>
      </span>
    ),
  },
  {
    key: 'duration',
    label: 'Duration',
    align: 'right',
    render: (val) => <span className="text-txt-secondary">{val} min</span>,
  },
  {
    key: 'calories',
    label: 'Calories',
    align: 'right',
    render: (val) => <span className="text-txt-secondary">{val} kcal</span>,
  },
  {
    key: 'avgHR',
    label: 'Avg HR',
    align: 'right',
    render: (val) => <span className="text-txt-secondary">{val} bpm</span>,
  },
  {
    key: 'maxHR',
    label: 'Max HR',
    align: 'right',
    render: (val) => <span className="text-txt-secondary">{val} bpm</span>,
  },
  {
    key: 'distance',
    label: 'Distance',
    align: 'right',
    render: (val) => <span className="text-txt-secondary">{val}</span>,
  },
]

// ── Component ─────────────────────────────────────────────────────────

export default function WorkoutsDashboard() {
  const isConnected = useOuraStore((s) => s.isConnected)

  const fetchers = useMemo(() => getWorkout, [])
  const { data, loading, error, isAuthError } = useOuraData(fetchers, { days: 30 })

  if (!isConnected) return <ConnectOuraPrompt />
  if (isAuthError) return <ConnectOuraPrompt isAuthError />

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-oura-light" />
      </div>
    )
  }

  const workoutItems = data?.data || []
  const hasData = workoutItems.length > 0

  // Transform API data to table rows
  const workouts = hasData
    ? workoutItems.map((w, i) => ({
        id: i + 1,
        date: w.day || (w.start_datetime ? format(new Date(w.start_datetime), 'yyyy-MM-dd') : '—'),
        type: w.activity ?? w.sport ?? 'other',
        duration: w.total_duration != null ? Math.round(w.total_duration / 60) : (w.duration ?? 0),
        calories: w.calories ?? 0,
        avgHR: w.average_heart_rate ?? 0,
        maxHR: w.max_heart_rate ?? 0,
        distance: w.distance != null ? `${(w.distance / 1000).toFixed(1)} km` : '—',
      }))
    : mockWorkouts

  // Summary stats
  const totalWorkouts = workouts.length
  const avgDuration = totalWorkouts > 0 ? Math.round(workouts.reduce((s, w) => s + w.duration, 0) / totalWorkouts) : 54
  const totalCalories = workouts.reduce((s, w) => s + w.calories, 0)
  const avgHR = totalWorkouts > 0 ? Math.round(workouts.reduce((s, w) => s + w.avgHR, 0) / totalWorkouts) : 124
  const totalDistKm = hasData
    ? workoutItems.reduce((s, w) => s + (w.distance ?? 0), 0) / 1000
    : 101
  const weeksInRange = Math.max(1, Math.ceil(totalWorkouts / 7) || 4)
  const weeklyAvg = (totalWorkouts / weeksInRange).toFixed(1)

  // Workout frequency by week
  const freqMap = {}
  workouts.forEach((w) => {
    const d = new Date(w.date)
    const weekStart = new Date(d)
    weekStart.setDate(d.getDate() - d.getDay())
    const key = format(weekStart, 'MMM d')
    freqMap[key] = (freqMap[key] || 0) + 1
  })
  const freqData = Object.entries(freqMap).map(([week, count]) => ({
    week,
    workouts: count,
  }))
  const mockFreqData = Array.from({ length: 12 }, (_, i) => ({
    week: `W${i + 1}`,
    workouts: [3, 4, 3, 5, 4, 3, 4, 5, 3, 4, 4, 3][i],
  }))

  // Workout type donut
  const typeCountMap = {}
  workouts.forEach((w) => {
    const t = formatType(w.type)
    typeCountMap[t] = (typeCountMap[t] || 0) + 1
  })
  const typeCounts = Object.entries(typeCountMap).map(([name, value]) => ({
    name,
    value,
    color: getTypeColor(name),
  }))

  // Duration histogram
  const buckets = { '30-40': 0, '40-50': 0, '50-60': 0, '60-70': 0, '70-80': 0, '80-90': 0, '90+': 0 }
  workouts.forEach((w) => {
    const d = w.duration
    if (d < 40) buckets['30-40']++
    else if (d < 50) buckets['40-50']++
    else if (d < 60) buckets['50-60']++
    else if (d < 70) buckets['60-70']++
    else if (d < 80) buckets['70-80']++
    else if (d < 90) buckets['80-90']++
    else buckets['90+']++
  })
  const durationBuckets = Object.entries(buckets).map(([range, count]) => ({ range, count }))

  return (
    <div className="space-y-6">
      {error && (
        <div className="px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
          {error}
        </div>
      )}

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="Total Workouts" value={String(totalWorkouts)} icon={Dumbbell} color="#8b5cf6" />
        <StatCard label="Avg Duration" value={String(avgDuration)} unit="min" icon={Clock} color="#f59e0b" />
        <StatCard label="Total Calories" value={totalCalories.toLocaleString()} unit="kcal" icon={Flame} color="#ef4444" />
        <StatCard label="Avg Heart Rate" value={String(avgHR)} unit="bpm" icon={Heart} color="#ec4899" />
        <StatCard label="Total Distance" value={String(Math.round(totalDistKm))} unit="km" icon={Route} color="#22c55e" />
        <StatCard label="Weekly Avg" value={weeklyAvg} unit="sessions" icon={TrendingUp} color="#3b82f6" />
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={workouts}
        searchable
        searchKeys={['type', 'date']}
        pageSize={8}
      />

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Workout Frequency */}
        <ChartCard title="Workout Frequency" subtitle="By week" timeRanges={[]}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={freqData.length > 1 ? freqData : mockFreqData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 7]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...tt} />
              <Bar dataKey="workouts" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Workout Type Donut */}
        <ChartCard title="Workout Types" subtitle="Distribution" timeRanges={[]}>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={typeCounts}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={3}
                dataKey="value"
              >
                {typeCounts.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip {...tt} formatter={(val, name) => [`${val} sessions`, name]} />
              <Legend
                wrapperStyle={{ fontSize: 11, color: '#6b7585' }}
                formatter={(val) => <span className="text-txt-secondary text-xs">{val}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Duration Histogram */}
        <ChartCard title="Duration Distribution" subtitle="Minutes per session" timeRanges={[]}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={durationBuckets}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} label={{ value: 'min', position: 'insideBottomRight', offset: -5, style: { fontSize: 10, fill: '#6b7585' } }} />
              <YAxis tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...tt} formatter={(val) => [`${val} sessions`, 'Count']} />
              <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  )
}
