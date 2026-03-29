import { useState, useRef, useEffect } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useProfileStore } from '../store/profileStore'

const SEEKER_LINKS = [
  { to: '/profile',         label: 'Profile',   key: '1', icon: '◎' },
  { to: '/jobs',            label: 'Jobs',       key: '2', icon: '⊞' },
  { to: '/jobs/demo/score', label: 'Fit Score',  key: '3', icon: '◐' },
  { to: '/jobs/demo/tailor',label: 'Tailor',     key: '4', icon: '✦' },
]

const EMPLOYER_LINKS = [
  { to: '/employer',           label: 'Overview',   key: '1', icon: '◎' },
  { to: '/employer/post',      label: 'Post a Job', key: '2', icon: '✦' },
  { to: '/employer/dashboard', label: 'Dashboard',  key: '3', icon: '⊞' },
]

// Accent colors per mode
const ACCENT = {
  seeker:   { main: '#22C55E', glow: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.2)',  pill: 'rgba(34,197,94,0.1)',  pillBorder: 'rgba(34,197,94,0.2)' },
  employer: { main: '#3B82F6', glow: 'rgba(59,130,246,0.1)', border: 'rgba(59,130,246,0.2)', pill: 'rgba(59,130,246,0.1)', pillBorder: 'rgba(59,130,246,0.2)' },
}

export default function NavBar() {
  const { hasProfile } = useProfileStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number } | null>(null)
  const navRef = useRef<HTMLDivElement>(null)
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([])

  const isEmployerRoute = location.pathname.startsWith('/employer')
  const mode: 'seeker' | 'employer' = isEmployerRoute ? 'employer' : 'seeker'
  const accent = ACCENT[mode]
  const NAV_LINKS = isEmployerRoute ? EMPLOYER_LINKS : SEEKER_LINKS

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key >= '1' && e.key <= '4') {
        const link = NAV_LINKS[parseInt(e.key) - 1]
        if (link) {
          e.preventDefault()
          navigate(link.to)
        }
      }
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [navigate, NAV_LINKS])

  // Update sliding pill position
  useEffect(() => {
    const activeIndex = NAV_LINKS.findIndex((l) => {
      if (l.to === '/profile') return location.pathname === '/profile'
      if (l.to === '/employer') return location.pathname === '/employer'
      return location.pathname.startsWith(l.to)
    })
    const el = linkRefs.current[activeIndex]
    if (el && navRef.current) {
      const navRect = navRef.current.getBoundingClientRect()
      const elRect = el.getBoundingClientRect()
      setPillStyle({ left: elRect.left - navRect.left, width: elRect.width })
    } else {
      setPillStyle(null)
    }
  }, [location.pathname, NAV_LINKS])

  return (
    <>
      <nav
        className="sticky top-0 z-50"
        style={{
          background: 'rgba(10, 22, 40, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: `1px solid rgba(148,163,184,0.08)`,
        }}
      >
        <div
          className="max-w-screen-xl mx-auto px-6 flex items-center gap-6"
          style={{ height: 60 }}
        >
          {/* Logo */}
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 shrink-0 group"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            <div
              className="flex items-center justify-center rounded-xl text-white font-black text-sm"
              style={{
                width: 30,
                height: 30,
                background: `linear-gradient(135deg, ${accent.main}, ${mode === 'employer' ? '#2563EB' : '#16A34A'})`,
                boxShadow: `0 0 16px ${accent.glow}`,
                transition: 'all 0.3s',
                fontSize: 13,
              }}
            >
              J
            </div>
            <span
              className="font-bold text-slate-100"
              style={{ fontSize: 15, letterSpacing: '-0.4px' }}
            >
              JobEdge
            </span>
          </button>

          {/* Desktop Nav */}
          <div
            ref={navRef}
            className="hidden md:flex items-center gap-1 relative flex-1"
          >
            {/* Animated sliding pill */}
            <AnimatePresence>
              {pillStyle && (
                <motion.div
                  className="absolute top-1/2 -translate-y-1/2 rounded-lg"
                  style={{
                    height: 34,
                    background: accent.pill,
                    border: `1px solid ${accent.pillBorder}`,
                    zIndex: 0,
                  }}
                  initial={false}
                  animate={{
                    left: pillStyle.left,
                    width: pillStyle.width,
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                />
              )}
            </AnimatePresence>

            {NAV_LINKS.map((link, i) => (
              <NavLink
                key={link.to}
                to={link.to}
                ref={(el) => { linkRefs.current[i] = el }}
                className="relative z-10"
                end={link.to === '/employer'}
                style={({ isActive }) => ({
                  padding: '7px 14px',
                  borderRadius: 8,
                  textDecoration: 'none',
                  fontSize: 13.5,
                  fontWeight: 500,
                  color: isActive ? accent.main : '#64748B',
                  transition: 'color 0.15s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  whiteSpace: 'nowrap',
                })}
              >
                {({ isActive }) => (
                  <>
                    <span style={{ fontSize: 11, opacity: 0.7 }}>{link.icon}</span>
                    {link.label}
                    <kbd
                      className="hidden lg:inline-flex items-center justify-center rounded text-slate-700 font-mono"
                      style={{
                        fontSize: 9,
                        padding: '1px 4px',
                        border: '1px solid rgba(148,163,184,0.1)',
                        background: 'rgba(148,163,184,0.05)',
                        lineHeight: 1.4,
                        marginLeft: 2,
                        opacity: isActive ? 0.8 : 0.5,
                      }}
                    >
                      ⌘{link.key}
                    </kbd>
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Right side: mode toggle + status */}
          <div className="hidden md:flex items-center gap-3 ml-auto shrink-0">
            {/* Mode switcher */}
            <div
              className="flex items-center rounded-xl p-1"
              style={{
                background: 'rgba(15,23,42,0.8)',
                border: '1px solid rgba(148,163,184,0.08)',
              }}
            >
              <button
                onClick={() => navigate('/profile')}
                className="rounded-lg px-3 py-1.5 font-medium transition-all"
                style={{
                  fontSize: 12,
                  background: !isEmployerRoute ? 'rgba(34,197,94,0.1)' : 'transparent',
                  border: !isEmployerRoute ? '1px solid rgba(34,197,94,0.2)' : '1px solid transparent',
                  color: !isEmployerRoute ? '#22C55E' : '#475569',
                  cursor: 'pointer',
                }}
              >
                Seeker
              </button>
              <button
                onClick={() => navigate('/employer')}
                className="rounded-lg px-3 py-1.5 font-medium transition-all"
                style={{
                  fontSize: 12,
                  background: isEmployerRoute ? 'rgba(59,130,246,0.1)' : 'transparent',
                  border: isEmployerRoute ? '1px solid rgba(59,130,246,0.2)' : '1px solid transparent',
                  color: isEmployerRoute ? '#3B82F6' : '#475569',
                  cursor: 'pointer',
                }}
              >
                Employer
              </button>
            </div>

            {/* Profile active indicator (seeker mode) */}
            {hasProfile && !isEmployerRoute && (
              <motion.div
                className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                style={{
                  background: 'rgba(34,197,94,0.08)',
                  border: '1px solid rgba(34,197,94,0.18)',
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <div
                  className="rounded-full"
                  style={{
                    width: 7,
                    height: 7,
                    background: '#22C55E',
                    boxShadow: '0 0 6px #22C55E',
                    animation: 'pulse-glow 2s ease-in-out infinite',
                  }}
                />
                <span style={{ fontSize: 12, color: '#22C55E', fontWeight: 600 }}>
                  Profile Active
                </span>
              </motion.div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden ml-auto p-2 rounded-lg btn-ghost"
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{ padding: '6px 8px' }}
          >
            <div className="flex flex-col gap-1.5" style={{ width: 18 }}>
              <div
                className="rounded-full bg-slate-400"
                style={{
                  height: 1.5,
                  transition: 'all 0.2s',
                  transform: mobileOpen ? 'rotate(45deg) translate(2px, 4px)' : 'none',
                }}
              />
              <div
                className="rounded-full bg-slate-400"
                style={{
                  height: 1.5,
                  transition: 'all 0.2s',
                  opacity: mobileOpen ? 0 : 1,
                }}
              />
              <div
                className="rounded-full bg-slate-400"
                style={{
                  height: 1.5,
                  transition: 'all 0.2s',
                  transform: mobileOpen ? 'rotate(-45deg) translate(2px, -4px)' : 'none',
                }}
              />
            </div>
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="md:hidden fixed top-14 left-0 right-0 z-40 glass-strong"
            style={{ borderBottom: '1px solid rgba(148,163,184,0.1)' }}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {/* Mode switcher (mobile) */}
              <div
                className="flex items-center gap-2 mb-3 p-1 rounded-xl"
                style={{ background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(148,163,184,0.06)' }}
              >
                <button
                  onClick={() => { navigate('/profile'); setMobileOpen(false) }}
                  className="flex-1 rounded-lg py-2 font-medium transition-all text-center"
                  style={{
                    fontSize: 13,
                    background: !isEmployerRoute ? 'rgba(34,197,94,0.1)' : 'transparent',
                    border: !isEmployerRoute ? '1px solid rgba(34,197,94,0.2)' : '1px solid transparent',
                    color: !isEmployerRoute ? '#22C55E' : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  Seeker
                </button>
                <button
                  onClick={() => { navigate('/employer'); setMobileOpen(false) }}
                  className="flex-1 rounded-lg py-2 font-medium transition-all text-center"
                  style={{
                    fontSize: 13,
                    background: isEmployerRoute ? 'rgba(59,130,246,0.1)' : 'transparent',
                    border: isEmployerRoute ? '1px solid rgba(59,130,246,0.2)' : '1px solid transparent',
                    color: isEmployerRoute ? '#3B82F6' : '#475569',
                    cursor: 'pointer',
                  }}
                >
                  Employer
                </button>
              </div>

              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/employer'}
                  onClick={() => setMobileOpen(false)}
                  style={({ isActive }) => ({
                    padding: '10px 14px',
                    borderRadius: 10,
                    textDecoration: 'none',
                    fontSize: 14,
                    fontWeight: 500,
                    color: isActive ? accent.main : '#94A3B8',
                    background: isActive ? accent.glow : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                  })}
                >
                  <span>{link.icon}</span>
                  {link.label}
                </NavLink>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
