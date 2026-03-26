import { NavLink, useLocation } from 'react-router-dom'
import useSettingsStore from '@/stores/useSettingsStore'
import useOuraStore from '@/stores/useOuraStore'
import useOmiStore from '@/stores/useOmiStore'
import useGoveeStore from '@/stores/useGoveeStore'
import {
  LayoutDashboard, Moon, Heart, Activity, Brain, Thermometer,
  Gauge, Dumbbell, Settings, ChevronDown, ChevronRight,
  MessageSquare, BookOpen, CheckSquare, BarChart3,
  Lightbulb, Cpu, Palette, ThermometerSun,
  Home, PanelLeftClose, PanelLeft, Zap,
  Mic, Radio, Waves,
} from 'lucide-react'

const ouraLinks = [
  { to: '/oura', label: 'Overview', icon: LayoutDashboard },
  { to: '/oura/sleep', label: 'Sleep', icon: Moon },
  { to: '/oura/readiness', label: 'Readiness', icon: Gauge },
  { to: '/oura/activity', label: 'Activity', icon: Activity },
  { to: '/oura/heart', label: 'Heart Rate & HRV', icon: Heart },
  { to: '/oura/body', label: 'Body Metrics', icon: Thermometer },
  { to: '/oura/stress', label: 'Stress & Resilience', icon: Brain },
  { to: '/oura/workouts', label: 'Workouts', icon: Dumbbell },
  { to: '/oura/settings', label: 'Settings', icon: Settings },
]

const omiLinks = [
  { to: '/omi', label: 'Overview', icon: LayoutDashboard },
  { to: '/omi/conversations', label: 'Conversations', icon: MessageSquare },
  { to: '/omi/memories', label: 'Memories', icon: BookOpen },
  { to: '/omi/action-items', label: 'Action Items', icon: CheckSquare },
  { to: '/omi/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/omi/settings', label: 'Settings', icon: Settings },
]

const goveeLinks = [
  { to: '/govee', label: 'Overview', icon: LayoutDashboard },
  { to: '/govee/devices', label: 'Devices', icon: Lightbulb },
  { to: '/govee/sensors', label: 'Sensors', icon: ThermometerSun },
  { to: '/govee/scenes', label: 'Scenes', icon: Palette },
  { to: '/govee/settings', label: 'Settings', icon: Settings },
]

function NavSection({ title, color, colorDim, links, sectionKey, isConnected }) {
  const { sidebarSection, setSidebarSection, sidebarCollapsed } = useSettingsStore()
  const location = useLocation()
  const isOpen = sidebarSection === sectionKey
  const isActive = location.pathname.startsWith(`/${sectionKey}`)

  if (sidebarCollapsed) {
    const SectionIcon = sectionKey === 'oura' ? Heart : sectionKey === 'omi' ? Mic : Lightbulb
    return (
      <NavLink
        to={`/${sectionKey}`}
        className={`flex items-center justify-center w-10 h-10 mx-auto rounded-lg transition-all duration-200 ${
          isActive ? 'bg-white/10' : 'hover:bg-white/5'
        }`}
        style={isActive ? { color } : { color: '#6b7585' }}
      >
        <SectionIcon size={20} />
      </NavLink>
    )
  }

  return (
    <div className="mb-1">
      <button
        onClick={() => setSidebarSection(sectionKey)}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
          isActive || isOpen ? 'bg-white/5' : 'hover:bg-white/[0.03]'
        }`}
        style={{ color: isActive || isOpen ? color : '#b0b8cc' }}
      >
        <div
          className="w-2 h-2 rounded-full flex-shrink-0"
          style={{ backgroundColor: isConnected ? '#4ade80' : '#6b7585' }}
        />
        <span className="flex-1 text-left">{title}</span>
        {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>

      {isOpen && (
        <div className="mt-1 ml-3 pl-2 border-l border-white/5 space-y-0.5 animate-fade-in">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === `/${sectionKey}`}
              className={({ isActive: active }) =>
                `flex items-center gap-2.5 px-3 py-1.5 rounded-md text-[13px] transition-all duration-150 ${
                  active
                    ? 'text-txt font-medium'
                    : 'text-txt-muted hover:text-txt-secondary hover:bg-white/[0.03]'
                }`
              }
              style={({ isActive: active }) =>
                active ? { backgroundColor: colorDim } : {}
              }
            >
              <Icon size={15} />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useSettingsStore()
  const ouraConnected = useOuraStore((s) => s.isConnected)
  const omiConnected = useOmiStore((s) => s.isConnected)
  const goveeConnected = useGoveeStore((s) => s.isConnected)

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-surface border-r border-surface-border flex flex-col z-40 transition-all duration-300 ${
        sidebarCollapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Logo */}
      <div className={`flex items-center h-14 border-b border-surface-border px-4 ${sidebarCollapsed ? 'justify-center' : 'gap-3'}`}>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-gold to-yellow-600 flex items-center justify-center flex-shrink-0">
          <Zap size={18} className="text-black" />
        </div>
        {!sidebarCollapsed && (
          <div className="animate-fade-in">
            <div className="text-sm font-bold text-txt tracking-tight">DX Hub</div>
            <div className="text-[10px] text-txt-muted -mt-0.5">Health · AI · Home</div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {/* Home */}
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
              sidebarCollapsed ? 'justify-center' : ''
            } ${isActive ? 'bg-white/10 text-txt font-medium' : 'text-txt-muted hover:text-txt-secondary hover:bg-white/5'}`
          }
        >
          <Home size={18} />
          {!sidebarCollapsed && <span>Home</span>}
        </NavLink>

        <div className="my-3 border-t border-surface-border" />

        {/* Sections */}
        <NavSection
          title="Oura Ring"
          color="#8b5cf6"
          colorDim="rgba(139,92,246,0.12)"
          links={ouraLinks}
          sectionKey="oura"
          isConnected={ouraConnected}
        />
        <NavSection
          title="OMI AI"
          color="#06b6d4"
          colorDim="rgba(6,182,212,0.12)"
          links={omiLinks}
          sectionKey="omi"
          isConnected={omiConnected}
        />
        <NavSection
          title="Govee Home"
          color="#22c55e"
          colorDim="rgba(34,197,94,0.12)"
          links={goveeLinks}
          sectionKey="govee"
          isConnected={goveeConnected}
        />
      </nav>

      {/* Collapse toggle */}
      <div className="border-t border-surface-border p-2">
        <button
          onClick={toggleSidebar}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-txt-muted hover:text-txt-secondary hover:bg-white/5 transition-all text-xs"
        >
          {sidebarCollapsed ? <PanelLeft size={16} /> : <PanelLeftClose size={16} />}
          {!sidebarCollapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  )
}
