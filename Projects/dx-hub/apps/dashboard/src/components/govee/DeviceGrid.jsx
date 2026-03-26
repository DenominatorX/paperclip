import { useState, useEffect, useMemo, useCallback } from 'react'
import {
  Search, Lamp, Thermometer, Plug, Wind, Droplets, Wifi, WifiOff,
  Loader2, AlertCircle,
} from 'lucide-react'
import { getDevices, getDeviceState, controlDevice } from '@/api/govee'
import useGoveeStore from '@/stores/useGoveeStore'

// ── Fallback mock data ───────────────────────────────────────────────
const MOCK_DEVICES = [
  { id: 1, device: '1', sku: '', name: 'Living Room LED Strip', model: 'H6167', type: 'light', online: true, on: true, color: '#ff6b35', brightness: 85 },
  { id: 2, device: '2', sku: '', name: 'Bedroom LED Strip', model: 'H6159', type: 'light', online: true, on: true, color: '#7c3aed', brightness: 45 },
  { id: 3, device: '3', sku: '', name: 'Office LED Strip', model: 'H6167', type: 'light', online: true, on: false, color: '#22c55e', brightness: 0 },
  { id: 4, device: '4', sku: '', name: 'Bedroom Nightlight', model: 'H6008', type: 'light', online: true, on: true, color: '#fbbf24', brightness: 30 },
  { id: 5, device: '5', sku: '', name: 'Kitchen Smart Bulb', model: 'H6003', type: 'light', online: true, on: true, color: '#f9fafb', brightness: 100 },
  { id: 6, device: '6', sku: '', name: 'Hallway Smart Bulb', model: 'H6003', type: 'light', online: true, on: false, color: '#f9fafb', brightness: 0 },
  { id: 7, device: '7', sku: '', name: 'TV Light Bar', model: 'H6054', type: 'light', online: true, on: true, color: '#06b6d4', brightness: 70 },
  { id: 8, device: '8', sku: '', name: 'Patio Outdoor Light', model: 'H7012', type: 'light', online: false, on: false, color: '#f9fafb', brightness: 0 },
  { id: 9, device: '9', sku: '', name: 'Office Thermometer', model: 'H5075', type: 'sensor', online: true, on: true, temp: 72.4, humidity: 45 },
  { id: 10, device: '10', sku: '', name: 'Bedroom Sensor', model: 'H5074', type: 'sensor', online: true, on: true, temp: 68.1, humidity: 52 },
  { id: 11, device: '11', sku: '', name: 'Garage Hygrometer', model: 'H5072', type: 'sensor', online: true, on: true, temp: 58.7, humidity: 61 },
  { id: 12, device: '12', sku: '', name: 'Desk Smart Plug', model: 'H5080', type: 'plug', online: true, on: true },
  { id: 13, device: '13', sku: '', name: 'Fan Smart Plug', model: 'H5080', type: 'plug', online: false, on: false },
  { id: 14, device: '14', sku: '', name: 'Living Room Purifier', model: 'H7122', type: 'other', online: true, on: true },
]

const TYPE_FILTERS = ['All', 'Lights', 'Sensors', 'Plugs']
const STATUS_FILTERS = ['All', 'On', 'Off', 'Offline']

const typeIcons = {
  light: Lamp,
  sensor: Thermometer,
  plug: Plug,
  other: Wind,
}

const typeFilterMap = {
  Lights: 'light',
  Sensors: 'sensor',
  Plugs: 'plug',
}

/** Classify a Govee device type string */
function classifyType(type = '') {
  const t = type.toLowerCase()
  if (t.includes('light') || t.includes('led') || t.includes('bulb') || t.includes('lamp') || t.includes('strip')) return 'light'
  if (t.includes('thermo') || t.includes('sensor') || t.includes('hygro')) return 'sensor'
  if (t.includes('plug') || t.includes('socket') || t.includes('outlet')) return 'plug'
  return 'other'
}

/** Extract a presentable value from a capability state */
function extractCapValue(caps, instance) {
  const cap = caps.find((c) => c.instance === instance)
  return cap?.state?.value
}

function DeviceCard({ device, onToggle, toggling }) {
  const Icon = typeIcons[device.type] || Wind

  return (
    <div className="glass-card p-4 hover:bg-surface-elevated transition-all duration-200 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 shrink-0">
            <Icon size={16} className="text-txt-muted" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-txt truncate">{device.name}</p>
            <p className="text-[10px] text-txt-muted">{device.model || device.sku}</p>
          </div>
        </div>
        {/* Online badge */}
        <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
          device.online
            ? 'bg-green-500/10 text-green-400'
            : 'bg-red-500/10 text-red-400'
        }`}>
          {device.online ? <Wifi size={9} /> : <WifiOff size={9} />}
          {device.online ? 'Online' : 'Offline'}
        </div>
      </div>

      {/* Toggle */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-txt-muted">
          {toggling ? 'Sending...' : device.on ? 'On' : 'Off'}
        </span>
        <button
          onClick={() => onToggle(device)}
          disabled={!device.online || toggling}
          className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${
            device.on ? 'bg-green-500' : 'bg-white/10'
          } ${!device.online || toggling ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${
              device.on ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Light-specific info */}
      {device.type === 'light' && (
        <div className="flex items-center gap-3">
          <div
            className="w-6 h-6 rounded-full border-2 border-white/20 shrink-0"
            style={{ backgroundColor: device.on ? (device.color || '#22c55e') : '#374151' }}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-[10px] text-txt-muted">Brightness</span>
              <span className="text-[10px] text-txt-secondary">{device.brightness ?? '--'}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${device.brightness ?? 0}%`,
                  backgroundColor: device.on ? '#22c55e' : '#4b5563',
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Sensor-specific info */}
      {device.type === 'sensor' && (
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5">
            <Thermometer size={12} className="text-orange-400" />
            <span className="text-sm text-txt font-medium">{device.temp != null ? `${device.temp}°F` : '--'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Droplets size={12} className="text-blue-400" />
            <span className="text-sm text-txt font-medium">{device.humidity != null ? `${device.humidity}%` : '--'}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default function DeviceGrid() {
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [devices, setDevices] = useState(MOCK_DEVICES)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [togglingIds, setTogglingIds] = useState(new Set())
  const storeSetDevices = useGoveeStore((s) => s.setDevices)

  // Fetch real devices on mount
  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const res = await getDevices()
        const raw = res?.data ?? []
        if (!raw.length) throw new Error('No devices returned')

        // Map API devices to our card format
        const mapped = raw.map((d, i) => ({
          id: d.device || i,
          device: d.device,
          sku: d.sku,
          name: d.deviceName || d.device,
          model: d.sku,
          type: classifyType(d.type),
          online: true,
          on: true,
          color: '#22c55e',
          brightness: null,
          temp: null,
          humidity: null,
        }))

        if (!cancelled) {
          storeSetDevices(raw)
          setDevices(mapped)
        }

        // Fetch states in parallel (best-effort)
        const stateResults = await Promise.allSettled(
          raw.map((d) => getDeviceState({ sku: d.sku, device: d.device }))
        )

        if (!cancelled) {
          setDevices((prev) =>
            prev.map((device, idx) => {
              const result = stateResults[idx]
              if (result.status !== 'fulfilled') return device
              const caps = result.value?.payload?.capabilities ?? []

              const powerVal = extractCapValue(caps, 'powerSwitch')
              const brightnessVal = extractCapValue(caps, 'brightness')
              const colorVal = caps.find((c) => c.instance === 'colorRgb')?.state?.value
              const tempVal = extractCapValue(caps, 'sensorTemperature')
              const humVal = extractCapValue(caps, 'sensorHumidity')

              let color = device.color
              if (colorVal != null) {
                const r = (colorVal >> 16) & 0xff
                const g = (colorVal >> 8) & 0xff
                const b = colorVal & 0xff
                color = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
              }

              return {
                ...device,
                on: powerVal != null ? powerVal === 1 : device.on,
                brightness: brightnessVal ?? device.brightness,
                color,
                temp: tempVal ?? device.temp,
                humidity: humVal ?? device.humidity,
              }
            })
          )
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load devices')
          // MOCK_DEVICES remain as fallback
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [storeSetDevices])

  const handleToggle = useCallback(async (device) => {
    const newOn = !device.on

    // Optimistic update
    setDevices((prev) => prev.map((d) => (d.id === device.id ? { ...d, on: newOn } : d)))
    setTogglingIds((prev) => new Set(prev).add(device.id))

    try {
      await controlDevice({
        sku: device.sku,
        device: device.device,
        capability: {
          type: 'devices.capabilities.on_off',
          instance: 'powerSwitch',
          value: newOn ? 1 : 0,
        },
      })
    } catch {
      // Revert on failure
      setDevices((prev) => prev.map((d) => (d.id === device.id ? { ...d, on: !newOn } : d)))
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev)
        next.delete(device.id)
        return next
      })
    }
  }, [])

  const filtered = useMemo(() => {
    return devices.filter((d) => {
      if (typeFilter !== 'All' && d.type !== typeFilterMap[typeFilter]) return false
      if (statusFilter === 'On' && !d.on) return false
      if (statusFilter === 'Off' && (d.on || !d.online)) return false
      if (statusFilter === 'Offline' && d.online) return false
      if (search && !d.name.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
  }, [devices, typeFilter, statusFilter, search])

  return (
    <div className="space-y-5">
      {/* Loading */}
      {loading && (
        <div className="flex items-center gap-2 text-sm text-txt-muted">
          <Loader2 size={14} className="animate-spin" />
          Loading devices...
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          <AlertCircle size={14} />
          {error} — showing cached data
        </div>
      )}

      {/* Filter Bar */}
      <div className="glass-card p-4 flex flex-wrap items-center gap-4">
        {/* Type filters */}
        <div className="flex bg-surface rounded-lg p-0.5 border border-surface-border">
          {TYPE_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setTypeFilter(f)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                typeFilter === f
                  ? 'bg-white/10 text-txt'
                  : 'text-txt-muted hover:text-txt-secondary'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Status filters */}
        <div className="flex bg-surface rounded-lg p-0.5 border border-surface-border">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                statusFilter === f
                  ? 'bg-white/10 text-txt'
                  : 'text-txt-muted hover:text-txt-secondary'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-txt-muted" />
          <input
            type="text"
            placeholder="Search devices..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-surface border border-surface-border rounded-lg pl-9 pr-3 py-2 text-sm text-txt placeholder-txt-muted focus:outline-none focus:border-green-500/50"
          />
        </div>
      </div>

      {/* Results count */}
      <p className="text-xs text-txt-muted">
        Showing {filtered.length} of {devices.length} devices
      </p>

      {/* Device Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((d) => (
          <DeviceCard
            key={d.id}
            device={d}
            onToggle={handleToggle}
            toggling={togglingIds.has(d.id)}
          />
        ))}
      </div>
    </div>
  )
}
