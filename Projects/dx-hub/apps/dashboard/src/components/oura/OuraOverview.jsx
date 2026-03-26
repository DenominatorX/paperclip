import { useMemo } from 'react'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import {
  Moon, Heart, Footprints, Activity, Brain, Thermometer,
  Wind, Flame, Dumbbell, Zap, Shield, Gauge, Loader2,
} from 'lucide-react'
import { format } from 'date-fns'
import StatCard from '@/components/shared/StatCard'
import ChartCard from '@/components/shared/ChartCard'
import ScoreRing from '@/components/shared/ScoreRing'
import ConnectOuraPrompt from '@/components/oura/ConnectOuraPrompt'
import useOuraStore from '@/stores/useOuraStore'
import useOuraData from '@/hooks/useOuraData'
import {
  getDailySleep, getDailyReadiness, getDailyActivity,
  getHeartRate, getDailyStress, getDailyResilience,
  getDailySpo2, getDailyCardiovascularAge, getVo2Max, getWorkout,
} from '@/api/oura'

// ── Mock Data (fallback) ──────────────────────────────────────────────

const days14 = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(2026, 2, 12 + i)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
})

const days30 = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(2026, 1, 24 + i)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
})

const days7 = Array.from({ length: 7 }, (_, i) => {
  const d = new Date(2026, 2, 19 + i)
  return d.toLocaleDateString('en-US', { weekday: 'short' })
})

const mockSleepStagesData = days14.map((day, i) => ({
  day,
  deep: 60 + Math.round(Math.sin(i * 0.7) * 15),
  light: 170 + Math.round(Math.cos(i * 0.5) * 25),
  rem: 95 + Math.round(Math.sin(i * 0.9) * 20),
  awake: 15 + Math.round(Math.abs(Math.sin(i * 1.1)) * 12),
}))

const mockHr24Data = Array.from({ length: 288 }, (_, i) => {
  const hour = i / 12
  const isSleep = hour >= 0 && hour < 7
  const isActive = hour >= 10 && hour < 11.5 || hour >= 17 && hour < 18
  const base = isSleep ? 54 : isActive ? 110 : 72
  const noise = (Math.sin(i * 0.3) + Math.cos(i * 0.17)) * (isSleep ? 4 : isActive ? 18 : 8)
  return {
    time: `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.floor((hour % 1) * 60)).padStart(2, '0')}`,
    hr: Math.round(base + noise),
  }
})

const mockStepsData = days7.map((day, i) => ({
  day,
  steps: [7842, 10231, 6504, 8932, 12103, 5467, 8432][i],
}))

const mockReadinessTrend = days30.map((day, i) => ({
  day,
  score: Math.round(72 + Math.sin(i * 0.25) * 10 + Math.cos(i * 0.15) * 5),
}))

const mockHrvTrend = days30.map((day, i) => ({
  day,
  hrv: Math.round(40 + Math.sin(i * 0.3) * 8 + Math.cos(i * 0.2) * 4),
}))

const mockActivityTrend = days14.map((day, i) => ({
  day,
  score: Math.round(78 + Math.sin(i * 0.4) * 12 + Math.cos(i * 0.3) * 5),
}))

const mockSparkSleep = [78, 82, 74, 88, 85, 79, 82]
const mockSparkHR = [60, 58, 62, 57, 59, 58, 56]
const mockSparkHRV = [38, 44, 40, 46, 42, 41, 43]
const mockSparkSteps = [7200, 10000, 6500, 8900, 12000, 5400, 8400]

const chartTooltipStyle = {
  contentStyle: {
    backgroundColor: 'rgba(17,17,24,0.95)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '8px',
    fontSize: '12px',
    color: '#e0e0e6',
  },
}

// ── Helpers ───────────────────────────────────────────────────────────

function fmtDay(dateStr) {
  return format(new Date(dateStr), 'MMM d')
}

function minutesToHm(mins) {
  if (mins == null) return '—'
  const h = Math.floor(mins / 60)
  const m = Math.round(mins % 60)
  return `${h}h ${String(m).padStart(2, '0')}m`
}

function avg(arr) {
  if (!arr.length) return 0
  return Math.round(arr.reduce((a, b) => a + b, 0) / arr.length)
}

function last7Delta(arr, key) {
  if (arr.length < 8) return null
  const recent = arr.slice(-7)
  const prior = arr.slice(-14, -7)
  if (!prior.length) return null
  const recentAvg = avg(recent.map((d) => d[key]))
  const priorAvg = avg(prior.map((d) => d[key]))
  return recentAvg - priorAvg
}

// ── Component ─────────────────────────────────────────────────────────

export default function OuraOverview() {
  const isConnected = useOuraStore((s) => s.isConnected)

  const fetchers = useMemo(
    () => [getDailySleep, getDailyReadiness, getDailyActivity, getHeartRate, getDailyStress, getDailyResilience, getDailySpo2, getDailyCardiovascularAge, getVo2Max, getWorkout],
    []
  )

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

  // Parse API data or fall back to mock
  const [dailySleepRes, readinessRes, activityRes, hrRes, stressRes, resilienceRes, spo2Res, cvAgeRes, vo2Res, workoutRes] = data || []
  const dailySleep = dailySleepRes?.data || []
  const readiness = readinessRes?.data || []
  const activity = activityRes?.data || []
  const hrData = hrRes?.data || []
  const stressData = stressRes?.data || []
  const resilienceData = resilienceRes?.data || []
  const spo2Items = spo2Res?.data || []
  const cvAgeItems = cvAgeRes?.data || []
  const vo2Items = vo2Res?.data || []
  const workoutItems = workoutRes?.data || []

  const hasData = dailySleep.length > 0

  // Latest values
  const latestSleep = dailySleep[dailySleep.length - 1]
  const latestReadiness = readiness[readiness.length - 1]
  const latestActivity = activity[activity.length - 1]
  const latestStress = stressData[stressData.length - 1]
  const latestResilience = resilienceData[resilienceData.length - 1]
  const latestSpo2 = spo2Items[spo2Items.length - 1]
  const latestCvAge = cvAgeItems[cvAgeItems.length - 1]
  const latestVo2 = vo2Items[vo2Items.length - 1]

  // Score ring values
  const sleepScore = latestSleep?.score ?? 82
  const readinessScore = latestReadiness?.score ?? 75
  const activityScore = latestActivity?.score ?? 88

  // Stat card values
  const totalSleepMin = latestSleep?.contributors?.total_sleep != null
    ? latestSleep.contributors.total_sleep
    : (latestSleep?.total_sleep_duration != null ? Math.round(latestSleep.total_sleep_duration / 60) : null)
  const remMin = latestSleep?.contributors?.rem_sleep != null
    ? latestSleep.contributors.rem_sleep
    : null
  const deepMin = latestSleep?.contributors?.deep_sleep != null
    ? latestSleep.contributors.deep_sleep
    : null
  const efficiency = latestSleep?.contributors?.efficiency ?? latestSleep?.efficiency ?? 92

  const restingHR = latestReadiness?.contributors?.resting_heart_rate ?? 58
  const hrv = latestReadiness?.contributors?.hrv_balance ?? 42
  const tempDev = latestReadiness?.contributors?.body_temperature != null
    ? `+${latestReadiness.contributors.body_temperature}`
    : '+0.2'
  const spo2Val = latestSpo2?.spo2_percentage?.average ?? 97

  const steps = latestActivity?.steps ?? 8432
  const activeCal = latestActivity?.active_calories ?? 420
  const totalCal = latestActivity?.total_calories ?? 2180

  const stressLevel = latestStress?.stress_high != null
    ? (latestStress.stress_high > 50 ? 'High' : latestStress.stress_high > 25 ? 'Moderate' : 'Normal')
    : 'Normal'
  const resilienceLevel = latestResilience?.level ?? 'Strong'
  const vo2Val = latestVo2?.vo2_max ?? 42.1
  const cvAge = latestCvAge?.vascular_age ?? 32

  // Sparklines from last 7 data points
  const sparkSleep = hasData ? dailySleep.slice(-7).map((d) => d.score ?? 0) : mockSparkSleep
  const sparkHR = hasData ? readiness.slice(-7).map((d) => d.contributors?.resting_heart_rate ?? 60) : mockSparkHR
  const sparkHRV = hasData ? readiness.slice(-7).map((d) => d.contributors?.hrv_balance ?? 40) : mockSparkHRV
  const sparkSteps = hasData ? activity.slice(-7).map((d) => d.steps ?? 0) : mockSparkSteps

  // Chart data
  const sleepStagesData = hasData
    ? dailySleep.slice(-14).map((d) => ({
        day: fmtDay(d.day),
        deep: Math.round((d.contributors?.deep_sleep ?? 60)),
        light: Math.round((d.contributors?.total_sleep ?? 170) - (d.contributors?.deep_sleep ?? 60) - (d.contributors?.rem_sleep ?? 95)),
        rem: Math.round((d.contributors?.rem_sleep ?? 95)),
        awake: Math.round((d.contributors?.efficiency != null ? (100 - d.contributors.efficiency) * 3.5 : 15)),
      }))
    : mockSleepStagesData

  const hr24Data = hasData && hrData.length > 0
    ? hrData.map((d) => ({
        time: format(new Date(d.timestamp), 'HH:mm'),
        hr: d.bpm,
      }))
    : mockHr24Data

  const stepsChartData = hasData
    ? activity.slice(-7).map((d) => ({
        day: format(new Date(d.day), 'EEE'),
        steps: d.steps ?? 0,
      }))
    : mockStepsData

  const readinessTrend = hasData
    ? readiness.map((d) => ({ day: fmtDay(d.day), score: d.score ?? 0 }))
    : mockReadinessTrend

  const hrvTrend = hasData
    ? readiness.map((d) => ({ day: fmtDay(d.day), hrv: d.contributors?.hrv_balance ?? 0 }))
    : mockHrvTrend

  const activityTrend = hasData
    ? activity.slice(-14).map((d) => ({ day: fmtDay(d.day), score: d.score ?? 0 }))
    : mockActivityTrend

  const sleepDelta = hasData ? last7Delta(dailySleep, 'score') : 3
  const workoutCount = workoutItems.filter((w) => {
    const d = new Date(w.day || w.start_datetime)
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7)
    return d >= weekAgo
  }).length || 3

  return (
    <div className="space-y-6">
      {error && (
        <div className="px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
          {error}
        </div>
      )}

      {/* Score Rings */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ScoreRing score={sleepScore} label="Sleep Score" sublabel="Last Night" color="#6366f1" />
        <ScoreRing score={readinessScore} label="Readiness Score" sublabel="Today" color="#22c55e" />
        <ScoreRing score={activityScore} label="Activity Score" sublabel="Today" color="#f59e0b" />
      </div>

      {/* Stat Cards 4x4 Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total Sleep" value={totalSleepMin != null ? minutesToHm(totalSleepMin) : '7h 23m'} icon={Moon} color="#6366f1" sparklineData={sparkSleep} delta={sleepDelta} deltaLabel="vs avg" />
        <StatCard label="REM Sleep" value={remMin != null ? minutesToHm(remMin) : '1h 48m'} icon={Brain} color="#a78bfa" delta={5} deltaLabel="vs avg" />
        <StatCard label="Deep Sleep" value={deepMin != null ? minutesToHm(deepMin) : '1h 12m'} icon={Moon} color="#818cf8" delta={-2} deltaLabel="vs avg" />
        <StatCard label="Sleep Efficiency" value={String(efficiency)} unit="%" icon={Gauge} color="#6366f1" delta={1} deltaLabel="vs avg" />

        <StatCard label="Resting HR" value={String(restingHR)} unit="bpm" icon={Heart} color="#ef4444" sparklineData={sparkHR} delta={-2} deltaLabel="vs avg" />
        <StatCard label="HRV" value={String(hrv)} unit="ms" icon={Activity} color="#ec4899" sparklineData={sparkHRV} delta={4} deltaLabel="vs avg" />
        <StatCard label="Temp Deviation" value={tempDev} unit="°C" icon={Thermometer} color="#f97316" />
        <StatCard label="SpO2" value={String(spo2Val)} unit="%" icon={Wind} color="#06b6d4" delta={0} deltaLabel="stable" />

        <StatCard label="Steps" value={steps.toLocaleString()} icon={Footprints} color="#22c55e" sparklineData={sparkSteps} delta={8} deltaLabel="vs avg" />
        <StatCard label="Active Calories" value={String(activeCal)} unit="kcal" icon={Flame} color="#f59e0b" delta={12} deltaLabel="vs avg" />
        <StatCard label="Total Calories" value={totalCal.toLocaleString()} unit="kcal" icon={Flame} color="#eab308" />
        <StatCard label="Workouts" value={String(workoutCount)} unit="this week" icon={Dumbbell} color="#8b5cf6" />

        <StatCard label="Stress" value={stressLevel} icon={Zap} color="#22c55e" />
        <StatCard label="Resilience" value={resilienceLevel} icon={Shield} color="#06b6d4" />
        <StatCard label="VO2 Max" value={String(vo2Val)} unit="ml/kg/min" icon={Activity} color="#3b82f6" />
        <StatCard label="CV Age" value={String(cvAge)} unit="yrs" icon={Heart} color="#10b981" delta={-3} deltaLabel="vs actual" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Sleep Stages Stacked Area */}
        <ChartCard title="Sleep Stages" subtitle="14-day breakdown" defaultRange="14D" timeRanges={['7D', '14D', '30D']}>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={sleepStagesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} label={{ value: 'min', angle: -90, position: 'insideLeft', style: { fontSize: 10, fill: '#6b7585' } }} />
              <Tooltip {...chartTooltipStyle} />
              <Area type="monotone" dataKey="deep" stackId="1" stroke="#6366f1" fill="#6366f1" fillOpacity={0.7} />
              <Area type="monotone" dataKey="light" stackId="1" stroke="#818cf8" fill="#818cf8" fillOpacity={0.4} />
              <Area type="monotone" dataKey="rem" stackId="1" stroke="#a78bfa" fill="#a78bfa" fillOpacity={0.6} />
              <Area type="monotone" dataKey="awake" stackId="1" stroke="#f87171" fill="#f87171" fillOpacity={0.3} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#6b7585' }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Heart Rate 24h */}
        <ChartCard title="Heart Rate" subtitle="24-hour timeline" timeRanges={['24H']}>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={hr24Data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={35} />
              <YAxis domain={[40, 160]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...chartTooltipStyle} />
              <Line type="monotone" dataKey="hr" stroke="#ef4444" strokeWidth={1.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Steps Bar Chart */}
        <ChartCard title="Daily Steps" subtitle="Last 7 days" defaultRange="7D" timeRanges={['7D', '14D', '30D']}>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stepsChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...chartTooltipStyle} />
              <Bar dataKey="steps" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Readiness Trend */}
        <ChartCard title="Readiness Trend" subtitle="30-day score" defaultRange="30D" timeRanges={['14D', '30D', '90D']}>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={readinessTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...chartTooltipStyle} />
              <Line type="monotone" dataKey="score" stroke="#22c55e" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* HRV Trend */}
        <ChartCard title="HRV Trend" subtitle="30-day average" defaultRange="30D" timeRanges={['14D', '30D', '90D']}>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={hrvTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis domain={[25, 60]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...chartTooltipStyle} />
              <Line type="monotone" dataKey="hrv" stroke="#ec4899" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Activity Trend */}
        <ChartCard title="Activity Trend" subtitle="14-day score" defaultRange="14D" timeRanges={['7D', '14D', '30D']}>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={activityTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...chartTooltipStyle} />
              <Line type="monotone" dataKey="score" stroke="#f59e0b" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  )
}
