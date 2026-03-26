import { useState, useEffect, useMemo } from 'react'
import {
  Star, Play, Clock, Sunrise, Sunset, Sparkles, Rainbow, TreePine,
  Waves, Snowflake, Bug, Flame, CloudRain, Wind, Zap, Palette,
  PartyPopper, Moon, BookOpen, Sofa, Heart, Film, Droplets,
  Loader2, AlertCircle,
} from 'lucide-react'
import { getDevices, getDeviceScenes, controlDevice } from '@/api/govee'

const SCENE_ICONS = {
  Sunrise: Sunrise, Sunset: Sunset, Aurora: Sparkles, Rainbow: Rainbow,
  Forest: TreePine, Ocean: Waves, Snowing: Snowflake, Firefly: Bug,
  Fire: Flame, Waterfall: Droplets, Wave: Wind, Raining: CloudRain,
  Breathe: Heart, Gradient: Palette, Fireworks: Zap, Dreamland: Moon,
  'Movie Night': Film, Reading: BookOpen, Party: PartyPopper, Calm: Sofa,
}

const SCENE_GRADIENTS = {
  Sunrise: 'from-orange-500 to-yellow-300',
  Sunset: 'from-rose-500 to-orange-400',
  Aurora: 'from-green-400 to-purple-500',
  Rainbow: 'from-red-500 via-yellow-400 to-blue-500',
  Forest: 'from-green-700 to-emerald-400',
  Ocean: 'from-blue-700 to-cyan-400',
  Snowing: 'from-blue-200 to-white',
  Firefly: 'from-yellow-600 to-green-800',
  Fire: 'from-red-600 to-orange-400',
  Waterfall: 'from-blue-500 to-teal-300',
  Wave: 'from-blue-600 to-indigo-400',
  Raining: 'from-gray-600 to-blue-400',
  Breathe: 'from-teal-400 to-blue-300',
  Gradient: 'from-purple-500 to-pink-400',
  Fireworks: 'from-yellow-400 to-red-500',
  Dreamland: 'from-indigo-600 to-purple-400',
  'Movie Night': 'from-gray-800 to-indigo-600',
  Reading: 'from-amber-500 to-yellow-200',
  Party: 'from-pink-500 to-violet-500',
  Calm: 'from-blue-300 to-green-200',
}

const DEFAULT_GRADIENT = 'from-gray-600 to-gray-400'

// ── Fallback mock scenes ─────────────────────────────────────────────
const MOCK_SCENES = [
  { name: 'Sunrise', category: 'Nature', devices: 8, favorite: true },
  { name: 'Sunset', category: 'Nature', devices: 8, favorite: true },
  { name: 'Aurora', category: 'Nature', devices: 6, favorite: false },
  { name: 'Rainbow', category: 'Ambient', devices: 8, favorite: true },
  { name: 'Forest', category: 'Nature', devices: 5, favorite: false },
  { name: 'Ocean', category: 'Nature', devices: 7, favorite: false },
  { name: 'Snowing', category: 'Ambient', devices: 4, favorite: false },
  { name: 'Firefly', category: 'Nature', devices: 6, favorite: false },
  { name: 'Fire', category: 'Ambient', devices: 5, favorite: false },
  { name: 'Waterfall', category: 'Nature', devices: 4, favorite: false },
  { name: 'Wave', category: 'Ambient', devices: 7, favorite: false },
  { name: 'Raining', category: 'Ambient', devices: 3, favorite: false },
  { name: 'Breathe', category: 'Relax', devices: 8, favorite: false },
  { name: 'Gradient', category: 'Ambient', devices: 6, favorite: false },
  { name: 'Fireworks', category: 'Party', devices: 8, favorite: false },
  { name: 'Dreamland', category: 'Relax', devices: 5, favorite: false },
  { name: 'Movie Night', category: 'Relax', devices: 4, favorite: true },
  { name: 'Reading', category: 'Relax', devices: 3, favorite: false },
  { name: 'Party', category: 'Party', devices: 8, favorite: false },
  { name: 'Calm', category: 'Relax', devices: 6, favorite: false },
]

const MOCK_RECENT = [
  { name: 'Movie Night', time: '10 min ago' },
  { name: 'Sunset', time: '2 hours ago' },
  { name: 'Rainbow', time: '5 hours ago' },
  { name: 'Calm', time: 'Yesterday, 11:30 PM' },
  { name: 'Reading', time: 'Yesterday, 8:15 PM' },
]

const CATEGORIES = ['All', 'Ambient', 'Nature', 'Party', 'Relax', 'Custom']

/** Attempt to classify a scene into a category */
function guessCategory(name = '') {
  const n = name.toLowerCase()
  if (['sunrise', 'sunset', 'aurora', 'forest', 'ocean', 'firefly', 'waterfall'].some((k) => n.includes(k))) return 'Nature'
  if (['rainbow', 'snowing', 'fire', 'wave', 'raining', 'gradient'].some((k) => n.includes(k))) return 'Ambient'
  if (['party', 'fireworks'].some((k) => n.includes(k))) return 'Party'
  if (['relax', 'breathe', 'calm', 'movie', 'reading', 'dreamland'].some((k) => n.includes(k))) return 'Relax'
  return 'Ambient'
}

export default function SceneManager() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [favorites, setFavorites] = useState(
    () => new Set(MOCK_SCENES.filter((s) => s.favorite).map((s) => s.name))
  )
  const [appliedScene, setAppliedScene] = useState(null)
  const [scenes, setScenes] = useState(MOCK_SCENES)
  const [recentApplied, setRecentApplied] = useState(MOCK_RECENT)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [applying, setApplying] = useState(false)

  // Store device list for applying scenes
  const [deviceList, setDeviceList] = useState([])
  // Map scene name -> {sku, device, value} for applying
  const [sceneCommandMap, setSceneCommandMap] = useState({})

  // ── Fetch scenes from all devices ────────────────────────────────
  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const devicesRes = await getDevices()
        const all = devicesRes?.data ?? []
        if (!all.length) throw new Error('No devices returned')

        if (!cancelled) setDeviceList(all)

        // Fetch scenes from each device in parallel
        const sceneResults = await Promise.allSettled(
          all.map((d) => getDeviceScenes({ sku: d.sku, device: d.device }).then((res) => ({ device: d, res })))
        )

        if (cancelled) return

        // Aggregate scenes across devices
        const sceneMap = {} // sceneName -> { count, category, devices: [{sku, device, value}] }
        const cmdMap = {}

        for (const result of sceneResults) {
          if (result.status !== 'fulfilled') continue
          const { device, res } = result.value
          const sceneCap = (res?.payload?.capabilities ?? []).find((c) => c.instance === 'lightScene')
          const options = sceneCap?.parameters?.options ?? []
          for (const opt of options) {
            const name = opt.name || `Scene ${opt.value}`
            if (!sceneMap[name]) {
              sceneMap[name] = { name, category: guessCategory(name), devices: 0, favorite: false }
              cmdMap[name] = []
            }
            sceneMap[name].devices += 1
            cmdMap[name].push({ sku: device.sku, device: device.device, value: opt.value })
          }
        }

        const sceneList = Object.values(sceneMap)

        if (!cancelled) {
          if (sceneList.length) {
            // Preserve existing favorites
            sceneList.forEach((s) => { s.favorite = favorites.has(s.name) })
            setScenes(sceneList)
            setSceneCommandMap(cmdMap)
          }
          // If no scenes returned from API, keep mock data as fallback
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load scenes')
          // Mock data remains as fallback
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [])

  const toggleFavorite = (name) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  const handleApply = async (name) => {
    setAppliedScene(name)
    setApplying(true)

    // Send real commands to all devices that support this scene
    const commands = sceneCommandMap[name]
    if (commands && commands.length) {
      await Promise.allSettled(
        commands.map((cmd) =>
          controlDevice({
            sku: cmd.sku,
            device: cmd.device,
            capability: {
              type: 'devices.capabilities.dynamic_scene',
              instance: 'lightScene',
              value: cmd.value,
            },
          })
        )
      )
    }

    // Update recently applied
    setRecentApplied((prev) => {
      const filtered = prev.filter((r) => r.name !== name)
      return [{ name, time: 'just now' }, ...filtered].slice(0, 5)
    })

    setApplying(false)
    setTimeout(() => setAppliedScene(null), 2000)
  }

  const filteredScenes = useMemo(() => {
    if (activeCategory === 'All') return scenes
    if (activeCategory === 'Custom') return []
    return scenes.filter((s) => s.category === activeCategory)
  }, [activeCategory, scenes])

  const favoriteScenes = scenes.filter((s) => favorites.has(s.name))

  return (
    <div className="space-y-6">
      {/* Loading */}
      {loading && (
        <div className="flex items-center gap-2 text-sm text-txt-muted">
          <Loader2 size={14} className="animate-spin" />
          Loading scenes...
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          <AlertCircle size={14} />
          {error} — showing cached scenes
        </div>
      )}

      {/* Favorite Scenes */}
      {favoriteScenes.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-txt mb-3 flex items-center gap-2">
            <Star size={14} className="text-yellow-400" /> Favorite Scenes
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {favoriteScenes.slice(0, 4).map((scene) => {
              const Icon = SCENE_ICONS[scene.name] || Sparkles
              return (
                <div key={scene.name} className="glass-card p-4 hover:bg-surface-elevated transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-6 rounded-md bg-gradient-to-r ${SCENE_GRADIENTS[scene.name] || DEFAULT_GRADIENT}`} />
                    <button onClick={() => toggleFavorite(scene.name)}>
                      <Star size={14} className="text-yellow-400 fill-yellow-400" />
                    </button>
                  </div>
                  <p className="text-sm font-medium text-txt">{scene.name}</p>
                  <p className="text-[10px] text-txt-muted mt-0.5">{scene.devices} devices</p>
                  <button
                    onClick={() => handleApply(scene.name)}
                    disabled={applying}
                    className={`mt-3 w-full py-1.5 rounded-lg text-xs font-medium transition-all ${
                      appliedScene === scene.name
                        ? 'bg-green-500 text-white'
                        : 'bg-white/5 text-txt-secondary hover:bg-white/10'
                    }`}
                  >
                    {appliedScene === scene.name ? 'Applied!' : 'Apply'}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Recently Applied */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-txt mb-3 flex items-center gap-2">
          <Clock size={14} className="text-txt-muted" /> Recently Applied
        </h3>
        <div className="flex flex-wrap gap-3">
          {recentApplied.map((r, i) => {
            const Icon = SCENE_ICONS[r.name] || Sparkles
            return (
              <div key={i} className="flex items-center gap-2 bg-surface/60 border border-surface-border rounded-lg px-3 py-2">
                <Icon size={13} className="text-txt-muted" />
                <span className="text-xs text-txt font-medium">{r.name}</span>
                <span className="text-[10px] text-txt-muted">{r.time}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex bg-surface rounded-lg p-0.5 border border-surface-border w-fit">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${
              activeCategory === cat
                ? 'bg-white/10 text-txt'
                : 'text-txt-muted hover:text-txt-secondary'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Scene Grid */}
      {activeCategory === 'Custom' ? (
        <div className="glass-card p-10 text-center">
          <Palette size={32} className="text-txt-muted mx-auto mb-3" />
          <p className="text-sm text-txt-muted">No custom scenes yet</p>
          <p className="text-xs text-txt-muted mt-1">Create your first custom scene in the Govee app</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredScenes.map((scene) => {
            const Icon = SCENE_ICONS[scene.name] || Sparkles
            const isFav = favorites.has(scene.name)
            return (
              <div
                key={scene.name}
                className="glass-card p-4 hover:bg-surface-elevated transition-all duration-200 group"
              >
                {/* Gradient preview */}
                <div className={`w-full h-12 rounded-lg bg-gradient-to-r ${SCENE_GRADIENTS[scene.name] || DEFAULT_GRADIENT} mb-3 opacity-80 group-hover:opacity-100 transition-opacity`} />

                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Icon size={13} className="text-txt-muted" />
                      <p className="text-sm font-medium text-txt">{scene.name}</p>
                    </div>
                    <p className="text-[10px] text-txt-muted mt-0.5">{scene.devices} compatible devices</p>
                  </div>
                  <button
                    onClick={() => toggleFavorite(scene.name)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Star
                      size={13}
                      className={isFav ? 'text-yellow-400 fill-yellow-400' : 'text-txt-muted hover:text-yellow-400'}
                    />
                  </button>
                </div>

                <button
                  onClick={() => handleApply(scene.name)}
                  disabled={applying}
                  className={`mt-3 w-full py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                    appliedScene === scene.name
                      ? 'bg-green-500 text-white'
                      : 'bg-white/5 text-txt-secondary hover:bg-white/10'
                  }`}
                >
                  {appliedScene === scene.name ? (
                    'Applied!'
                  ) : (
                    <>
                      <Play size={10} />
                      Apply
                    </>
                  )}
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
