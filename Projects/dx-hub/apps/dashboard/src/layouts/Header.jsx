import { useLocation } from 'react-router-dom'
import useSettingsStore from '@/stores/useSettingsStore'
import { RefreshCw, Bell, Settings } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const breadcrumbMap = {
  '/': 'Home',
  '/oura': 'Oura Ring',
  '/oura/sleep': 'Sleep',
  '/oura/readiness': 'Readiness',
  '/oura/activity': 'Activity',
  '/oura/heart': 'Heart Rate & HRV',
  '/oura/body': 'Body Metrics',
  '/oura/stress': 'Stress & Resilience',
  '/oura/workouts': 'Workouts',
  '/oura/settings': 'Settings',
  '/omi': 'OMI AI',
  '/omi/conversations': 'Conversations',
  '/omi/memories': 'Memories',
  '/omi/action-items': 'Action Items',
  '/omi/analytics': 'Analytics',
  '/omi/settings': 'Settings',
  '/govee': 'Govee Home',
  '/govee/devices': 'Devices',
  '/govee/sensors': 'Sensors',
  '/govee/scenes': 'Scenes',
  '/govee/settings': 'Settings',
  '/settings': 'Settings',
}

const sectionColors = {
  oura: '#8b5cf6',
  omi: '#06b6d4',
  govee: '#22c55e',
}

function Breadcrumbs() {
  const location = useLocation()
  const parts = location.pathname.split('/').filter(Boolean)
  const section = parts[0]
  const color = sectionColors[section]

  if (parts.length === 0) {
    return <span className="text-sm font-semibold text-txt">Dashboard</span>
  }

  const crumbs = parts.map((_, i) => {
    const path = '/' + parts.slice(0, i + 1).join('/')
    return { path, label: breadcrumbMap[path] || parts[i] }
  })

  return (
    <div className="flex items-center gap-1.5 text-sm">
      {crumbs.map((crumb, i) => (
        <span key={crumb.path} className="flex items-center gap-1.5">
          {i > 0 && <span className="text-txt-muted">/</span>}
          {i === crumbs.length - 1 ? (
            <span className="font-semibold" style={{ color: color || '#f0f0f0' }}>
              {crumb.label}
            </span>
          ) : (
            <NavLink to={crumb.path} className="text-txt-muted hover:text-txt-secondary transition-colors">
              {crumb.label}
            </NavLink>
          )}
        </span>
      ))}
    </div>
  )
}

export default function Header() {
  const { autoRefresh, setAutoRefresh } = useSettingsStore()

  return (
    <header className="h-14 border-b border-surface-border flex items-center justify-between px-6 bg-surface/80 backdrop-blur-md sticky top-0 z-30">
      <Breadcrumbs />

      <div className="flex items-center gap-2">
        {/* Auto-refresh toggle */}
        <button
          onClick={() => setAutoRefresh(!autoRefresh)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            autoRefresh
              ? 'bg-positive/10 text-positive border border-positive/20'
              : 'text-txt-muted hover:text-txt-secondary hover:bg-white/5 border border-transparent'
          }`}
        >
          <RefreshCw size={13} className={autoRefresh ? 'animate-spin' : ''} style={autoRefresh ? { animationDuration: '3s' } : {}} />
          {autoRefresh ? 'Live' : 'Auto-refresh'}
        </button>

        {/* Notifications */}
        <button className="p-2 rounded-lg text-txt-muted hover:text-txt-secondary hover:bg-white/5 transition-all relative">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-accent-gold" />
        </button>

        {/* Settings */}
        <NavLink
          to="/settings"
          className="p-2 rounded-lg text-txt-muted hover:text-txt-secondary hover:bg-white/5 transition-all"
        >
          <Settings size={16} />
        </NavLink>
      </div>
    </header>
  )
}
