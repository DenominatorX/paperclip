import { useState, useCallback } from 'react'
import {
  Eye, EyeOff, CheckCircle, XCircle, RefreshCw, Download,
  Plus, Trash2, Wifi, Key, Settings, Home, Loader2,
} from 'lucide-react'
import { getDevices } from '@/api/govee'
import useGoveeStore from '@/stores/useGoveeStore'

const INITIAL_ROOMS = [
  { name: 'Living Room', devices: 4 },
  { name: 'Bedroom', devices: 3 },
  { name: 'Office', devices: 3 },
  { name: 'Kitchen', devices: 2 },
  { name: 'Garage', devices: 2 },
]

export default function GoveeSettings() {
  const [apiKey, setApiKey] = useState('a1b2c3d4-e5f6-7890-abcd-ef1234567890')
  const [showKey, setShowKey] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState('idle') // idle | testing | connected | failed
  const [connectionMessage, setConnectionMessage] = useState('')
  const [testLoading, setTestLoading] = useState(false)
  const [unitF, setUnitF] = useState(true)
  const [rooms, setRooms] = useState(INITIAL_ROOMS)
  const [newRoom, setNewRoom] = useState('')
  const [showAddRoom, setShowAddRoom] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [deviceCount, setDeviceCount] = useState(null)

  const storeSetDevices = useGoveeStore((s) => s.setDevices)

  // ── Test Connection: real API call ────────────────────────────────
  const handleTestConnection = useCallback(async () => {
    setTestLoading(true)
    setConnectionStatus('testing')
    setConnectionMessage('')
    try {
      const res = await getDevices()
      const devices = res?.data ?? []
      setDeviceCount(devices.length)
      setConnectionStatus('connected')
      setConnectionMessage(`Connected — ${devices.length} device${devices.length !== 1 ? 's' : ''} found`)
      storeSetDevices(devices)
    } catch (err) {
      setConnectionStatus('failed')
      setConnectionMessage(err.message || 'Connection failed')
    } finally {
      setTestLoading(false)
    }
  }, [storeSetDevices])

  // ── Refresh Devices: real API call ────────────────────────────────
  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    try {
      const res = await getDevices()
      const devices = res?.data ?? []
      storeSetDevices(devices)
      setDeviceCount(devices.length)
      setConnectionStatus('connected')
      setConnectionMessage(`Refreshed — ${devices.length} device${devices.length !== 1 ? 's' : ''} found`)
    } catch (err) {
      setConnectionMessage(`Refresh failed: ${err.message}`)
    } finally {
      setRefreshing(false)
    }
  }, [storeSetDevices])

  const handleExport = () => {
    setExporting(true)
    // Export device data from store
    const storeData = useGoveeStore.getState()
    const blob = new Blob([JSON.stringify(storeData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `govee-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setTimeout(() => setExporting(false), 500)
  }

  const handleAddRoom = () => {
    if (newRoom.trim()) {
      setRooms((prev) => [...prev, { name: newRoom.trim(), devices: 0 }])
      setNewRoom('')
      setShowAddRoom(false)
    }
  }

  const handleRemoveRoom = (name) => {
    setRooms((prev) => prev.filter((r) => r.name !== name))
  }

  const rateUsed = 847
  const rateLimit = 10000
  const ratePct = (rateUsed / rateLimit) * 100

  return (
    <div className="space-y-6 max-w-3xl">
      {/* API Configuration */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Key size={16} className="text-green-400" />
          <h3 className="text-sm font-semibold text-txt">API Configuration</h3>
        </div>

        {/* API Key Input */}
        <div>
          <label className="text-xs text-txt-muted block mb-1.5">Govee API Key</label>
          <p className="text-[10px] text-txt-muted mb-2">
            The API key is injected server-side by the Worker proxy. No key needed from the frontend.
          </p>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2 pr-10 text-sm text-txt font-mono focus:outline-none focus:border-green-500/50"
            />
            <button
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-txt-muted hover:text-txt transition-colors"
            >
              {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {/* Test Connection */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleTestConnection}
            disabled={testLoading}
            className="px-4 py-2 rounded-lg bg-green-500/10 text-green-400 text-xs font-medium hover:bg-green-500/20 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {testLoading ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Wifi size={13} />
            )}
            Test Connection
          </button>

          {/* Connection Status */}
          {connectionStatus === 'connected' && (
            <div className="flex items-center gap-1.5 text-xs text-green-400">
              <CheckCircle size={13} />
              {connectionMessage}
            </div>
          )}
          {connectionStatus === 'testing' && (
            <div className="flex items-center gap-1.5 text-xs text-txt-muted">
              Testing connection...
            </div>
          )}
          {connectionStatus === 'failed' && (
            <div className="flex items-center gap-1.5 text-xs text-red-400">
              <XCircle size={13} />
              {connectionMessage}
            </div>
          )}
        </div>
      </div>

      {/* Rate Limit Display */}
      <div className="glass-card p-5 space-y-3">
        <h3 className="text-sm font-semibold text-txt">API Rate Limit</h3>
        <div className="flex items-center justify-between text-sm">
          <span className="text-txt-muted">Daily Requests</span>
          <span className="text-txt font-medium">
            {rateUsed.toLocaleString()} / {rateLimit.toLocaleString()}
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-white/5 overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${ratePct}%`,
              backgroundColor: ratePct > 80 ? '#ef4444' : ratePct > 50 ? '#f59e0b' : '#22c55e',
            }}
          />
        </div>
        <p className="text-[10px] text-txt-muted">
          {(rateLimit - rateUsed).toLocaleString()} requests remaining -- Resets daily at midnight UTC
        </p>
      </div>

      {/* Room Configuration */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Home size={16} className="text-txt-muted" />
            <h3 className="text-sm font-semibold text-txt">Room Configuration</h3>
          </div>
          <button
            onClick={() => setShowAddRoom(!showAddRoom)}
            className="flex items-center gap-1 text-xs text-green-400 hover:text-green-300 transition-colors"
          >
            <Plus size={13} /> Add Room
          </button>
        </div>

        {showAddRoom && (
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Room name..."
              value={newRoom}
              onChange={(e) => setNewRoom(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddRoom()}
              className="flex-1 bg-surface border border-surface-border rounded-lg px-3 py-2 text-sm text-txt placeholder-txt-muted focus:outline-none focus:border-green-500/50"
              autoFocus
            />
            <button
              onClick={handleAddRoom}
              className="px-3 py-2 rounded-lg bg-green-500/10 text-green-400 text-xs font-medium hover:bg-green-500/20 transition-colors"
            >
              Add
            </button>
            <button
              onClick={() => { setShowAddRoom(false); setNewRoom('') }}
              className="px-3 py-2 rounded-lg bg-white/5 text-txt-muted text-xs hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
          </div>
        )}

        <div className="space-y-1">
          {rooms.map((room) => (
            <div
              key={room.name}
              className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-white/[0.02] transition-colors group"
            >
              <div className="flex items-center gap-3">
                <Home size={14} className="text-txt-muted" />
                <span className="text-sm text-txt">{room.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-txt-muted">
                  {room.devices} {room.devices === 1 ? 'device' : 'devices'}
                </span>
                <button
                  onClick={() => handleRemoveRoom(room.name)}
                  className="opacity-0 group-hover:opacity-100 text-red-400/60 hover:text-red-400 transition-all"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Preferences */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Settings size={16} className="text-txt-muted" />
          <h3 className="text-sm font-semibold text-txt">Preferences</h3>
        </div>

        {/* Unit Toggle */}
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm text-txt">Temperature Unit</p>
            <p className="text-[10px] text-txt-muted mt-0.5">Choose between Fahrenheit and Celsius</p>
          </div>
          <div className="flex bg-surface rounded-lg p-0.5 border border-surface-border">
            <button
              onClick={() => setUnitF(true)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                unitF ? 'bg-white/10 text-txt' : 'text-txt-muted hover:text-txt-secondary'
              }`}
            >
              °F
            </button>
            <button
              onClick={() => setUnitF(false)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                !unitF ? 'bg-white/10 text-txt' : 'text-txt-muted hover:text-txt-secondary'
              }`}
            >
              °C
            </button>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/5 border border-surface-border text-sm text-txt hover:bg-white/10 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh Devices'}
        </button>
        <button
          onClick={handleExport}
          disabled={exporting}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/5 border border-surface-border text-sm text-txt hover:bg-white/10 transition-colors disabled:opacity-50"
        >
          <Download size={14} />
          {exporting ? 'Exporting...' : 'Export Data'}
        </button>
      </div>
    </div>
  )
}
