import { useState, useEffect, useMemo } from 'react'
import {
  BookOpen, GitBranch, Bell, User, LogOut, ChevronRight, Home, KeyRound, X,
  MessageSquare, Cpu, Scale, HeartPulse, Target, Activity, Crosshair, FileText,
  Shield, PlaneTakeoff, MapPin, BriefcaseBusiness,
} from 'lucide-react'
import AppCard from './AppCard'
import AppListRow from './AppListRow'
import AppTable from './AppTable'
import SortFilterBar from './SortFilterBar'
import ColumnVisibilityMenu from './ColumnVisibilityMenu'
import useDashboardPrefs from '../hooks/useDashboardPrefs'
import { changePassword } from '../api/auth'

const ICON_MAP = {
  BookOpen, GitBranch, Bell, User, LogOut, Home, MessageSquare, Cpu,
  Scale, HeartPulse, Target, Activity, Crosshair, FileText, Shield, PlaneTakeoff, MapPin, BriefcaseBusiness,
}

const APPS = [
  {
    id: 'lumina',
    name: 'Lumina',
    description: 'Sacred texts explorer with AI-powered insights, cross-references, and deep study tools.',
    icon: BookOpen,
    color: '#d4af37',
    badge: 'Active',
    path: '/apps/lumina/',
    category: 'Platform',
  },
  {
    id: 'nexus',
    name: 'LuminaNexus',
    description: 'Biblical genealogy and lineage explorer. Map family trees across scripture.',
    icon: GitBranch,
    color: '#7c9ef0',
    badge: 'Active',
    path: '/apps/nexus/',
    category: 'Platform',
  },
  {
    id: 'beach',
    name: 'EchoHome',
    description: 'Florida beach house finder. Search 3+ bed / 2+ bath properties under $400K near sandy beaches.',
    icon: Home,
    color: '#38bdf8',
    badge: 'Active',
    path: 'https://beach.denominatorx.com',
    category: 'Projects',
  },
  {
    id: 'homequest',
    name: 'HomeQuest',
    description: 'AI-powered home search with 75-criteria scoring, map view, and natural language filters.',
    icon: MapPin,
    color: '#4ade80',
    badge: 'Active',
    path: '/apps/homequest/',
    category: 'Projects',
  },
  {
    id: 'dx-chat',
    name: 'DX Chat',
    description: 'AI-powered multi-model chat interface. Claude, GPT-4, Gemini — all in one place.',
    icon: MessageSquare,
    color: '#a78bfa',
    badge: 'Active',
    path: '/apps/dx-chat/',
    category: 'Platform',
  },
  {
    id: 'cortex',
    name: 'Central Cortex',
    description: 'Your project management and AI coordination hub. Dashboards, docs, and tools.',
    icon: Cpu,
    color: '#34d399',
    badge: 'Active',
    path: 'https://cortex.denominatorx.com',
    category: 'Back-end',
  },
  {
    id: 'spectarget',
    name: 'SpecTarget',
    description: 'B2B marketing strategy platform — campaigns, personas, competitive analysis.',
    icon: Target,
    color: '#f59e0b',
    badge: 'Active',
    path: 'https://spectarget.com',
    category: 'Marketing',
  },
  {
    id: 'maxtarget',
    name: 'MaxTarget',
    description: 'SpecTarget command center — galaxy view, intelligence, strategy, and campaign tools.',
    icon: Crosshair,
    color: '#fb923c',
    badge: 'Active',
    path: '/apps/spectarget-cmd/',
    category: 'Marketing',
  },
  {
    id: 'spectarget-leadgen',
    name: 'SpecTarget LeadGen Tool',
    description: 'Platform setup, campaign decisions, and activation status for SpecTarget lead generation.',
    icon: Target,
    color: '#f59e0b',
    badge: 'Action Required',
    path: '/apps/spectarget-leadgen/',
    category: 'Marketing',
  },
  {
    id: 'legal',
    name: 'Case Review — Lane v. Kayani',
    description: 'Medical negligence case tracking, documentation, and legal research tools.',
    icon: Scale,
    color: '#f87171',
    badge: 'Active',
    path: '/apps/legal/',
    category: 'Projects',
  },
  {
    id: 'health',
    name: 'Health Research',
    description: 'Personal health research, medical data, doctor visit notes and wellness tracking.',
    icon: HeartPulse,
    color: '#fb7185',
    badge: 'Active',
    path: '/apps/health',
    category: 'Projects',
  },
  {
    id: 'dx-hub',
    name: 'DX Hub',
    description: 'Health tracking, AI integrations, and smart home command center.',
    icon: Activity,
    color: '#22d3ee',
    badge: 'Active',
    path: '/apps/dx-hub/',
    category: 'Resources',
  },
  {
    id: 'flight-search',
    name: 'Flight Search',
    description: 'TPA→BWI flight options for unaccompanied minors — outbound, return, UM policies, and cost comparison.',
    icon: PlaneTakeoff,
    color: '#60a5fa',
    badge: 'Active',
    path: '/tools/flight-search.html',
    category: 'Resources',
  },
  {
    id: 'jobedge',
    name: 'JobEdge AI',
    description: 'AI-powered job finder & placement platform. Profile-to-placement in minutes — fit scoring, resume tailoring, and career edge toolkit.',
    icon: BriefcaseBusiness,
    color: '#22C55E',
    badge: 'Active',
    path: '/apps/jobedge/',
    category: 'Back-end',
  },
]

function sortAndFilter(apps, { sortBy, sortDir, filterCategory, filterAccess, isAdmin }) {
  let result = [...apps]

  if (filterCategory) result = result.filter(a => a.category === filterCategory)
  if (isAdmin && filterAccess === 'granted') {
    result = result.filter(a => (a.access_count || 0) > 0)
  }

  result.sort((a, b) => {
    let va, vb
    if (sortBy === 'category') { va = a.category || ''; vb = b.category || '' }
    else if (sortBy === 'dateAdded') { va = a.created_at || ''; vb = b.created_at || '' }
    else if (sortBy === 'dateModified') { va = a.updated_at || ''; vb = b.updated_at || '' }
    else { va = a.name.toLowerCase(); vb = b.name.toLowerCase() }

    if (va < vb) return sortDir === 'asc' ? -1 : 1
    if (va > vb) return sortDir === 'asc' ? 1 : -1
    return 0
  })

  return result
}

function groupApps(apps, groupBy) {
  if (groupBy === 'none') return [{ label: null, apps }]
  const map = {}
  for (const app of apps) {
    const key = app.category || 'Other'
    if (!map[key]) map[key] = []
    map[key].push(app)
  }
  return Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, apps]) => ({ label, apps }))
}

export default function Dashboard({ user, onSignOut, token, onAdmin }) {
  const [showPwModal, setShowPwModal] = useState(false)
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' })
  const [pwStatus, setPwStatus] = useState(null)
  const [apiApps, setApiApps] = useState(null)

  const prefs = useDashboardPrefs()
  const {
    viewMode, setViewMode,
    sortBy, setSortBy,
    sortDir, setSortDir,
    filterCategory, setFilterCategory,
    filterAccess, setFilterAccess,
    groupBy, setGroupBy,
    columnVisibility, setColumnVisibility,
  } = prefs

  const isAdmin = !!user?.is_admin

  // Try to fetch tools from API; fall back to hardcoded APPS
  useEffect(() => {
    if (!token) return
    fetch('/api/tools', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!Array.isArray(data) || data.length === 0) return
        const normalized = data.map(t => ({
          ...t,
          icon: ICON_MAP[t.icon] || FileText,
        }))
        setApiApps(normalized)
      })
      .catch(() => {})
  }, [token])

  const baseApps = apiApps || APPS

  // Filter by user access (admin sees all; users see granted tools)
  const visibleApps = isAdmin || user?.tools === null
    ? baseApps
    : baseApps.filter(app => Array.isArray(user?.tools) && user.tools.includes(app.id))

  const categories = useMemo(
    () => [...new Set(visibleApps.map(a => a.category).filter(Boolean))].sort(),
    [visibleApps]
  )

  const processedApps = useMemo(
    () => sortAndFilter(visibleApps, { sortBy, sortDir, filterCategory, filterAccess, isAdmin }),
    [visibleApps, sortBy, sortDir, filterCategory, filterAccess, isAdmin]
  )

  const grouped = useMemo(() => groupApps(processedApps, groupBy), [processedApps, groupBy])

  function handleLaunch(app) {
    window.location.href = app.path
  }

  async function handleChangePassword(e) {
    e.preventDefault()
    if (pwForm.next !== pwForm.confirm) { setPwStatus('Passwords do not match'); return }
    setPwStatus('loading')
    try {
      await changePassword(token, pwForm.current, pwForm.next)
      setPwStatus('success')
      setTimeout(() => { setShowPwModal(false); onSignOut() }, 1500)
    } catch (err) {
      setPwStatus(err.message)
    }
  }

  const displayName = user?.email?.split('@')[0] || 'User'
  const tier = user?.subscription_tier || 'free'

  function renderAppsView(apps) {
    if (viewMode === 'list') {
      return (
        <div className="flex flex-col gap-2">
          {apps.map(app => (
            <AppListRow key={app.id} app={app} onLaunch={handleLaunch} />
          ))}
        </div>
      )
    }
    if (viewMode === 'column') {
      return (
        <AppTable
          apps={apps}
          columnVisibility={columnVisibility}
          isAdmin={isAdmin}
          onLaunch={handleLaunch}
        />
      )
    }
    // tiles (default)
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {apps.map(app => (
          <AppCard key={app.id} app={app} onLaunch={handleLaunch} />
        ))}
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-50 flex items-center justify-between px-4 py-3 sm:px-6"
        style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--gold-dim)', border: '1px solid var(--gold-border)' }}>
            <span className="text-sm font-bold" style={{ color: 'var(--gold)', fontFamily: 'Georgia, serif' }}>X</span>
          </div>
          <span className="font-bold text-base" style={{ color: 'var(--gold)', fontFamily: 'Georgia, serif' }}>
            DenominatorX
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Plans & Docs nav link — admin only */}
          {isAdmin && (
            <a
              href="/apps/plans/"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
              style={{ color: 'var(--text-secondary)', border: '1px solid var(--border)', background: 'transparent', textDecoration: 'none' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <FileText size={13} />
              <span className="hidden sm:inline">Plans &amp; Docs</span>
            </a>
          )}

          {isAdmin && (
            <button
              onClick={onAdmin}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
              style={{ color: 'var(--gold)', border: '1px solid var(--gold-border)', background: 'var(--gold-dim)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(212,175,55,0.25)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--gold-dim)'}
            >
              <Shield size={13} />
              <span className="hidden sm:inline">Admin</span>
            </button>
          )}

          <button
            onClick={onSignOut}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <LogOut size={13} />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 px-4 py-6 sm:px-6 max-w-5xl mx-auto w-full">
        {/* Profile banner */}
        <div className="rounded-2xl p-5 mb-6 flex items-center justify-between"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full flex items-center justify-center"
              style={{ background: 'var(--gold-dim)', border: '1px solid var(--gold-border)' }}>
              <User size={20} style={{ color: 'var(--gold)' }} />
            </div>
            <div>
              <p className="font-bold text-sm" style={{ color: 'var(--text)' }}>{displayName}</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setPwForm({ current: '', next: '', confirm: '' }); setPwStatus(null); setShowPwModal(true) }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
              style={{ color: 'var(--text-muted)', border: '1px solid var(--border)', background: 'transparent' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <KeyRound size={12} />
              <span className="hidden sm:inline">Change Password</span>
            </button>
            <span className="text-xs px-2.5 py-1 rounded-full font-semibold capitalize"
              style={{
                background: tier === 'pro' ? 'var(--gold-dim)' : 'rgba(255,255,255,0.05)',
                color: tier === 'pro' ? 'var(--gold)' : 'var(--text-muted)',
                border: tier === 'pro' ? '1px solid var(--gold-border)' : '1px solid var(--border)',
              }}>
              {tier}
            </span>
          </div>
        </div>

        {/* Announcements */}
        <div className="rounded-2xl px-5 py-4 mb-6 flex items-center gap-3"
          style={{ background: 'var(--gold-dim)', border: '1px solid var(--gold-border)' }}>
          <Bell size={15} style={{ color: 'var(--gold)', flexShrink: 0 }} />
          <p className="text-sm" style={{ color: 'var(--gold)' }}>
            Welcome to DenominatorX. Your tools and dashboards are below.
          </p>
          <ChevronRight size={14} style={{ color: 'var(--gold)', marginLeft: 'auto', flexShrink: 0 }} />
        </div>

        {/* Apps section */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
              Your Apps &amp; Tools
            </h2>
          </div>

          {/* Sort/Filter Bar */}
          <SortFilterBar
            categories={categories}
            filterCategory={filterCategory}
            onFilterCategory={setFilterCategory}
            sortBy={sortBy}
            onSortBy={setSortBy}
            sortDir={sortDir}
            onSortDir={setSortDir}
            groupBy={groupBy}
            onGroupBy={setGroupBy}
            filterAccess={filterAccess}
            onFilterAccess={setFilterAccess}
            viewMode={viewMode}
            onViewMode={setViewMode}
            isAdmin={isAdmin}
          />

          {/* Column visibility — only in column/table view */}
          {viewMode === 'column' && (
            <div className="flex justify-end mb-3">
              <ColumnVisibilityMenu
                visibility={columnVisibility}
                onChange={setColumnVisibility}
              />
            </div>
          )}

          {/* App content — grouped or flat */}
          {grouped.map(({ label, apps }) => (
            <div key={label || 'all'} className={label ? 'mb-6' : ''}>
              {label && (
                <h3 className="text-xs font-bold uppercase tracking-widest mb-3"
                  style={{ color: 'var(--text-muted)' }}>
                  {label}
                </h3>
              )}
              {apps.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No apps match the current filters.</p>
              ) : (
                renderAppsView(apps)
              )}
            </div>
          ))}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="sm:hidden sticky bottom-0 flex items-center justify-around px-2 py-3"
        style={{ background: 'var(--bg-card)', borderTop: '1px solid var(--border)' }}>
        <button className="flex flex-col items-center gap-1" style={{ color: 'var(--gold)' }}>
          <BookOpen size={20} />
          <span className="text-xs">Apps</span>
        </button>
        <button className="flex flex-col items-center gap-1" style={{ color: 'var(--text-muted)' }}>
          <Bell size={20} />
          <span className="text-xs">Updates</span>
        </button>
        <button className="flex flex-col items-center gap-1" onClick={onSignOut} style={{ color: 'var(--text-muted)' }}>
          <LogOut size={20} />
          <span className="text-xs">Sign out</span>
        </button>
      </nav>

      {/* Change Password Modal */}
      {showPwModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)' }}
          onClick={e => { if (e.target === e.currentTarget) setShowPwModal(false) }}>
          <div className="w-full max-w-sm rounded-2xl p-6"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-sm" style={{ color: 'var(--text)' }}>Change Password</h3>
              <button onClick={() => setShowPwModal(false)} style={{ color: 'var(--text-muted)' }}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleChangePassword} className="flex flex-col gap-3">
              <input
                type="password"
                placeholder="Current password"
                value={pwForm.current}
                onChange={e => setPwForm(f => ({ ...f, current: e.target.value }))}
                required
                className="w-full px-3 py-2 rounded-lg text-sm"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text)' }}
              />
              <input
                type="password"
                placeholder="New password (min 8 chars)"
                value={pwForm.next}
                onChange={e => setPwForm(f => ({ ...f, next: e.target.value }))}
                required
                className="w-full px-3 py-2 rounded-lg text-sm"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text)' }}
              />
              <input
                type="password"
                placeholder="Confirm new password"
                value={pwForm.confirm}
                onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))}
                required
                className="w-full px-3 py-2 rounded-lg text-sm"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text)' }}
              />
              {pwStatus && pwStatus !== 'loading' && pwStatus !== 'success' && (
                <p className="text-xs" style={{ color: '#f87171' }}>{pwStatus}</p>
              )}
              {pwStatus === 'success' && (
                <p className="text-xs" style={{ color: '#4ade80' }}>Password changed! Signing you out…</p>
              )}
              <button
                type="submit"
                disabled={pwStatus === 'loading' || pwStatus === 'success'}
                className="w-full py-2 rounded-lg text-sm font-semibold mt-1"
                style={{ background: 'var(--gold)', color: '#000', opacity: pwStatus === 'loading' ? 0.6 : 1 }}
              >
                {pwStatus === 'loading' ? 'Saving…' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
