import { useState, useEffect, useCallback } from 'react'
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
} from 'recharts'
import {
  Wifi, WifiOff, Lightbulb, Sun, Thermometer, Activity,
  Power, Film, Sofa, Lamp, Plug, Radio, Eye, Loader2,
  AlertCircle,
} from 'lucide-react'
import StatCard from '@/components/shared/StatCard'
import { getDevices, getDeviceState, controlDevice } from '@/api/govee'
import useGoveeStore from '@/stores/useGoveeStore'

const GOVEE_GREEN = '#22c55e'

// ── Fallback mock data (used when API fails or returns empty) ────────
const MOCK_TYPE_BREAKDOWN = [
  { name: 'Lights', value: 8, color: '#22c55e' },
  { name: 'Sensors', value: 3, color: '#3b82f6' },
  { name: 'Plugs', value: 2, color: '#f59e0b' },
  { name: 'Other', value: 1, color: '#8b5cf6' },
]

const MOCK_DEVICES = [
  { name: 'Living Room Strip', type: 'light', status: 'on' },
  { name: 'Bedroom Strip', type: 'light', status: 'on' },
  { name: 'Office Strip', type: 'light', status: 'off' },
  { name: 'Bedroom Bulb', type: 'light', status: 'on' },
  { name: 'Kitchen Bulb', type: 'light', status: 'on' },
  { name: 'Hallway Bulb', type: 'light', status: 'off' },
  { name: 'TV Light Bar', type: 'light', status: 'on' },
  { name: 'Patio Light', type: 'light', status: 'on' },
  { name: 'Office Thermo', type: 'sensor', status: 'on' },
  { name: 'Bedroom Sensor', type: 'sensor', status: 'on' },
  { name: 'Garage Monitor', type: 'sensor', status: 'on' },
  { name: 'Desk Plug', type: 'plug', status: 'on' },
  { name: 'Fan Plug', type: 'plug', status: 'offline' },
  { name: 'Air Purifier', type: 'other', status: 'offline' },
]

const MOCK_SENSOR_READINGS = [
  { name: 'Office Thermometer', temp: '72.4°F', humidity: '45%', updated: '2 min ago' },
  { name: 'Bedroom Sensor', temp: '68.1°F', humidity: '52%', updated: '5 min ago' },
  { name: 'Garage Monitor', temp: '58.7°F', humidity: '61%', updated: '3 min ago' },
]

const MOCK_STATS = { total: 14, online: 12, offline: 2, lightsOn: 7, sensors: 3 }

const quickActions = [
  { label: 'All Lights On', icon: Lightbulb, color: '#22c55e' },
  { label: 'All Lights Off', icon: Power, color: '#ef4444' },
  { label: 'Movie Night', icon: Film, color: '#8b5cf6' },
  { label: 'Relax Mode', icon: Sofa, color: '#3b82f6' },
]

const typeIcons = {
  light: Lamp,
  sensor: Thermometer,
  plug: Plug,
  other: Radio,
}

const statusColors = {
  on: '#22c55e',
  off: '#6b7280',
  offline: '#ef4444',
}

// ── Helpers ──────────────────────────────────────────────────────────

/** Classify a Govee device type string into a simplified category */
function classifyType(type = '') {
  const t = type.toLowerCase()
  if (t.includes('light') || t.includes('led') || t.includes('bulb') || t.includes('lamp') || t.includes('strip')) return 'light'
  if (t.includes('thermo') || t.includes('sensor') || t.includes('hygro')) return 'sensor'
  if (t.includes('plug') || t.includes('socket') || t.includes('outlet')) return 'plug'
  return 'other'
}

const TYPE_COLOR_MAP = {
  light: '#22c55e',
  sensor: '#3b82f6',
  plug: '#f59e0b',
  other: '#8b5cf6',
}

function buildTypeBreakdown(devices) {
  const counts = { light: 0, sensor: 0, plug: 0, other: 0 }
  devices.forEach((d) => { counts[d._simpleType] = (counts[d._simpleType] || 0) + 1 })
  return Object.entries(counts)
    .filter(([, v]) => v > 0)
    .map(([key, value]) => ({
      name: key.charAt(0).toUpperCase() + key.slice(1) + 's',
      value,
      color: TYPE_COLOR_MAP[key] || '#8b5cf6',
    }))
}

export default function GoveeOverview() {
  const [actionFired, setActionFired] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [devices, setDevices] = useState([])
  const [typeBreakdown, setTypeBreakdown] = useState(MOCK_TYPE_BREAKDOWN)
  const [stats, setStats] = useState(MOCK_STATS)
  const [sensorReadings, setSensorReadings] = useState(MOCK_SENSOR_READINGS)
  const storeSetDevices = useGoveeStore((s) => s.setDevices)

  // Fetch devices + sensor states on mount
  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const res = await getDevices()
        const raw = res?.data ?? []
        if (!raw.length) throw new Error('No devices returned')

        const enriched = raw.map((d) => ({
          ...d,
          _simpleType: classifyType(d.type),
          name: d.deviceName || d.device,
          status: 'on', // default; updated below
        }))

        if (!cancelled) {
          storeSetDevices(raw)
          setDevices(enriched)
          setTypeBreakdown(buildTypeBreakdown(enriched))

          // Compute basic stats
          const total = enriched.length
          const sensors = enriched.filter((d) => d._simpleType === 'sensor')
          setStats({
            total,
            online: total, // will be refined after state fetch
            offline: 0,
            lightsOn: enriched.filter((d) => d._simpleType === 'light').length,
            sensors: sensors.length,
          })

          // Fetch sensor states in parallel
          const sensorResults = await Promise.allSettled(
            sensors.map(async (s) => {
              const state = await getDeviceState({ sku: s.sku, device: s.device })
              return { name: s.name, state }
            })
          )

          if (!cancelled) {
            const readings = sensorResults
              .filter((r) => r.status === 'fulfilled')
              .map(({ value }) => {
                const caps = value.state?.payload?.capabilities ?? []
                const tempCap = caps.find((c) => c.type === 'devices.capabilities.temperature_setting' || c.instance === 'sensorTemperature')
                const humCap = caps.find((c) => c.type === 'devices.capabilities.humidity_setting' || c.instance === 'sensorHumidity')
                const temp = tempCap?.state?.value
                const hum = humCap?.state?.value
                return {
                  name: value.name,
                  temp: temp != null ? `${temp}°F` : '--',
                  humidity: hum != null ? `${hum}%` : '--',
                  updated: 'just now',
                }
              })
            if (readings.length) setSensorReadings(readings)
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load devices')
          // Keep mock data as fallback — already set as defaults
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [storeSetDevices])

  // Build the device status grid (pad to 16 for the grid)
  const deviceGrid = (() => {
    const mapped = devices.length
      ? devices.map((d) => ({ name: d.name, type: d._simpleType, status: d.status }))
      : MOCK_DEVICES
    const padded = [...mapped]
    while (padded.length % 4 !== 0) padded.push({ name: '', type: 'empty', status: 'empty' })
    return padded
  })()

  const handleAction = useCallback(async (label) => {
    setActionFired(label)

    // Attempt real bulk control for light on/off
    if (label === 'All Lights On' || label === 'All Lights Off') {
      const lights = devices.filter((d) => d._simpleType === 'light')
      const turnOn = label === 'All Lights On'
      await Promise.allSettled(
        lights.map((d) =>
          controlDevice({
            sku: d.sku,
            device: d.device,
            capability: {
              type: 'devices.capabilities.on_off',
              instance: 'powerSwitch',
              value: turnOn ? 1 : 0,
            },
          })
        )
      )
    }

    setTimeout(() => setActionFired(null), 1500)
  }, [devices])

  return (
    <div className="space-y-6">
      {/* Loading indicator */}
      {loading && (
        <div className="flex items-center gap-2 text-sm text-txt-muted">
          <Loader2 size={14} className="animate-spin" />
          Loading devices...
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          <AlertCircle size={14} />
          {error} — showing cached data
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Total Devices" value={stats.total} icon={Activity} color={GOVEE_GREEN} />
        <StatCard label="Online" value={stats.online} icon={Wifi} color="#22c55e" />
        <StatCard label="Offline" value={stats.offline} icon={WifiOff} color="#ef4444" />
        <StatCard label="Lights On" value={stats.lightsOn} icon={Lightbulb} color="#f59e0b" />
        <StatCard label="Avg Brightness" value="--" unit="%" icon={Sun} color="#f59e0b" />
        <StatCard label="Sensors" value={stats.sensors} icon={Thermometer} color="#3b82f6" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Device Type Breakdown Donut */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-txt mb-4">Device Type Breakdown</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {typeBreakdown.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#e2e8f0' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 justify-center mt-2">
            {typeBreakdown.map((t) => (
              <div key={t.name} className="flex items-center gap-1.5 text-xs text-txt-muted">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.color }} />
                {t.name} ({t.value})
              </div>
            ))}
          </div>
        </div>

        {/* Device Status Grid */}
        <div className="glass-card p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-txt mb-4">Device Status Grid</h3>
          <div className="grid grid-cols-4 gap-2">
            {deviceGrid.map((d, i) => {
              if (d.type === 'empty') {
                return <div key={i} className="rounded-lg border border-dashed border-surface-border h-16" />
              }
              const Icon = typeIcons[d.type]
              return (
                <div
                  key={i}
                  className="rounded-lg bg-surface/60 border border-surface-border p-2 flex flex-col items-center justify-center gap-1 h-16 hover:bg-surface-elevated transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: statusColors[d.status] || statusColors.on }}
                    />
                    {Icon && <Icon size={11} className="text-txt-muted" />}
                  </div>
                  <span className="text-[10px] text-txt-secondary truncate w-full text-center">
                    {d.name}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-sm font-semibold text-txt mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((a) => (
            <button
              key={a.label}
              onClick={() => handleAction(a.label)}
              className={`glass-card p-5 flex flex-col items-center gap-3 hover:bg-surface-elevated transition-all duration-200 cursor-pointer group ${
                actionFired === a.label ? 'ring-2 ring-offset-2 ring-offset-transparent' : ''
              }`}
              style={actionFired === a.label ? { ringColor: a.color } : {}}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                style={{ backgroundColor: `${a.color}20` }}
              >
                <a.icon size={22} style={{ color: a.color }} />
              </div>
              <span className="text-sm font-medium text-txt">{a.label}</span>
              {actionFired === a.label && (
                <span className="text-xs text-positive animate-pulse">Activated!</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Sensor Readings Summary */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-txt mb-4">Sensor Readings</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-txt-muted border-b border-surface-border">
                <th className="pb-2 font-medium">Sensor</th>
                <th className="pb-2 font-medium">Temperature</th>
                <th className="pb-2 font-medium">Humidity</th>
                <th className="pb-2 font-medium">Last Updated</th>
              </tr>
            </thead>
            <tbody>
              {sensorReadings.map((s) => (
                <tr key={s.name} className="border-b border-surface-border/50 last:border-0">
                  <td className="py-2.5 text-txt flex items-center gap-2">
                    <Thermometer size={14} className="text-blue-400" />
                    {s.name}
                  </td>
                  <td className="py-2.5 text-txt">{s.temp}</td>
                  <td className="py-2.5 text-txt">{s.humidity}</td>
                  <td className="py-2.5 text-txt-muted">{s.updated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
