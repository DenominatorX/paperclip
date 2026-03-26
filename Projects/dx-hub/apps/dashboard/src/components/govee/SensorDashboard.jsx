import { useState, useEffect, useRef } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import {
  Thermometer, Droplets, CheckCircle, AlertTriangle, Clock,
  Loader2, AlertCircle,
} from 'lucide-react'
import ChartCard from '@/components/shared/ChartCard'
import { getDevices, getDeviceState } from '@/api/govee'

// ── Fallback mock data ───────────────────────────────────────────────
const MOCK_SENSORS = [
  { id: 'office', device: '', sku: '', name: 'Office Thermometer', model: 'H5075', temp: 72.4, humidity: 45, lastUpdate: '2 min ago', online: true },
  { id: 'bedroom', device: '', sku: '', name: 'Bedroom Sensor', model: 'H5074', temp: 68.1, humidity: 52, lastUpdate: '5 min ago', online: true },
  { id: 'garage', device: '', sku: '', name: 'Garage Monitor', model: 'H5072', temp: 58.7, humidity: 61, lastUpdate: '3 min ago', online: true },
]

const COMFORT_TEMP = [68, 76]
const COMFORT_HUM = [30, 50]

function isComfort(temp, humidity) {
  const tempOk = temp >= COMFORT_TEMP[0] && temp <= COMFORT_TEMP[1]
  const humOk = humidity >= COMFORT_HUM[0] && humidity <= COMFORT_HUM[1]
  return { tempOk, humOk, overall: tempOk && humOk }
}

const LINE_COLORS_PALETTE = ['#f97316', '#8b5cf6', '#06b6d4', '#22c55e', '#ef4444', '#eab308']

function SemicircularGauge({ value, min, max, unit, label }) {
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min)))
  const angle = pct * 180
  const rad = (angle * Math.PI) / 180
  const cx = 100, cy = 90, r = 70
  const needleX = cx + r * 0.85 * Math.cos(Math.PI - rad)
  const needleY = cy - r * 0.85 * Math.sin(Math.PI - rad)

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 110" className="w-48 h-auto">
        <path d="M 30 90 A 70 70 0 0 1 170 90" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="14" strokeLinecap="round" />
        <path d="M 30 90 A 70 70 0 0 1 55 40" fill="none" stroke="#3b82f6" strokeWidth="14" strokeLinecap="round" opacity="0.5" />
        <path d="M 65 32 A 70 70 0 0 1 135 32" fill="none" stroke="#22c55e" strokeWidth="14" opacity="0.5" />
        <path d="M 145 40 A 70 70 0 0 1 170 90" fill="none" stroke="#ef4444" strokeWidth="14" strokeLinecap="round" opacity="0.5" />
        <line x1={cx} y1={cy} x2={needleX} y2={needleY} stroke="white" strokeWidth="2" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="4" fill="white" />
        <text x={cx} y={cy - 15} textAnchor="middle" className="fill-txt text-lg font-bold" fontSize="20">
          {value}
        </text>
        <text x={cx} y={cy + 2} textAnchor="middle" className="fill-txt-muted" fontSize="10">
          {unit}
        </text>
      </svg>
      <span className="text-xs text-txt-muted -mt-1">{label}</span>
    </div>
  )
}

const tooltipStyle = {
  background: '#1e293b',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 8,
  color: '#e2e8f0',
  fontSize: 12,
}

/** Check if a Govee device type looks like a sensor/thermometer */
function isSensorType(type = '') {
  const t = type.toLowerCase()
  return t.includes('thermo') || t.includes('sensor') || t.includes('hygro') || t.includes('temperature')
}

/** Extract sensor readings from device state capabilities */
function extractSensorValues(caps = []) {
  let temp = null
  let humidity = null
  for (const c of caps) {
    if (c.instance === 'sensorTemperature' || (c.type || '').includes('temperature')) {
      temp = c.state?.value ?? null
    }
    if (c.instance === 'sensorHumidity' || (c.type || '').includes('humidity')) {
      humidity = c.state?.value ?? null
    }
  }
  return { temp, humidity }
}

const POLL_INTERVAL = 60_000 // 60 seconds

export default function SensorDashboard() {
  const [sensors, setSensors] = useState(MOCK_SENSORS)
  const [selectedSensor, setSelectedSensor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // History for charts — keyed by sensor id
  const [tempHistory, setTempHistory] = useState([])
  const [humHistory, setHumHistory] = useState([])
  const lineColorsRef = useRef({})

  // Assign stable colors to sensors
  function getLineColor(id) {
    if (!lineColorsRef.current[id]) {
      const idx = Object.keys(lineColorsRef.current).length
      lineColorsRef.current[id] = LINE_COLORS_PALETTE[idx % LINE_COLORS_PALETTE.length]
    }
    return lineColorsRef.current[id]
  }

  // ── Fetch sensor data ─────────────────────────────────────────────
  const fetchSensors = async (isInitial = false) => {
    if (isInitial) {
      setLoading(true)
      setError(null)
    }
    try {
      const devicesRes = await getDevices()
      const all = devicesRes?.data ?? []
      const sensorDevices = all.filter((d) => isSensorType(d.type))

      if (!sensorDevices.length) {
        if (isInitial) throw new Error('No sensor devices found')
        return
      }

      // Fetch states in parallel
      const stateResults = await Promise.allSettled(
        sensorDevices.map((d) => getDeviceState({ sku: d.sku, device: d.device }))
      )

      const now = new Date()
      const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

      const enriched = sensorDevices.map((d, i) => {
        const result = stateResults[i]
        const caps = result.status === 'fulfilled' ? (result.value?.payload?.capabilities ?? []) : []
        const { temp, humidity } = extractSensorValues(caps)
        const sensorId = d.device
        getLineColor(sensorId) // ensure color is assigned

        return {
          id: sensorId,
          device: d.device,
          sku: d.sku,
          name: d.deviceName || d.device,
          model: d.sku,
          temp: temp ?? '--',
          humidity: humidity ?? '--',
          lastUpdate: 'just now',
          online: result.status === 'fulfilled',
        }
      })

      setSensors(enriched)
      if (!selectedSensor || !enriched.find((s) => s.id === selectedSensor)) {
        setSelectedSensor(enriched[0]?.id ?? null)
      }

      // Append to chart history
      const tempPoint = { time: timeLabel }
      const humPoint = { time: timeLabel }
      enriched.forEach((s) => {
        if (typeof s.temp === 'number') tempPoint[s.id] = s.temp
        if (typeof s.humidity === 'number') humPoint[s.id] = s.humidity
      })

      setTempHistory((prev) => [...prev.slice(-95), tempPoint])
      setHumHistory((prev) => [...prev.slice(-95), humPoint])
    } catch (err) {
      if (isInitial) {
        setError(err.message || 'Failed to load sensors')
        // fallback data already set as default
        setSelectedSensor(MOCK_SENSORS[0].id)
      }
    } finally {
      if (isInitial) setLoading(false)
    }
  }

  // Initial fetch
  useEffect(() => {
    fetchSensors(true)
  }, [])

  // Polling
  useEffect(() => {
    const interval = setInterval(() => fetchSensors(false), POLL_INTERVAL)
    return () => clearInterval(interval)
  }, [])

  const selected = sensors.find((s) => s.id === selectedSensor) || sensors[0]

  // Build sensor ID list for chart lines
  const sensorIds = sensors.map((s) => s.id)

  return (
    <div className="space-y-6">
      {/* Loading */}
      {loading && (
        <div className="flex items-center gap-2 text-sm text-txt-muted">
          <Loader2 size={14} className="animate-spin" />
          Loading sensors...
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          <AlertCircle size={14} />
          {error} — showing cached data
        </div>
      )}

      {/* Sensor Readings Table */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-txt mb-4">Sensor Readings</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-txt-muted border-b border-surface-border">
                <th className="pb-2 font-medium">Sensor</th>
                <th className="pb-2 font-medium">Temp (°F)</th>
                <th className="pb-2 font-medium">Humidity (%)</th>
                <th className="pb-2 font-medium">Last Update</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Comfort</th>
              </tr>
            </thead>
            <tbody>
              {sensors.map((s) => {
                const tempNum = typeof s.temp === 'number' ? s.temp : null
                const humNum = typeof s.humidity === 'number' ? s.humidity : null
                const comfort = tempNum != null && humNum != null ? isComfort(tempNum, humNum) : { tempOk: true, humOk: true, overall: true }
                return (
                  <tr
                    key={s.id}
                    className={`border-b border-surface-border/50 last:border-0 cursor-pointer transition-colors ${
                      selectedSensor === s.id ? 'bg-white/5' : 'hover:bg-white/[0.02]'
                    }`}
                    onClick={() => setSelectedSensor(s.id)}
                  >
                    <td className="py-2.5 text-txt">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getLineColor(s.id) }} />
                        {s.name}
                      </div>
                    </td>
                    <td className="py-2.5">
                      <span className={`font-medium ${tempNum != null && !comfort.tempOk ? 'text-yellow-400' : 'text-txt'}`}>
                        {tempNum != null ? `${tempNum}°F` : '--'}
                      </span>
                    </td>
                    <td className="py-2.5">
                      <span className={`font-medium ${humNum != null && !comfort.humOk ? 'text-yellow-400' : 'text-txt'}`}>
                        {humNum != null ? `${humNum}%` : '--'}
                      </span>
                    </td>
                    <td className="py-2.5 text-txt-muted">
                      <div className="flex items-center gap-1">
                        <Clock size={11} />
                        {s.lastUpdate}
                      </div>
                    </td>
                    <td className="py-2.5">
                      <span className={`flex items-center gap-1 text-xs ${s.online ? 'text-green-400' : 'text-red-400'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${s.online ? 'bg-green-400' : 'bg-red-400'}`} />
                        {s.online ? 'Online' : 'Offline'}
                      </span>
                    </td>
                    <td className="py-2.5">
                      {tempNum == null || humNum == null ? (
                        <span className="text-xs text-txt-muted">--</span>
                      ) : comfort.overall ? (
                        <span className="flex items-center gap-1 text-xs text-green-400">
                          <CheckCircle size={12} /> Comfort
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-yellow-400">
                          <AlertTriangle size={12} />
                          {!comfort.tempOk && !comfort.humOk ? 'Temp & Humidity' : !comfort.tempOk ? 'Temp' : 'Humidity'}
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Gauges */}
      {selected && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-card p-5 flex flex-col items-center">
            <h3 className="text-sm font-semibold text-txt mb-2 self-start">Temperature -- {selected.name}</h3>
            <SemicircularGauge
              value={typeof selected.temp === 'number' ? selected.temp : 0}
              min={40}
              max={100}
              unit="°F"
              label="Temperature"
            />
            <div className="flex gap-4 mt-3 text-[10px] text-txt-muted">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" /> Cold (&lt;68°F)</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" /> Comfort (68-76°F)</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Hot (&gt;76°F)</span>
            </div>
          </div>
          <div className="glass-card p-5 flex flex-col items-center">
            <h3 className="text-sm font-semibold text-txt mb-2 self-start">Humidity -- {selected.name}</h3>
            <SemicircularGauge
              value={typeof selected.humidity === 'number' ? selected.humidity : 0}
              min={0}
              max={100}
              unit="%"
              label="Humidity"
            />
            <div className="flex gap-4 mt-3 text-[10px] text-txt-muted">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" /> Dry (&lt;30%)</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" /> Comfort (30-50%)</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Humid (&gt;50%)</span>
            </div>
          </div>
        </div>
      )}

      {/* Temperature Chart */}
      <ChartCard title="Temperature Comparison" subtitle="Live polling every 60s" timeRanges={[]}>
        <div className="h-72">
          {tempHistory.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tempHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 10, fill: '#6b7585' }}
                  interval="preserveStartEnd"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#6b7585' }}
                  domain={['auto', 'auto']}
                  axisLine={false}
                  tickLine={false}
                  unit="°F"
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                {sensorIds.map((id) => {
                  const sensor = sensors.find((s) => s.id === id)
                  return (
                    <Line
                      key={id}
                      type="monotone"
                      dataKey={id}
                      stroke={getLineColor(id)}
                      strokeWidth={2}
                      dot={false}
                      name={sensor?.name || id}
                    />
                  )
                })}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-sm text-txt-muted">
              Collecting data points... Chart will appear after the next poll.
            </div>
          )}
        </div>
      </ChartCard>

      {/* Humidity Chart */}
      <ChartCard title="Humidity Comparison" subtitle="Live polling every 60s" timeRanges={[]}>
        <div className="h-72">
          {humHistory.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={humHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 10, fill: '#6b7585' }}
                  interval="preserveStartEnd"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#6b7585' }}
                  domain={['auto', 'auto']}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                {sensorIds.map((id) => {
                  const sensor = sensors.find((s) => s.id === id)
                  return (
                    <Line
                      key={id}
                      type="monotone"
                      dataKey={id}
                      stroke={getLineColor(id)}
                      strokeWidth={2}
                      dot={false}
                      name={sensor?.name || id}
                    />
                  )
                })}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-sm text-txt-muted">
              Collecting data points... Chart will appear after the next poll.
            </div>
          )}
        </div>
      </ChartCard>
    </div>
  )
}
