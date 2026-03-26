import { useMemo } from 'react'
import {
  LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { Wind, Thermometer, Activity, Heart, TrendingDown, Calendar, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import StatCard from '@/components/shared/StatCard'
import ChartCard from '@/components/shared/ChartCard'
import ConnectOuraPrompt from '@/components/oura/ConnectOuraPrompt'
import useOuraStore from '@/stores/useOuraStore'
import useOuraData from '@/hooks/useOuraData'
import { getDailySpo2, getDailyCardiovascularAge, getVo2Max, getDailyReadiness } from '@/api/oura'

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

const mockDays30 = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(2026, 1, 24 + i)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
})

const mockSpo2Data = mockDays30.map((day, i) => ({
  day,
  spo2: Math.round(96.5 + Math.sin(i * 0.4) * 1.2 + Math.cos(i * 0.25) * 0.6),
}))

const mockTempData = mockDays30.map((day, i) => ({
  day,
  deviation: Math.round((Math.sin(i * 0.35) * 0.35 + Math.cos(i * 0.2) * 0.12) * 100) / 100,
}))

const mockMonths12 = Array.from({ length: 12 }, (_, i) => {
  const d = new Date(2025, 3 + i, 1)
  return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
})

const mockVo2Data = mockMonths12.map((month, i) => ({
  month,
  vo2: Math.round((39 + i * 0.3 + Math.sin(i * 0.5) * 1.2) * 10) / 10,
}))

// ── Helpers ───────────────────────────────────────────────────────────

function fmtDay(dateStr) {
  return format(new Date(dateStr), 'MMM d')
}

// ── Cardiovascular Age Badge ──────────────────────────────────────────
function CVAgeBadge({ cvAge = 32, actualAge = 35 }) {
  const diff = actualAge - cvAge
  return (
    <div className="glass-card p-6 flex flex-col items-center justify-center gap-3">
      <div className="text-xs font-semibold uppercase tracking-wider text-txt-muted">Cardiovascular Age</div>
      <div className="relative">
        <div className="w-28 h-28 rounded-full border-4 border-emerald-500/30 flex items-center justify-center"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.1) 0%, transparent 70%)' }}>
          <div className="text-center">
            <div className="text-4xl font-bold text-txt">{cvAge}</div>
            <div className="text-xs text-emerald-400 font-semibold">yrs</div>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <TrendingDown size={14} className="text-emerald-400" />
        <span className="text-sm text-emerald-400 font-medium">{diff} years younger</span>
      </div>
      <div className="text-xs text-txt-muted">than actual age ({actualAge})</div>
    </div>
  )
}

// ── Component ─────────────────────────────────────────────────────────

export default function BodyDashboard() {
  const isConnected = useOuraStore((s) => s.isConnected)
  const personalInfo = useOuraStore((s) => s.personalInfo)

  const fetchers = useMemo(() => [getDailySpo2, getDailyCardiovascularAge, getVo2Max, getDailyReadiness], [])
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

  const [spo2Res, cvAgeRes, vo2Res, readinessRes] = data || []
  const spo2Items = spo2Res?.data || []
  const cvAgeItems = cvAgeRes?.data || []
  const vo2Items = vo2Res?.data || []
  const readiness = readinessRes?.data || []

  const hasSpo2 = spo2Items.length > 0
  const hasCvAge = cvAgeItems.length > 0
  const hasVo2 = vo2Items.length > 0

  // Latest values
  const latestSpo2 = spo2Items[spo2Items.length - 1]
  const latestCvAge = cvAgeItems[cvAgeItems.length - 1]
  const latestVo2 = vo2Items[vo2Items.length - 1]
  const latestReadiness = readiness[readiness.length - 1]

  const spo2Avg = latestSpo2?.spo2_percentage?.average ?? 97
  const spo2Min = latestSpo2?.spo2_percentage?.lowest ?? 94
  const tempDevVal = latestReadiness?.contributors?.body_temperature ?? 0.2
  const vo2Val = latestVo2?.vo2_max ?? 42.1
  const cvAge = latestCvAge?.vascular_age ?? 32
  const actualAge = personalInfo?.age ?? 35
  const ageDiff = actualAge - cvAge

  const sparkSpo2 = hasSpo2 ? spo2Items.slice(-7).map((d) => d.spo2_percentage?.average ?? 97) : [97, 96, 98, 97, 96, 97, 97]
  const sparkTemp = readiness.length > 0
    ? readiness.slice(-7).map((d) => d.contributors?.body_temperature ?? 0)
    : [0.1, -0.1, 0.2, 0.0, 0.3, 0.1, 0.2]

  // SpO2 trend chart
  const spo2Data = hasSpo2
    ? spo2Items.map((d) => ({ day: fmtDay(d.day), spo2: d.spo2_percentage?.average ?? 0 }))
    : mockSpo2Data

  // Temperature deviation chart
  const tempData = readiness.length > 0
    ? readiness.map((d) => ({
        day: fmtDay(d.day),
        deviation: d.contributors?.body_temperature != null
          ? Math.round(d.contributors.body_temperature * 0.01 * 100) / 100
          : 0,
      }))
    : mockTempData

  // VO2 Max trend
  const vo2Data = hasVo2
    ? vo2Items.map((d) => ({
        month: fmtDay(d.day),
        vo2: d.vo2_max ?? 0,
      }))
    : mockVo2Data

  return (
    <div className="space-y-6">
      {error && (
        <div className="px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
          {error}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="SpO2" value={String(spo2Avg)} unit="%" icon={Wind} color="#06b6d4" sparklineData={sparkSpo2} delta={0} deltaLabel="stable" />
        <StatCard label="SpO2 Min" value={String(spo2Min)} unit="%" icon={Wind} color="#0891b2" />
        <StatCard label="Temp Deviation" value={`${tempDevVal > 0 ? '+' : ''}${tempDevVal}`} unit="°C" icon={Thermometer} color="#f97316" sparklineData={sparkTemp} />
        <StatCard label="VO2 Max" value={String(vo2Val)} unit="ml/kg/min" icon={Activity} color="#3b82f6" delta={2} deltaLabel="vs 3mo ago" />
        <StatCard label="CV Age" value={String(cvAge)} unit="yrs" icon={Heart} color="#10b981" delta={-ageDiff} deltaLabel="vs actual" />
        <StatCard label="Age Difference" value={String(-ageDiff)} unit="yrs" icon={Calendar} color="#22c55e" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* SpO2 Trend */}
        <ChartCard title="Blood Oxygen (SpO2)" subtitle="30-day trend" defaultRange="30D" timeRanges={['14D', '30D']}>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={spo2Data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis domain={[93, 100]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
              <Tooltip {...tt} formatter={(val) => [`${val}%`, 'SpO2']} />
              <ReferenceLine y={95} stroke="rgba(239,68,68,0.3)" strokeDasharray="4 4" label={{ value: 'Low', position: 'right', fill: '#6b7585', fontSize: 10 }} />
              <Line type="monotone" dataKey="spo2" stroke="#06b6d4" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Temperature Deviation */}
        <ChartCard title="Temperature Deviation" subtitle="30-day trend" defaultRange="30D" timeRanges={['14D', '30D']}>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={tempData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis domain={[-0.6, 0.6]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v > 0 ? '+' : ''}${v}°`} />
              <Tooltip {...tt} formatter={(val) => [`${val > 0 ? '+' : ''}${val}°C`, 'Deviation']} />
              <ReferenceLine y={0} stroke="rgba(255,255,255,0.15)" strokeDasharray="4 4" />
              <Line type="monotone" dataKey="deviation" stroke="#f97316" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* CV Age Badge */}
        <CVAgeBadge cvAge={cvAge} actualAge={actualAge} />
      </div>

      {/* VO2 Max Trend */}
      <ChartCard title="VO2 Max Trend" subtitle="Recent progression" defaultRange="12M" timeRanges={['6M', '12M']}>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={vo2Data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
            <YAxis domain={[35, 45]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} label={{ value: 'ml/kg/min', angle: -90, position: 'insideLeft', style: { fontSize: 10, fill: '#6b7585' } }} />
            <Tooltip {...tt} formatter={(val) => [`${val} ml/kg/min`, 'VO2 Max']} />
            <Line type="monotone" dataKey="vo2" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3, fill: '#3b82f6' }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}
