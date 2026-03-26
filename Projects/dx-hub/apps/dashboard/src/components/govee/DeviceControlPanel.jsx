import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import {
  Power, Sunrise, Sunset, CloudRain, Rainbow, TreePine, Waves,
  Film, Sofa, PartyPopper, Moon, BookOpen, Zap, Info,
  Snowflake, Flame, Wind, Star, Sparkles, CloudSun,
  Loader2, AlertCircle,
} from 'lucide-react'
import { getDevices, getDeviceState, controlDevice, getDeviceScenes } from '@/api/govee'

const PRESET_COLORS = [
  { name: 'Warm White', hex: '#fdf4e3' },
  { name: 'Cool White', hex: '#e8f0fe' },
  { name: 'Red', hex: '#ef4444' },
  { name: 'Green', hex: '#22c55e' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Purple', hex: '#8b5cf6' },
  { name: 'Orange', hex: '#f97316' },
  { name: 'Pink', hex: '#ec4899' },
  { name: 'Yellow', hex: '#eab308' },
  { name: 'Teal', hex: '#14b8a6' },
  { name: 'Lavender', hex: '#c4b5fd' },
  { name: 'Coral', hex: '#fb7185' },
]

const SCENE_ICONS = {
  Sunrise, Sunset, Aurora: Sparkles, Rainbow, Forest: TreePine, Ocean: Waves,
  Movie: Film, Relax: Sofa, Party: PartyPopper, Night: Moon,
  Reading: BookOpen, Energize: Zap,
}

const FALLBACK_SCENES = [
  { name: 'Sunrise', icon: Sunrise },
  { name: 'Sunset', icon: Sunset },
  { name: 'Aurora', icon: Sparkles },
  { name: 'Rainbow', icon: Rainbow },
  { name: 'Forest', icon: TreePine },
  { name: 'Ocean', icon: Waves },
  { name: 'Movie', icon: Film },
  { name: 'Relax', icon: Sofa },
  { name: 'Party', icon: PartyPopper },
  { name: 'Night', icon: Moon },
  { name: 'Reading', icon: BookOpen },
  { name: 'Energize', icon: Zap },
]

const MOCK_SEGMENTS = [
  '#ff6b35', '#ff8c42', '#ffad60', '#ff6b35', '#e85d26',
  '#ff6b35', '#ff8c42', '#22c55e', '#14b8a6', '#06b6d4',
  '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#c084fc',
]

/** Helper: extract a numeric value for a capability instance */
function capValue(caps, instance) {
  return caps.find((c) => c.instance === instance)?.state?.value
}

export default function DeviceControlPanel() {
  const { id: deviceId } = useParams()

  // UI state
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sending, setSending] = useState(false)

  // Device metadata
  const [deviceInfo, setDeviceInfo] = useState(null)

  // Control state
  const [powerOn, setPowerOn] = useState(true)
  const [currentColor, setCurrentColor] = useState('#ff6b35')
  const [brightness, setBrightness] = useState(85)
  const [colorTemp, setColorTemp] = useState(4500)
  const [segments, setSegments] = useState(MOCK_SEGMENTS)
  const [activeScene, setActiveScene] = useState(null)
  const [selectedSegment, setSelectedSegment] = useState(null)
  const [scenes, setScenes] = useState(FALLBACK_SCENES)
  const [capabilities, setCapabilities] = useState([])

  // ── Load device data ────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        // First, find the device in the devices list
        const devicesRes = await getDevices()
        const all = devicesRes?.data ?? []
        const device = all.find((d) => d.device === deviceId)

        if (!device) throw new Error(`Device ${deviceId} not found`)

        if (!cancelled) {
          setDeviceInfo(device)
          setCapabilities(device.capabilities || [])
        }

        // Fetch current state
        const stateRes = await getDeviceState({ sku: device.sku, device: device.device })
        const caps = stateRes?.payload?.capabilities ?? []

        if (!cancelled) {
          const power = capValue(caps, 'powerSwitch')
          if (power != null) setPowerOn(power === 1)

          const br = capValue(caps, 'brightness')
          if (br != null) setBrightness(br)

          const ct = capValue(caps, 'colorTem')
          if (ct != null) setColorTemp(ct)

          const colorRgb = capValue(caps, 'colorRgb')
          if (colorRgb != null) {
            const r = (colorRgb >> 16) & 0xff
            const g = (colorRgb >> 8) & 0xff
            const b = colorRgb & 0xff
            setCurrentColor(`#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`)
          }

          // Fetch scenes for this device
          try {
            const scenesRes = await getDeviceScenes({ sku: device.sku, device: device.device })
            const sceneList = scenesRes?.payload?.capabilities?.find((c) => c.instance === 'lightScene')?.parameters?.options ?? []
            if (sceneList.length) {
              setScenes(sceneList.map((s) => ({
                name: s.name,
                icon: SCENE_ICONS[s.name] || Sparkles,
                value: s.value,
              })))
            }
          } catch {
            // Scenes endpoint may not be supported — keep fallback
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load device')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [deviceId])

  // ── Control helpers ─────────────────────────────────────────────

  const sendCommand = useCallback(async (capability) => {
    if (!deviceInfo) return
    setSending(true)
    try {
      await controlDevice({
        sku: deviceInfo.sku,
        device: deviceInfo.device,
        capability,
      })
    } catch (err) {
      setError(`Command failed: ${err.message}`)
      setTimeout(() => setError(null), 3000)
    } finally {
      setSending(false)
    }
  }, [deviceInfo])

  const handlePowerToggle = useCallback(async () => {
    const newPower = !powerOn
    setPowerOn(newPower)
    await sendCommand({
      type: 'devices.capabilities.on_off',
      instance: 'powerSwitch',
      value: newPower ? 1 : 0,
    })
  }, [powerOn, sendCommand])

  const handleBrightnessChange = useCallback((val) => {
    setBrightness(val)
  }, [])

  const handleBrightnessCommit = useCallback(async () => {
    await sendCommand({
      type: 'devices.capabilities.range',
      instance: 'brightness',
      value: brightness,
    })
  }, [brightness, sendCommand])

  const handleColorTempChange = useCallback((val) => {
    setColorTemp(val)
  }, [])

  const handleColorTempCommit = useCallback(async () => {
    await sendCommand({
      type: 'devices.capabilities.color_setting',
      instance: 'colorTem',
      value: colorTemp,
    })
  }, [colorTemp, sendCommand])

  const handleColorPreset = useCallback(async (hex) => {
    setCurrentColor(hex)
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    const rgbInt = (r << 16) | (g << 8) | b
    await sendCommand({
      type: 'devices.capabilities.color_setting',
      instance: 'colorRgb',
      value: rgbInt,
    })
  }, [sendCommand])

  const handleSceneApply = useCallback(async (scene) => {
    setActiveScene(activeScene === scene.name ? null : scene.name)
    if (scene.value != null) {
      await sendCommand({
        type: 'devices.capabilities.dynamic_scene',
        instance: 'lightScene',
        value: scene.value,
      })
    }
  }, [activeScene, sendCommand])

  // ── Derived values ──────────────────────────────────────────────
  const deviceName = deviceInfo?.deviceName || 'Device'
  const deviceModel = deviceInfo?.sku || 'Unknown'
  const capabilityNames = (deviceInfo?.capabilities || []).map((c) => {
    const parts = (c.instance || c.type || '').split('.')
    return parts[parts.length - 1]
  }).filter(Boolean)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 gap-3 text-txt-muted">
        <Loader2 size={20} className="animate-spin" />
        Loading device...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          <AlertCircle size={14} />
          {error}
        </div>
      )}

      {/* Device Header */}
      <div className="glass-card p-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-txt">{deviceName}</h2>
          <p className="text-xs text-txt-muted mt-0.5">Model {deviceModel}</p>
          {sending && <span className="text-[10px] text-green-400 animate-pulse">Sending command...</span>}
        </div>
        {/* Power Toggle */}
        <button
          onClick={handlePowerToggle}
          className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 ${
            powerOn
              ? 'bg-green-500 shadow-lg shadow-green-500/30'
              : 'bg-white/5 hover:bg-white/10'
          }`}
        >
          <Power size={24} className={powerOn ? 'text-white' : 'text-txt-muted'} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Color Display & Presets */}
        <div className="glass-card p-5 space-y-5">
          <h3 className="text-sm font-semibold text-txt">Color</h3>
          <div className="flex items-center gap-5">
            <div
              className="w-20 h-20 rounded-2xl border-2 border-white/10 shadow-lg transition-colors duration-300"
              style={{
                backgroundColor: powerOn ? currentColor : '#374151',
                boxShadow: powerOn ? `0 0 30px ${currentColor}40` : 'none',
              }}
            />
            <div>
              <p className="text-sm text-txt font-medium">{currentColor.toUpperCase()}</p>
              <p className="text-xs text-txt-muted mt-0.5">
                {PRESET_COLORS.find((c) => c.hex === currentColor)?.name || 'Custom Color'}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-6 gap-2">
            {PRESET_COLORS.map((c) => (
              <button
                key={c.hex}
                onClick={() => handleColorPreset(c.hex)}
                className={`w-full aspect-square rounded-lg border-2 transition-all hover:scale-110 ${
                  currentColor === c.hex ? 'border-white scale-105' : 'border-transparent'
                }`}
                style={{ backgroundColor: c.hex }}
                title={c.name}
              />
            ))}
          </div>
        </div>

        {/* Brightness & Color Temperature */}
        <div className="glass-card p-5 space-y-6">
          {/* Brightness */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-txt">Brightness</h3>
              <span className="text-sm font-medium text-txt" style={{ color: '#22c55e' }}>
                {brightness}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={brightness}
              onChange={(e) => handleBrightnessChange(Number(e.target.value))}
              onMouseUp={handleBrightnessCommit}
              onTouchEnd={handleBrightnessCommit}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #22c55e ${brightness}%, rgba(255,255,255,0.1) ${brightness}%)`,
              }}
            />
            <div className="flex justify-between text-[10px] text-txt-muted mt-1">
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Color Temperature */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-txt">Color Temperature</h3>
              <span className="text-sm font-medium text-txt">{colorTemp}K</span>
            </div>
            <div className="relative">
              <div className="h-3 rounded-full mb-1" style={{
                background: 'linear-gradient(to right, #ff8c00, #ffcc66, #fffbe6, #e8f0fe, #a5c4f7)',
              }} />
              <input
                type="range"
                min={2000}
                max={9000}
                value={colorTemp}
                onChange={(e) => handleColorTempChange(Number(e.target.value))}
                onMouseUp={handleColorTempCommit}
                onTouchEnd={handleColorTempCommit}
                className="w-full h-2 rounded-full appearance-none cursor-pointer absolute top-0 opacity-0"
                style={{ height: '12px' }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-txt-muted mt-1">
              <span>2000K Warm</span>
              <span>9000K Cool</span>
            </div>
          </div>
        </div>
      </div>

      {/* Segment Controller */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-txt mb-4">Segment Controller (RGBIC)</h3>
        <div className="flex gap-1.5">
          {segments.map((color, i) => (
            <button
              key={i}
              onClick={() => setSelectedSegment(selectedSegment === i ? null : i)}
              className={`flex-1 h-10 rounded-md transition-all duration-200 ${
                selectedSegment === i ? 'ring-2 ring-white ring-offset-2 ring-offset-transparent scale-y-125' : 'hover:scale-y-110'
              }`}
              style={{
                backgroundColor: powerOn ? color : '#374151',
                boxShadow: powerOn ? `0 2px 8px ${color}40` : 'none',
              }}
            />
          ))}
        </div>
        {selectedSegment !== null && (
          <div className="mt-3 flex items-center gap-2 text-xs text-txt-muted">
            <span>Segment {selectedSegment + 1}:</span>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: segments[selectedSegment] }} />
            <span>{segments[selectedSegment]}</span>
            <div className="flex gap-1 ml-4">
              {PRESET_COLORS.slice(0, 6).map((c) => (
                <button
                  key={c.hex}
                  onClick={() => {
                    const updated = [...segments]
                    updated[selectedSegment] = c.hex
                    setSegments(updated)
                  }}
                  className="w-4 h-4 rounded border border-white/20 hover:scale-125 transition-transform"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Scene Selector */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-txt mb-4">Scenes</h3>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {scenes.map((s) => {
            const Icon = s.icon || Sparkles
            return (
              <button
                key={s.name}
                onClick={() => handleSceneApply(s)}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-200 ${
                  activeScene === s.name
                    ? 'bg-green-500/15 border border-green-500/30'
                    : 'bg-white/5 border border-transparent hover:bg-white/10'
                }`}
              >
                <Icon
                  size={18}
                  className={activeScene === s.name ? 'text-green-400' : 'text-txt-muted'}
                />
                <span className={`text-[11px] font-medium ${
                  activeScene === s.name ? 'text-green-400' : 'text-txt-secondary'
                }`}>
                  {s.name}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Device Info */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <Info size={14} className="text-txt-muted" />
          <h3 className="text-sm font-semibold text-txt">Device Info</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <p className="text-txt-muted">Model</p>
            <p className="text-txt mt-0.5 font-medium">{deviceModel}</p>
          </div>
          <div>
            <p className="text-txt-muted">Device ID</p>
            <p className="text-txt mt-0.5 font-medium font-mono text-[10px]">{deviceId}</p>
          </div>
          <div>
            <p className="text-txt-muted">Type</p>
            <p className="text-txt mt-0.5 font-medium">{deviceInfo?.type || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-txt-muted">Capabilities</p>
            <div className="flex flex-wrap gap-1 mt-0.5">
              {capabilityNames.length > 0
                ? capabilityNames.slice(0, 5).map((c) => (
                    <span key={c} className="px-1.5 py-0.5 bg-white/5 rounded text-[10px] text-txt-secondary">
                      {c}
                    </span>
                  ))
                : ['RGB', 'Scenes', 'Timer'].map((c) => (
                    <span key={c} className="px-1.5 py-0.5 bg-white/5 rounded text-[10px] text-txt-secondary">
                      {c}
                    </span>
                  ))
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
