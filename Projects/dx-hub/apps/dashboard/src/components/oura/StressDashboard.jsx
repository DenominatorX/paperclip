import { useMemo } from 'react'
import {
  BarChart, Bar, LineChart, Line, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { Zap, Shield, TrendingUp, Brain, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import StatCard from '@/components/shared/StatCard'
import ChartCard from '@/components/shared/ChartCard'
import ConnectOuraPrompt from '@/components/oura/ConnectOuraPrompt'
import useOuraStore from '@/stores/useOuraStore'
import useOuraData from '@/hooks/useOuraData'
import { getDailyStress, getDailyResilience } from '@/api/oura'

const tt = {
  contentStyle: {
    backgroundColor: 'rgba(17,17,24,0.95)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '8px',
    fontSize: '12px',
    color: '#e0e0e6',
  },
}

// ── Stress level badge ────────────────────────────────────────────────
function StressLevelBadge({ level = 'Normal', recoveryPct = 82, stressors = 2 }) {
  const color = level === 'High' ? '#ef4444' : level === 'Moderate' ? '#f59e0b' : '#22c55e'
  return (
    <div className="glass-card p-6 flex flex-col items-center justify-center gap-3">
      <div className="text-xs font-semibold uppercase tracking-wider text-txt-muted">Current Stress Level</div>
      <div
        className="w-28 h-28 rounded-full flex items-center justify-center border-4"
        style={{
          borderColor: `${color}40`,
          background: `radial-gradient(circle, ${color}15 0%, transparent 70%)`,
        }}
      >
        <div className="text-center">
          <Zap size={24} style={{ color }} className="mx-auto mb-1" />
          <div className="text-lg font-bold" style={{ color }}>{level}</div>
        </div>
      </div>
      <div className="flex items-center gap-4 text-xs text-txt-muted">
        <span>Restored: {recoveryPct}%</span>
        <span>Stressors: {stressors}</span>
      </div>
    </div>
  )
}

// ── Mock Data (fallback) ──────────────────────────────────────────────

const mockDays30 = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(2026, 1, 24 + i)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
})

const mockStressRecoveryData = mockDays30.map((day, i) => ({
  day,
  stress: Math.round(30 + Math.sin(i * 0.4) * 18 + Math.cos(i * 0.25) * 8),
  recovery: Math.round(65 + Math.sin(i * 0.3) * 15 + Math.cos(i * 0.2) * 6),
}))

const mockRadarData = [
  { dimension: 'Sleep Recovery', value: 82 },
  { dimension: 'Daytime Recovery', value: 70 },
  { dimension: 'Stress', value: 65 },
  { dimension: 'Overall', value: 78 },
]

const mockStressTrend = mockDays30.map((day, i) => ({
  day,
  stress: Math.round(28 + Math.sin(i * 0.35) * 12 + Math.cos(i * 0.2) * 6),
}))

// ── Weekly stress heatmap (kept as mock — Oura doesn't give hourly stress) ──
const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const hourLabels = Array.from({ length: 24 }, (_, h) => h)

function generateStressGrid() {
  return dayLabels.map((day, d) => {
    const hours = hourLabels.map((h) => {
      if (h >= 0 && h < 7) return { hour: h, level: Math.round(5 + Math.random() * 10) }
      if (h >= 7 && h < 9 && d < 5) return { hour: h, level: Math.round(30 + Math.random() * 25) }
      if (h >= 10 && h < 12 && d < 5) return { hour: h, level: Math.round(35 + Math.random() * 30) }
      if (h === 12) return { hour: h, level: Math.round(15 + Math.random() * 15) }
      if (h >= 13 && h < 17 && d < 5) return { hour: h, level: Math.round(25 + Math.random() * 25) }
      if (h >= 17 && h < 21) return { hour: h, level: Math.round(10 + Math.random() * 15) }
      if (d >= 5) return { hour: h, level: Math.round(8 + Math.random() * 18) }
      return { hour: h, level: Math.round(15 + Math.random() * 15) }
    })
    return { day, hours }
  })
}

const stressGrid = generateStressGrid()

function StressHeatmap() {
  const getColor = (level) => {
    if (level < 15) return 'rgba(34,197,94,0.2)'
    if (level < 30) return 'rgba(34,197,94,0.5)'
    if (level < 45) return 'rgba(245,158,11,0.5)'
    if (level < 60) return 'rgba(239,68,68,0.5)'
    return 'rgba(239,68,68,0.8)'
  }

  return (
    <div className="glass-card p-4">
      <div className="text-sm font-semibold text-txt mb-1">Weekly Stress Heatmap</div>
      <div className="text-xs text-txt-muted mb-3">Hourly stress levels</div>
      <div className="overflow-x-auto">
        <div className="flex gap-0.5">
          <div className="flex flex-col gap-0.5 mr-1 pt-5">
            {dayLabels.map((d) => (
              <div key={d} className="h-5 flex items-center">
                <span className="text-[9px] text-txt-muted w-7">{d}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-0.5">
            <div className="flex gap-0.5">
              {hourLabels.map((h) => (
                <div key={h} className="w-5 text-center">
                  {h % 3 === 0 && <span className="text-[8px] text-txt-muted">{h}</span>}
                </div>
              ))}
            </div>
            {stressGrid.map((row) => (
              <div key={row.day} className="flex gap-0.5">
                {row.hours.map((cell) => (
                  <div
                    key={cell.hour}
                    className="w-5 h-5 rounded-sm transition-all hover:scale-110"
                    style={{ backgroundColor: getColor(cell.level) }}
                    title={`${row.day} ${cell.hour}:00 - Stress: ${cell.level}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1.5 mt-3 justify-end">
        <span className="text-[9px] text-txt-muted">Low</span>
        {['rgba(34,197,94,0.2)', 'rgba(34,197,94,0.5)', 'rgba(245,158,11,0.5)', 'rgba(239,68,68,0.5)', 'rgba(239,68,68,0.8)'].map((c, i) => (
          <div key={i} className="w-4 h-4 rounded-sm" style={{ backgroundColor: c }} />
        ))}
        <span className="text-[9px] text-txt-muted">High</span>
      </div>
    </div>
  )
}

// ── Helpers ───────────────────────────────────────────────────────────

function fmtDay(dateStr) {
  return format(new Date(dateStr), 'MMM d')
}

// ── Component ─────────────────────────────────────────────────────────

export default function StressDashboard() {
  const isConnected = useOuraStore((s) => s.isConnected)

  const fetchers = useMemo(() => [getDailyStress, getDailyResilience], [])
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

  const [stressRes, resilienceRes] = data || []
  const stressItems = stressRes?.data || []
  const resilienceItems = resilienceRes?.data || []
  const hasStress = stressItems.length > 0
  const hasResilience = resilienceItems.length > 0

  const latestStress = stressItems[stressItems.length - 1]
  const latestResilience = resilienceItems[resilienceItems.length - 1]

  // Compute level
  const stressHigh = latestStress?.stress_high ?? 28
  const stressLevel = stressHigh > 50 ? 'High' : stressHigh > 25 ? 'Moderate' : 'Normal'
  const recoveryPct = latestStress?.recovery_high ?? 82
  const resilienceLevel = latestResilience?.level ?? 'Strong'

  // Stress vs Recovery chart
  const stressRecoveryData = hasStress
    ? stressItems.map((d) => ({
        day: fmtDay(d.day),
        stress: d.stress_high ?? 0,
        recovery: d.recovery_high ?? 0,
      }))
    : mockStressRecoveryData

  // Resilience radar
  const radarData = hasResilience && latestResilience?.contributors
    ? [
        { dimension: 'Sleep Recovery', value: latestResilience.contributors.sleep_recovery ?? 0 },
        { dimension: 'Daytime Recovery', value: latestResilience.contributors.daytime_recovery ?? 0 },
        { dimension: 'Stress', value: latestResilience.contributors.stress ?? 0 },
        { dimension: 'Overall', value: latestResilience.level === 'strong' ? 85 : latestResilience.level === 'adequate' ? 65 : 45 },
      ]
    : mockRadarData

  // Stress trend
  const stressTrend = hasStress
    ? stressItems.map((d) => ({ day: fmtDay(d.day), stress: d.stress_high ?? 0 }))
    : mockStressTrend

  // Weekly avg for delta
  const weekStress = hasStress ? stressItems.slice(-7) : []
  const avgStress = weekStress.length > 0
    ? Math.round(weekStress.reduce((s, d) => s + (d.stress_high ?? 0), 0) / weekStress.length)
    : 28

  const stressEvents = weekStress.filter((d) => (d.stress_high ?? 0) > 40).length || 12
  const calmPct = weekStress.length > 0
    ? Math.round(weekStress.filter((d) => (d.stress_high ?? 0) < 25).length / weekStress.length * 100)
    : 68

  return (
    <div className="space-y-6">
      {error && (
        <div className="px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
          {error}
        </div>
      )}

      {/* Top row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StressLevelBadge level={stressLevel} recoveryPct={recoveryPct} stressors={stressEvents} />
        <div className="md:col-span-3 grid grid-cols-2 md:grid-cols-3 gap-3">
          <StatCard label="Avg Stress" value={String(avgStress)} icon={Zap} color="#22c55e" delta={-5} deltaLabel="vs last wk" />
          <StatCard label="Peak Stress" value={String(latestStress?.stress_high ?? 62)} icon={TrendingUp} color="#f59e0b" />
          <StatCard label="Recovery Score" value={String(recoveryPct)} unit="%" icon={Shield} color="#06b6d4" delta={4} deltaLabel="vs avg" />
          <StatCard label="Resilience" value={resilienceLevel} icon={Shield} color="#22c55e" />
          <StatCard label="Stress Events" value={String(stressEvents)} unit="this week" icon={Zap} color="#f97316" delta={-3} deltaLabel="vs last wk" />
          <StatCard label="Calm Periods" value={String(calmPct)} unit="%" icon={Brain} color="#8b5cf6" delta={5} deltaLabel="improving" />
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Stress vs Recovery */}
        <ChartCard title="Stress vs Recovery" subtitle="30-day comparison" defaultRange="30D" timeRanges={['14D', '30D']}>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stressRecoveryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...tt} />
              <Bar dataKey="stress" fill="#f59e0b" radius={[2, 2, 0, 0]} name="Stress" />
              <Bar dataKey="recovery" fill="#22c55e" radius={[2, 2, 0, 0]} name="Recovery" />
              <Legend wrapperStyle={{ fontSize: 11, color: '#6b7585' }} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Resilience Radar */}
        <ChartCard title="Resilience Profile" subtitle="4 dimensions" timeRanges={[]}>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 11, fill: '#9ca3af' }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9, fill: '#6b7585' }} />
              <Radar name="Resilience" dataKey="value" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.25} strokeWidth={2} />
              <Tooltip {...tt} />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Stress Heatmap */}
      <StressHeatmap />

      {/* Stress Trend */}
      <ChartCard title="Stress Trend" subtitle="30-day daily average" defaultRange="30D" timeRanges={['14D', '30D']}>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={stressTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={4} />
            <YAxis domain={[0, 80]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
            <Tooltip {...tt} formatter={(val) => [`${val}`, 'Stress Level']} />
            <Line type="monotone" dataKey="stress" stroke="#f59e0b" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}
