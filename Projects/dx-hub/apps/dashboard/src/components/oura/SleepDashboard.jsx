import { useMemo } from 'react'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import {
  Moon, Clock, Gauge, Brain, Timer, Heart, BedDouble, Zap, Loader2,
} from 'lucide-react'
import { format } from 'date-fns'
import StatCard from '@/components/shared/StatCard'
import ChartCard from '@/components/shared/ChartCard'
import ConnectOuraPrompt from '@/components/oura/ConnectOuraPrompt'
import useOuraStore from '@/stores/useOuraStore'
import useOuraData from '@/hooks/useOuraData'
import { getDailySleep, getSleep } from '@/api/oura'

// ── Chart tooltip style ───────────────────────────────────────────────
const tt = {
  contentStyle: {
    backgroundColor: 'rgba(17,17,24,0.95)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '8px',
    fontSize: '12px',
    color: '#e0e0e6',
  },
}

const stageLabels = { 0: 'Deep', 1: 'Light', 2: 'REM', 3: 'Awake' }

// ── Mock Data (fallback) ──────────────────────────────────────────────

const hypnoBase = [
  ...Array(3).fill(3), ...Array(2).fill(1), ...Array(8).fill(0),
  ...Array(6).fill(1), ...Array(8).fill(2),
  ...Array(5).fill(1), ...Array(7).fill(0), ...Array(4).fill(1),
  ...Array(10).fill(2), ...Array(2).fill(3),
  ...Array(6).fill(1), ...Array(5).fill(0), ...Array(4).fill(1),
  ...Array(12).fill(2),
  ...Array(6).fill(1), ...Array(1).fill(3), ...Array(5).fill(1),
  ...Array(2).fill(3),
]
const mockHypnogramData = hypnoBase.slice(0, 96).map((stage, i) => {
  const totalMin = i * 5
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  return {
    time: `${String(23 + h >= 24 ? h - 1 : 23 + h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    stage,
    label: stageLabels[stage],
  }
})

const mockDonutData = [
  { name: 'Light', value: 47, color: '#818cf8' },
  { name: 'REM', value: 22, color: '#a78bfa' },
  { name: 'Deep', value: 16, color: '#6366f1' },
  { name: 'Awake', value: 5, color: '#f87171' },
]

const mockDurationData = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(2026, 1, 24 + i)
  const hours = 6.5 + Math.sin(i * 0.35) * 1.2 + Math.cos(i * 0.2) * 0.5
  const eff = 85 + Math.sin(i * 0.4) * 8
  return {
    day: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    hours: Math.round(hours * 10) / 10,
    efficiency: Math.round(eff),
  }
})

const mockBedtimeData = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(2026, 1, 24 + i)
  const bedMin = 22 * 60 + 30 + Math.round(Math.sin(i * 0.5) * 45 + (Math.random() - 0.5) * 20)
  const wakeMin = 6 * 60 + 30 + Math.round(Math.cos(i * 0.4) * 30 + (Math.random() - 0.5) * 15)
  return {
    day: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    bedtime: bedMin,
    waketime: wakeMin,
    bedLabel: `${Math.floor(bedMin / 60)}:${String(bedMin % 60).padStart(2, '0')}`,
    wakeLabel: `${Math.floor(wakeMin / 60)}:${String(wakeMin % 60).padStart(2, '0')}`,
  }
})

const mockHrvSleepData = Array.from({ length: 96 }, (_, i) => {
  const hour = i * 5 / 60
  const base = 38 + hour * 1.5
  const noise = Math.sin(i * 0.4) * 6 + Math.cos(i * 0.25) * 4
  return {
    time: `${String(Math.floor(23 + hour) >= 24 ? Math.floor(hour - 1) : Math.floor(23 + hour)).padStart(2, '0')}:${String((i * 5) % 60).padStart(2, '0')}`,
    hrv: Math.round(base + noise),
  }
})

// ── Helpers ───────────────────────────────────────────────────────────

function minutesToHm(seconds) {
  if (seconds == null) return '—'
  const totalMin = typeof seconds === 'number' && seconds > 1000 ? Math.round(seconds / 60) : seconds
  const h = Math.floor(totalMin / 60)
  const m = Math.round(totalMin % 60)
  return `${h}h ${String(m).padStart(2, '0')}m`
}

function fmtDay(dateStr) {
  return format(new Date(dateStr), 'MMM d')
}

// Map Oura sleep phase string to numeric stage
const phaseMap = { deep: 0, light: 1, rem: 2, awake: 3, restless: 3 }

// ── Component ─────────────────────────────────────────────────────────

export default function SleepDashboard() {
  const isConnected = useOuraStore((s) => s.isConnected)

  const fetchers = useMemo(() => [getDailySleep, getSleep], [])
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

  const [dailySleepRes, sleepRes] = data || []
  const dailySleep = dailySleepRes?.data || []
  const sleepSessions = sleepRes?.data || []
  const hasData = dailySleep.length > 0

  // Latest night
  const latest = dailySleep[dailySleep.length - 1]
  const latestSession = sleepSessions[sleepSessions.length - 1]

  // Stat card values
  const sleepScore = latest?.score ?? 82
  const totalSec = latestSession?.total_sleep_duration ?? null
  const timeInBedSec = latestSession?.time_in_bed ?? null
  const efficiencyVal = latest?.contributors?.efficiency ?? latestSession?.efficiency ?? 92
  const remSec = latestSession?.rem_sleep_duration ?? null
  const deepSec = latestSession?.deep_sleep_duration ?? null
  const latencySec = latestSession?.latency ?? null
  const lowestHR = latestSession?.lowest_heart_rate ?? 52

  const sparkScores = hasData ? dailySleep.slice(-7).map((d) => d.score ?? 0) : [78, 82, 74, 88, 85, 79, 82]
  const sparkDuration = hasData
    ? sleepSessions.slice(-7).map((d) => Math.round((d.total_sleep_duration ?? 0) / 3600 * 10) / 10)
    : [7.1, 7.5, 6.8, 7.9, 7.2, 7.0, 7.4]
  const sparkEfficiency = hasData
    ? dailySleep.slice(-7).map((d) => d.contributors?.efficiency ?? 90)
    : [89, 92, 88, 94, 91, 90, 92]

  // Hypnogram from latest session's sleep_phase_5_min or type_5_min
  const hypnogramData = (() => {
    if (!latestSession) return mockHypnogramData
    const phases = latestSession.sleep_phase_5_min || latestSession.type_5_min
    if (!phases) return mockHypnogramData
    const bedtime = latestSession.bedtime_start ? new Date(latestSession.bedtime_start) : null
    return phases.split('').map((ch, i) => {
      const stageNum = parseInt(ch, 10)
      const stage = isNaN(stageNum) ? (phaseMap[ch] ?? 1) : Math.min(stageNum, 3)
      const t = bedtime ? new Date(bedtime.getTime() + i * 5 * 60000) : null
      return {
        time: t ? format(t, 'HH:mm') : `${String(Math.floor(i * 5 / 60)).padStart(2, '0')}:${String((i * 5) % 60).padStart(2, '0')}`,
        stage,
        label: stageLabels[stage] || 'Light',
      }
    })
  })()

  // Sleep stages donut from latest session
  const donutData = (() => {
    if (!latestSession) return mockDonutData
    const total = (latestSession.total_sleep_duration || 1)
    const pct = (sec) => Math.round((sec || 0) / total * 100)
    return [
      { name: 'Light', value: pct(latestSession.light_sleep_duration), color: '#818cf8' },
      { name: 'REM', value: pct(latestSession.rem_sleep_duration), color: '#a78bfa' },
      { name: 'Deep', value: pct(latestSession.deep_sleep_duration), color: '#6366f1' },
      { name: 'Awake', value: pct(latestSession.awake_time), color: '#f87171' },
    ]
  })()

  // Duration bar chart
  const durationData = hasData
    ? sleepSessions.map((s) => ({
        day: fmtDay(s.day),
        hours: Math.round((s.total_sleep_duration ?? 0) / 3600 * 10) / 10,
        efficiency: s.efficiency ?? 90,
      }))
    : mockDurationData

  // Bedtime consistency
  const bedtimeData = hasData
    ? sleepSessions.map((s) => {
        const bed = s.bedtime_start ? new Date(s.bedtime_start) : null
        const wake = s.bedtime_end ? new Date(s.bedtime_end) : null
        const bedMin = bed ? bed.getHours() * 60 + bed.getMinutes() : 22 * 60 + 30
        const wakeMin = wake ? wake.getHours() * 60 + wake.getMinutes() : 6 * 60 + 30
        return {
          day: fmtDay(s.day),
          bedtime: bedMin,
          waketime: wakeMin,
        }
      })
    : mockBedtimeData

  // HRV during sleep from latest session
  const hrvSleepData = (() => {
    if (!latestSession?.hrv?.items) return mockHrvSleepData
    const bedtime = latestSession.bedtime_start ? new Date(latestSession.bedtime_start) : null
    return latestSession.hrv.items
      .filter((item) => item != null)
      .map((val, i) => ({
        time: bedtime ? format(new Date(bedtime.getTime() + i * 5 * 60000), 'HH:mm') : `${String(Math.floor(i * 5 / 60)).padStart(2, '0')}:${String((i * 5) % 60).padStart(2, '0')}`,
        hrv: val ?? 0,
      }))
  })()

  return (
    <div className="space-y-6">
      {error && (
        <div className="px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
          {error}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Sleep Score" value={String(sleepScore)} icon={Moon} color="#6366f1" sparklineData={sparkScores} delta={3} deltaLabel="vs avg" />
        <StatCard label="Duration" value={totalSec != null ? minutesToHm(totalSec) : '7h 23m'} icon={Clock} color="#818cf8" sparklineData={sparkDuration} delta={2} deltaLabel="vs avg" />
        <StatCard label="Time in Bed" value={timeInBedSec != null ? minutesToHm(timeInBedSec) : '8h 02m'} icon={BedDouble} color="#a78bfa" />
        <StatCard label="Efficiency" value={String(efficiencyVal)} unit="%" icon={Gauge} color="#6366f1" sparklineData={sparkEfficiency} delta={1} deltaLabel="vs avg" />
        <StatCard label="REM Sleep" value={remSec != null ? minutesToHm(remSec) : '1h 48m'} icon={Brain} color="#a78bfa" delta={5} deltaLabel="vs avg" />
        <StatCard label="Deep Sleep" value={deepSec != null ? minutesToHm(deepSec) : '1h 12m'} icon={Moon} color="#6366f1" delta={-2} deltaLabel="vs avg" />
        <StatCard label="Latency" value={latencySec != null ? String(Math.round(latencySec / 60)) : '8'} unit="min" icon={Timer} color="#22c55e" delta={-15} deltaLabel="faster" />
        <StatCard label="Lowest HR" value={String(lowestHR)} unit="bpm" icon={Heart} color="#ef4444" delta={-3} deltaLabel="vs avg" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Hypnogram */}
        <ChartCard title="Sleep Hypnogram" subtitle="Last night stages" className="lg:col-span-2" timeRanges={[]}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={hypnogramData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={11} />
              <YAxis
                domain={[0, 3]}
                ticks={[0, 1, 2, 3]}
                tickFormatter={(v) => stageLabels[v] || ''}
                tick={{ fontSize: 10, fill: '#6b7585' }}
                tickLine={false}
                axisLine={false}
                width={45}
              />
              <Tooltip
                {...tt}
                formatter={(val) => [stageLabels[val], 'Stage']}
              />
              <Area
                type="stepAfter"
                dataKey="stage"
                stroke="#818cf8"
                fill="#6366f1"
                fillOpacity={0.25}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Sleep Stages Donut */}
        <ChartCard title="Sleep Stages" subtitle="Distribution" timeRanges={[]}>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={donutData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {donutData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip {...tt} formatter={(val, name) => [`${val}%`, name]} />
              <Legend
                wrapperStyle={{ fontSize: 11, color: '#6b7585' }}
                formatter={(val) => <span className="text-txt-secondary text-xs">{val}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Duration Bar Chart */}
        <ChartCard title="Sleep Duration" subtitle="30 nights" defaultRange="30D" timeRanges={['14D', '30D']}>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={durationData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis domain={[4, 10]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} label={{ value: 'hrs', angle: -90, position: 'insideLeft', style: { fontSize: 10, fill: '#6b7585' } }} />
              <Tooltip {...tt} formatter={(val, name) => [name === 'hours' ? `${val}h` : `${val}%`, name === 'hours' ? 'Duration' : 'Efficiency']} />
              <Bar dataKey="hours" radius={[3, 3, 0, 0]}>
                {durationData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={entry.efficiency >= 90 ? '#6366f1' : entry.efficiency >= 85 ? '#818cf8' : '#a78bfa'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Bedtime Consistency */}
        <ChartCard title="Bedtime Consistency" subtitle="Bed & wake times" defaultRange="30D" timeRanges={['14D', '30D']}>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={bedtimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis
                domain={['dataMin - 20', 'dataMax + 20']}
                tick={{ fontSize: 10, fill: '#6b7585' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`}
              />
              <Tooltip {...tt} />
              <Line type="monotone" dataKey="bedtime" stroke="#6366f1" strokeWidth={2} dot={false} name="Bedtime" />
              <Line type="monotone" dataKey="waketime" stroke="#f59e0b" strokeWidth={2} dot={false} name="Wake" />
              <Legend wrapperStyle={{ fontSize: 11, color: '#6b7585' }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* HRV During Sleep */}
        <ChartCard title="HRV During Sleep" subtitle="Last night" className="lg:col-span-2" timeRanges={[]}>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={hrvSleepData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} interval={11} />
              <YAxis domain={[20, 70]} tick={{ fontSize: 10, fill: '#6b7585' }} tickLine={false} axisLine={false} />
              <Tooltip {...tt} />
              <Line type="monotone" dataKey="hrv" stroke="#ec4899" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  )
}
