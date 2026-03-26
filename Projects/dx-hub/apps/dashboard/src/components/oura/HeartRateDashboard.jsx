import { useMemo } from 'react'
import {
  LineChart, Line, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  ReferenceLine,
} from 'recharts'
import { Heart, Activity, TrendingUp, Zap, ArrowDown, ThumbsUp, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import StatCard from '@/components/shared/StatCard'
import ChartCard from '@/components/shared/ChartCard'
import ConnectOuraPrompt from '@/components/oura/ConnectOuraPrompt'
import useOuraStore from '@/stores/useOuraStore'
import useOuraData from '@/hooks/useOuraData'
import { getHeartRate, getDailyReadiness } from '@/api/oura'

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

const mockHr24Data = Array.from({ length: 288 }, (_, i) => {
  const hour = i / 12
  const isSleep = hour < 7
  const isWorkout = (hour >= 7 && hour < 8) || (hour >= 17.5 && hour < 18.5)
  const isActive = (hour >= 8 && hour < 9) || (hour >= 12 && hour < 13)
  const base = isSleep ? 52 : isWorkout ? 125 : isActive ? 85 : 70
  const amplitude = isSleep ? 5 : isWorkout ? 20 : isActive ? 10 : 8
  const noise = Math.sin(i * 0.3) * amplitude + Math.cos(i * 0.17) * (amplitude * 0.5)
  return {
    time: `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.floor((hour % 1) * 60)).padStart(2, '0')}`,
    hr: Math.max(45, Math.min(155, Math.round(base + noise))),
  }
})

const mockDays90 = Array.from({ length: 90 }, (_, i) => {
  const d = new Date(2025, 11, 26 + i)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
})

const mockRestingHRTrend = mockDays90.map((day, i) => ({
  day,
  rhr: Math.round(60 - i * 0.03 + Math.sin(i * 0.15) * 3 + Math.cos(i * 0.1) * 1.5),
}))

const mockHrvRaw = mockDays90.map((day, i) => ({
  day,
  hrv: Math.round(38 + i * 0.05 + Math.sin(i * 0.25) * 8 + Math.cos(i * 0.15) * 4),
}))
const mockHrvTrend = mockHrvRaw.map((point, i, arr) => {
  const window = arr.slice(Math.max(0, i - 6), i + 1)
  const avg7 = Math.round(window.reduce((s, p) => s + p.hrv, 0) / window.length)
  return { ...point, avg7 }
})

const mockZoneData = [
  { zone: 'Resting (<60)', pct: 60, color: '#3b82f6' },
  { zone: 'Light (60-100)', pct: 25, color: '#22c55e' },
  { zone: 'Moderate (100-140)', pct: 12, color: '#f59e0b' },
  { zone: 'Vigorous (>140)', pct: 3, color: '#ef4444' },
]

// ── Helpers ───────────────────────────────────────────────────────────

function fmtDay(dateStr) {
  return format(new Date(dateStr), 'MMM d')
}

function computeZones(hrData) {
  if (!hrData.length) return mockZoneData
  const total = hrData.length
  let resting = 0, light = 0, moderate = 0, vigorous = 0
  for (const d of hrData) {
    const bpm = d.bpm ?? d.hr
    if (bpm < 60) resting++
    else if (bpm < 100) light++
    else if (bpm < 140) moderate++
    else vigorous++
  }
  return [
    { zone: 'Resting (<60)', pct: Math.round(resting / total * 100), color: '#3b82f6' },
    { zone: 'Light (60-100)', pct: Math.round(light / total * 100), color: '#22c55e' },
    { zone: 'Moderate (100-140)', pct: Math.round(moderate / total * 100), color: '#f59e0b' },
    { zone: 'Vigorous (>140)', pct: Math.round(vigorous / total * 100), color: '#ef4444' },
  ]
}

// ── Component ─────────────────────────────────────────────────────────

export default function HeartRateDashboard() {
  const isConnected = useOuraStore((s) => s.isConnected)

  // HR data: last 1 day for the timeline
  const hrFetcher = useMemo(() => getHeartRate, [])
  const { data: hrRes, loading: hrLoading, error: hrError, isAuthError: hrAuthError } = useOuraData(hrFetcher, { days: 1 })

  // Readiness data: last 90 days for RHR and HRV trends
  const readinessFetcher = useMemo(() => getDailyReadiness, [])
  const { data: readinessRes, loading: rLoading } = useOuraData(readinessFetcher, { days: 90 })

  if (!isConnected) return <ConnectOuraPrompt />
  if (hrAuthError) return <ConnectOuraPrompt isAuthError />

  const loading = hrLoading || rLoading
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-oura-light" />
      </div>
    )
  }

  const hrData = hrRes?.data || []
  const readiness = readinessRes?.data || []
  const hasHR = hrData.length > 0
  const hasReadiness = readiness.length > 0

  // 24h timeline
  const hr24Data = hasHR
    ? hrData.map((d) => ({
        time: format(new Date(d.timestamp), 'HH:mm'),
        hr: d.bpm,
      }))
    : mockHr24Data

  // Stats
  const allBpm = hasHR ? hrData.map((d) => d.bpm) : mockHr24Data.map((d) => d.hr)
  const maxHR = Math.max(...allBpm)
  const minHR = Math.min(...allBpm)
  const latestReadiness = readiness[readiness.length - 1]
  const restingHR = latestReadiness?.contributors?.resting_heart_rate ?? 58
  const hrvVal = latestReadiness?.contributors?.hrv_balance ?? 42

  const sparkRHR = hasReadiness ? readiness.slice(-7).map((d) => d.contributors?.resting_heart_rate ?? 60) : [60, 58, 62, 57, 59, 58, 56]
  const sparkHRV = hasReadiness ? readiness.slice(-7).map((d) => d.contributors?.hrv_balance ?? 40) : [38, 44, 40, 46, 42, 41, 43]

  // 7-day HRV avg
  const hrv7dAvg = hasReadiness
    ? Math.round(readiness.slice(-7).reduce((s, d) => s + (d.contributors?.hrv_balance ?? 0), 0) / Math.min(readiness.length, 7))
    : 44

  // Resting HR trend (90 days)
  const restingHRTrend = hasReadiness
    ? readiness.map((d) => ({ day: fmtDay(d.day), rhr: d.contributors?.resting_heart_rate ?? 0 }))
    : mockRestingHRTrend

  // HRV trend with 7-day MA
  const hrvTrend = hasReadiness
    ? readiness.map((d, i, arr) => {
        const hrv = d.contributors?.hrv_balance ?? 0
        const win = arr.slice(Math.max(0, i - 6), i + 1)
        const avg7 = Math.round(win.reduce((s, p) => s + (p.contributors?.hrv_balance ?? 0), 0) / win.length)
        return { day: fmtDay(d.day), hrv, avg7 }
      })
    : mockHrvTrend

  // HR Zones
  const zoneData = hasHR ? computeZones(hrData) : mockZoneData

  return (
    <div className="space-y-6">
      {hrError && (
        <div className="px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
          {hrError}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="Resting HR" value={String(restingHR)} unit="bpm" icon={Heart} color="#ef4444" sparklineData={sparkRHR} delta={-2} deltaLabel="vs avg" />
        <StatCard label="Avg HRV" value={String(hrvVal)} unit="ms" icon={Activity} color="#ec4899" sparklineData={sparkHRV} delta={4} deltaLabel="vs avg" />
        <StatCard label="Max HR" value={String(maxHR)} unit="bpm" icon={TrendingUp} color="#f97316" />
        <StatCard label="Min HR" value={String(minHR)} unit="bpm" icon={ArrowDown} color="#3b82f6" />
        <StatCard label="HRV 7d Avg" value={String(hrv7dAvg)} unit="ms" icon={Activity} color="#a78bfa" delta={3} deltaLabel="trending up" />
        <StatCard label="Recovery Rate" value="Good" icon={ThumbsUp} color="#22c55e" />
      </div>

      {/* 24h Timeline */}
      <ChartCard title="Heart Rate Timeline" subtitle="24-hour continuous" timeRanges={['24H']} fullWidth>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={hr24Data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={23} />
            <YAxis domain={[40, 160]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
            <Tooltip {...tt} formatter={(val) => [`${val} bpm`, 'Heart Rate']} />
            <ReferenceLine y={60} stroke="rgba(59,130,246,0.3)" strokeDasharray="4 4" label={{ value: 'Resting', position: 'right', fill: '#6b7585', fontSize: 10 }} />
            <ReferenceLine y={100} stroke="rgba(245,158,11,0.3)" strokeDasharray="4 4" />
            <ReferenceLine y={140} stroke="rgba(239,68,68,0.3)" strokeDasharray="4 4" />
            <Line type="monotone" dataKey="hr" stroke="#ef4444" strokeWidth={1.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Resting HR Trend */}
        <ChartCard title="Resting Heart Rate" subtitle="90-day trend" defaultRange="90D" timeRanges={['30D', '90D']}>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={restingHRTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={13} />
              <YAxis domain={[50, 68]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...tt} formatter={(val) => [`${val} bpm`, 'Resting HR']} />
              <Line type="monotone" dataKey="rhr" stroke="#ef4444" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* HRV Trend with MA */}
        <ChartCard title="HRV Trend" subtitle="90-day with 7-day average" defaultRange="90D" timeRanges={['30D', '90D']}>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={hrvTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={13} />
              <YAxis domain={[20, 65]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...tt} />
              <Line type="monotone" dataKey="hrv" stroke="#ec4899" strokeWidth={1} dot={false} opacity={0.4} name="Daily HRV" />
              <Line type="monotone" dataKey="avg7" stroke="#ec4899" strokeWidth={2.5} dot={false} name="7-day Avg" />
              <Legend wrapperStyle={{ fontSize: 11, color: '#6b7585' }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* HR Zones */}
        <ChartCard title="Heart Rate Zones" subtitle="Time distribution" className="lg:col-span-2" timeRanges={[]}>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={zoneData} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
              <YAxis type="category" dataKey="zone" tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} width={130} />
              <Tooltip {...tt} formatter={(val) => [`${val}%`, 'Time']} />
              <Bar dataKey="pct" radius={[0, 6, 6, 0]} barSize={22}>
                {zoneData.map((entry) => (
                  <Cell key={entry.zone} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  )
}
