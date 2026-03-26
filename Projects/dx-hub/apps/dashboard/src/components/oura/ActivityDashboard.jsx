import { useMemo } from 'react'
import {
  BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import {
  Footprints, Flame, Timer, Dumbbell, Activity, Armchair, Loader2,
} from 'lucide-react'
import { format } from 'date-fns'
import StatCard from '@/components/shared/StatCard'
import ChartCard from '@/components/shared/ChartCard'
import ConnectOuraPrompt from '@/components/oura/ConnectOuraPrompt'
import useOuraStore from '@/stores/useOuraStore'
import useOuraData from '@/hooks/useOuraData'
import { getDailyActivity } from '@/api/oura'

const tt = {
  contentStyle: {
    backgroundColor: 'rgba(17,17,24,0.95)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '8px',
    fontSize: '12px',
    color: '#e0e0e6',
  },
}

// ── Activity Rings (SVG) ──────────────────────────────────────────────
function ActivityRings({ moveGoal = 1, exerciseGoal = 1, standGoal = 1, movePct, exercisePct, standPct }) {
  const rings = [
    { label: 'Move', pct: movePct ?? 0.75, color: '#ef4444', radius: 58 },
    { label: 'Exercise', pct: exercisePct ?? 0.60, color: '#22c55e', radius: 44 },
    { label: 'Stand', pct: standPct ?? 0.85, color: '#3b82f6', radius: 30 },
  ]
  const size = 160
  const center = size / 2
  const sw = 10

  return (
    <div className="glass-card p-5 flex flex-col items-center gap-4">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {rings.map((r) => {
            const circ = 2 * Math.PI * r.radius
            return (
              <g key={r.label}>
                <circle cx={center} cy={center} r={r.radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={sw} />
                <circle
                  cx={center} cy={center} r={r.radius} fill="none"
                  stroke={r.color} strokeWidth={sw} strokeLinecap="round"
                  strokeDasharray={circ} strokeDashoffset={circ - Math.min(r.pct, 1) * circ}
                  className="transition-all duration-1000 ease-out"
                  style={{ filter: `drop-shadow(0 0 6px ${r.color}50)` }}
                />
              </g>
            )
          })}
        </svg>
      </div>
      <div className="flex gap-4">
        {rings.map((r) => (
          <div key={r.label} className="text-center">
            <div className="text-xs font-semibold" style={{ color: r.color }}>{Math.round(r.pct * 100)}%</div>
            <div className="text-[10px] text-txt-muted">{r.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Mock Data (fallback) ──────────────────────────────────────────────

const mockDays30 = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(2026, 1, 24 + i)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
})

const mockStepsData = mockDays30.map((day, i) => ({
  day,
  steps: Math.round(6000 + Math.sin(i * 0.4) * 3000 + Math.cos(i * 0.25) * 1500 + (i % 7 < 5 ? 1000 : -500)),
}))

const mockDays14 = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(2026, 2, 12 + i)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
})

const mockCaloriesData = mockDays14.map((day, i) => {
  const active = Math.round(350 + Math.sin(i * 0.5) * 120 + Math.cos(i * 0.3) * 50)
  return {
    day,
    active,
    basal: Math.round(1700 + Math.sin(i * 0.2) * 60),
    total: active + Math.round(1700 + Math.sin(i * 0.2) * 60),
  }
})

const mockSparkSteps = [7842, 10231, 6504, 8932, 12103, 5467, 8432]
const mockSparkCal = [380, 450, 320, 490, 520, 280, 420]

// ── MET heatmap (kept as mock — Oura API doesn't expose per-5-min MET) ──
const hourLabels = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}:00`)
const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function generateMETGrid() {
  return dayLabels.map((day, d) => {
    const hours = hourLabels.map((hour, h) => {
      if (h >= 0 && h < 7) return { hour, met: 0.9 + Math.random() * 0.3 }
      if (h >= 7 && h < 8 && d < 5) return { hour, met: 4 + Math.random() * 4 }
      if (h >= 8 && h < 9) return { hour, met: 2 + Math.random() * 1.5 }
      if (h >= 9 && h < 12) return { hour, met: 1.2 + Math.random() * 0.6 }
      if (h === 12) return { hour, met: 2.5 + Math.random() * 1.5 }
      if (h >= 13 && h < 17) return { hour, met: 1.3 + Math.random() * 0.5 }
      if (h >= 17 && h < 19) return { hour, met: 2.5 + Math.random() * 3 }
      if (h >= 19 && h < 22) return { hour, met: 1.2 + Math.random() * 0.5 }
      return { hour, met: 0.9 + Math.random() * 0.2 }
    })
    return { day, hours }
  })
}

const metGrid = generateMETGrid()

function METHeatmap() {
  const maxMet = 8
  const getColor = (met) => {
    const intensity = Math.min(met / maxMet, 1)
    if (intensity < 0.2) return 'rgba(34,197,94,0.1)'
    if (intensity < 0.4) return 'rgba(34,197,94,0.3)'
    if (intensity < 0.6) return 'rgba(245,158,11,0.5)'
    if (intensity < 0.8) return 'rgba(239,68,68,0.6)'
    return 'rgba(239,68,68,0.85)'
  }

  return (
    <div className="glass-card p-4">
      <div className="text-sm font-semibold text-txt mb-3">MET Intensity Heatmap</div>
      <div className="text-xs text-txt-muted mb-2">24h x 7 days</div>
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
              {hourLabels.map((h, i) => (
                <div key={h} className="w-5 text-center">
                  {i % 3 === 0 && <span className="text-[8px] text-txt-muted">{i}</span>}
                </div>
              ))}
            </div>
            {metGrid.map((row) => (
              <div key={row.day} className="flex gap-0.5">
                {row.hours.map((cell, h) => (
                  <div
                    key={h}
                    className="w-5 h-5 rounded-sm transition-all hover:scale-110"
                    style={{ backgroundColor: getColor(cell.met) }}
                    title={`${row.day} ${cell.hour}: ${cell.met.toFixed(1)} MET`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1.5 mt-3 justify-end">
        <span className="text-[9px] text-txt-muted">Low</span>
        {['rgba(34,197,94,0.1)', 'rgba(34,197,94,0.3)', 'rgba(245,158,11,0.5)', 'rgba(239,68,68,0.6)', 'rgba(239,68,68,0.85)'].map((c, i) => (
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

export default function ActivityDashboard() {
  const isConnected = useOuraStore((s) => s.isConnected)

  const fetchers = useMemo(() => getDailyActivity, [])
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

  const activityItems = data?.data || []
  const hasData = activityItems.length > 0
  const latest = activityItems[activityItems.length - 1]

  // Values
  const steps = latest?.steps ?? 8432
  const activeCal = latest?.active_calories ?? 420
  const totalCal = latest?.total_calories ?? 2180
  const highMin = latest?.high_activity_time != null ? Math.round(latest.high_activity_time / 60) : 32
  const medMin = latest?.medium_activity_time != null ? Math.round(latest.medium_activity_time / 60) : 45
  const lowMin = latest?.low_activity_time != null ? Math.round(latest.low_activity_time / 60) : 180
  const sedentaryMin = latest?.sedentary_time != null ? Math.round(latest.sedentary_time / 60) : 420
  const targetCal = latest?.target_calories ?? (activeCal * 1.33)
  const movePct = targetCal > 0 ? activeCal / targetCal : 0.75
  const exercisePct = highMin > 0 ? Math.min(highMin / 30, 1) : 0.60
  const standPct = 0.85 // Oura doesn't expose stand hours

  const sparkSteps = hasData ? activityItems.slice(-7).map((d) => d.steps ?? 0) : mockSparkSteps
  const sparkCal = hasData ? activityItems.slice(-7).map((d) => d.active_calories ?? 0) : mockSparkCal

  // Steps bar chart
  const stepsData = hasData
    ? activityItems.map((d) => ({ day: fmtDay(d.day), steps: d.steps ?? 0 }))
    : mockStepsData

  // Calories stacked area
  const caloriesData = hasData
    ? activityItems.slice(-14).map((d) => ({
        day: fmtDay(d.day),
        active: d.active_calories ?? 0,
        basal: (d.total_calories ?? 0) - (d.active_calories ?? 0),
      }))
    : mockCaloriesData

  return (
    <div className="space-y-6">
      {error && (
        <div className="px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
          {error}
        </div>
      )}

      {/* Top: rings + stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <ActivityRings movePct={movePct} exercisePct={exercisePct} standPct={standPct} />
        <div className="md:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="Steps" value={steps.toLocaleString()} icon={Footprints} color="#22c55e" sparklineData={sparkSteps} delta={8} deltaLabel="vs avg" />
          <StatCard label="Active Calories" value={String(activeCal)} unit="kcal" icon={Flame} color="#f59e0b" sparklineData={sparkCal} delta={12} deltaLabel="vs avg" />
          <StatCard label="Total Calories" value={totalCal.toLocaleString()} unit="kcal" icon={Flame} color="#eab308" />
          <StatCard label="High Activity" value={String(highMin)} unit="min" icon={Activity} color="#ef4444" delta={15} deltaLabel="vs avg" />
          <StatCard label="Medium Activity" value={String(medMin)} unit="min" icon={Activity} color="#f59e0b" />
          <StatCard label="Low Activity" value={String(lowMin)} unit="min" icon={Activity} color="#22c55e" />
          <StatCard label="Sedentary" value={String(sedentaryMin)} unit="min" icon={Armchair} color="#6b7585" delta={-5} deltaLabel="vs avg" />
          <StatCard label="Training Freq" value="4x" unit="/wk" icon={Dumbbell} color="#8b5cf6" />
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Steps Bar */}
        <ChartCard title="Daily Steps" subtitle="30 days" defaultRange="30D" timeRanges={['14D', '30D']}>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stepsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...tt} />
              <Bar dataKey="steps" fill="#22c55e" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Calories Stacked Area */}
        <ChartCard title="Calories" subtitle="Active vs Total" defaultRange="14D" timeRanges={['7D', '14D', '30D']}>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={caloriesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...tt} />
              <Area type="monotone" dataKey="basal" stackId="1" stroke="#eab308" fill="#eab308" fillOpacity={0.2} name="Basal" />
              <Area type="monotone" dataKey="active" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.5} name="Active" />
              <Legend wrapperStyle={{ fontSize: 11, color: '#6b7585' }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* MET Heatmap */}
      <METHeatmap />
    </div>
  )
}
