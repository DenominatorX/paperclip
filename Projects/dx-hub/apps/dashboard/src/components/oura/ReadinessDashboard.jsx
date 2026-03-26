import { useMemo } from 'react'
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { Activity, Heart, Thermometer, Moon, Zap, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import StatCard from '@/components/shared/StatCard'
import ChartCard from '@/components/shared/ChartCard'
import ScoreRing from '@/components/shared/ScoreRing'
import ConnectOuraPrompt from '@/components/oura/ConnectOuraPrompt'
import useOuraStore from '@/stores/useOuraStore'
import useOuraData from '@/hooks/useOuraData'
import { getDailyReadiness, getDailySleep } from '@/api/oura'

const tt = {
  contentStyle: {
    backgroundColor: 'rgba(17,17,24,0.95)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '8px',
    fontSize: '12px',
    color: '#e0e0e6',
  },
}

// ── Mock Data (fallback) ──────────────────────────────────────────────

const mockContributors = [
  { name: 'Resting Heart Rate', value: 90, color: '#22c55e' },
  { name: 'Activity Balance', value: 80, color: '#22c55e' },
  { name: 'Recovery Index', value: 82, color: '#22c55e' },
  { name: 'Sleep Period', value: 75, color: '#eab308' },
  { name: 'HRV Balance', value: 72, color: '#eab308' },
  { name: 'Previous Night', value: 70, color: '#eab308' },
  { name: 'Sleep Balance', value: 68, color: '#eab308' },
  { name: 'Body Temperature', value: 65, color: '#f97316' },
  { name: 'Previous Day Activity', value: 88, color: '#22c55e' },
]

const mockDays30 = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(2026, 1, 24 + i)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
})

const mockReadinessTrend = mockDays30.map((day, i) => ({
  day,
  score: Math.round(72 + Math.sin(i * 0.25) * 10 + Math.cos(i * 0.15) * 5),
}))

const mockDualTrend = mockDays30.map((day, i) => ({
  day,
  readiness: Math.round(72 + Math.sin(i * 0.25) * 10 + Math.cos(i * 0.15) * 5),
  sleep: Math.round(78 + Math.sin(i * 0.3) * 9 + Math.cos(i * 0.2) * 4),
}))

const mockTempData = mockDays30.map((day, i) => ({
  day,
  deviation: Math.round((Math.sin(i * 0.35) * 0.4 + Math.cos(i * 0.2) * 0.15) * 100) / 100,
}))

// ── Helpers ───────────────────────────────────────────────────────────

function fmtDay(dateStr) {
  return format(new Date(dateStr), 'MMM d')
}

function contribColor(val) {
  if (val >= 80) return '#22c55e'
  if (val >= 60) return '#eab308'
  return '#f97316'
}

// ── Component ─────────────────────────────────────────────────────────

export default function ReadinessDashboard() {
  const isConnected = useOuraStore((s) => s.isConnected)

  const fetchers = useMemo(() => [getDailyReadiness, getDailySleep], [])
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

  const [readinessRes, dailySleepRes] = data || []
  const readiness = readinessRes?.data || []
  const dailySleep = dailySleepRes?.data || []
  const hasData = readiness.length > 0

  const latest = readiness[readiness.length - 1]
  const score = latest?.score ?? 75
  const c = latest?.contributors || {}

  // Contributors bar chart
  const contributors = hasData
    ? [
        { name: 'Resting Heart Rate', value: c.resting_heart_rate ?? 0 },
        { name: 'Activity Balance', value: c.activity_balance ?? 0 },
        { name: 'Recovery Index', value: c.recovery_index ?? 0 },
        { name: 'Sleep Period', value: c.previous_night ?? 0 },
        { name: 'HRV Balance', value: c.hrv_balance ?? 0 },
        { name: 'Previous Night', value: c.previous_night ?? 0 },
        { name: 'Sleep Balance', value: c.sleep_balance ?? 0 },
        { name: 'Body Temperature', value: c.body_temperature ?? 0 },
        { name: 'Previous Day Activity', value: c.previous_day_activity ?? 0 },
      ].map((item) => ({ ...item, color: contribColor(item.value) }))
    : mockContributors

  // Readiness trend
  const readinessTrend = hasData
    ? readiness.map((d) => ({ day: fmtDay(d.day), score: d.score ?? 0 }))
    : mockReadinessTrend

  // Dual trend (readiness vs sleep)
  const dualTrend = hasData
    ? readiness.map((d, i) => ({
        day: fmtDay(d.day),
        readiness: d.score ?? 0,
        sleep: dailySleep[i]?.score ?? 0,
      }))
    : mockDualTrend

  // Temperature deviation
  const tempData = hasData
    ? readiness.map((d) => ({
        day: fmtDay(d.day),
        deviation: d.contributors?.body_temperature != null
          ? Math.round(d.contributors.body_temperature * 0.01 * 100) / 100
          : 0,
      }))
    : mockTempData

  return (
    <div className="space-y-6">
      {error && (
        <div className="px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
          {error}
        </div>
      )}

      {/* Top row: Score ring + stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <ScoreRing score={score} label="Readiness Score" sublabel="Today" color="#22c55e" size={160} />
        <div className="md:col-span-3 grid grid-cols-2 md:grid-cols-3 gap-3">
          <StatCard label="HRV Balance" value={String(c.hrv_balance ?? 72)} icon={Activity} color="#ec4899" delta={4} deltaLabel="vs avg" />
          <StatCard label="Resting HR" value={String(c.resting_heart_rate ?? 58)} unit="bpm" icon={Heart} color="#ef4444" delta={-2} deltaLabel="vs avg" />
          <StatCard label="Body Temp" value={c.body_temperature != null ? `${c.body_temperature > 0 ? '+' : ''}${c.body_temperature}` : '+0.2'} unit="°C" icon={Thermometer} color="#f97316" />
          <StatCard label="Sleep Balance" value={String(c.sleep_balance ?? 68)} icon={Moon} color="#6366f1" delta={-3} deltaLabel="vs avg" />
          <StatCard label="Recovery Index" value={String(c.recovery_index ?? 82)} icon={Zap} color="#22c55e" delta={6} deltaLabel="vs avg" />
          <StatCard label="Activity Balance" value={String(c.activity_balance ?? 80)} icon={Activity} color="#f59e0b" delta={2} deltaLabel="vs avg" />
        </div>
      </div>

      {/* Contributors horizontal bar */}
      <ChartCard title="Readiness Contributors" subtitle="Score breakdown" timeRanges={[]}>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={contributors} layout="vertical" margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} width={140} />
            <Tooltip {...tt} formatter={(val) => [`${val}`, 'Score']} />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={18}>
              {contributors.map((entry, i) => (
                <rect key={i} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Readiness Trend */}
        <ChartCard title="Readiness Trend" subtitle="30-day score" defaultRange="30D" timeRanges={['14D', '30D', '90D']}>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={readinessTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...tt} />
              <Line type="monotone" dataKey="score" stroke="#22c55e" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Readiness vs Sleep */}
        <ChartCard title="Readiness vs Sleep Score" subtitle="30-day comparison" defaultRange="30D" timeRanges={['14D', '30D']}>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={dualTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...tt} />
              <Line type="monotone" dataKey="readiness" stroke="#22c55e" strokeWidth={2} dot={false} name="Readiness" />
              <Line type="monotone" dataKey="sleep" stroke="#6366f1" strokeWidth={2} dot={false} name="Sleep" />
              <Legend wrapperStyle={{ fontSize: 11, color: '#6b7585' }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Temperature Deviation */}
        <ChartCard title="Temperature Deviation" subtitle="30-day trend" className="lg:col-span-2" defaultRange="30D" timeRanges={['14D', '30D']}>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={tempData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis domain={[-0.8, 0.8]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v > 0 ? '+' : ''}${v}°`} />
              <Tooltip {...tt} formatter={(val) => [`${val > 0 ? '+' : ''}${val}°C`, 'Deviation']} />
              {/* Zero reference line */}
              <Line type="monotone" dataKey={() => 0} stroke="rgba(255,255,255,0.15)" strokeDasharray="4 4" dot={false} />
              <Line type="monotone" dataKey="deviation" stroke="#f97316" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  )
}
