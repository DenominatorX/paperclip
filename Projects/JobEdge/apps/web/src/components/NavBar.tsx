import { useState, useRef, useEffect } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useProfileStore } from '../store/profileStore'

const NAV_LINKS = [
  { to: '/profile',         label: 'Profile',   key: '1', icon: '◎' },
  { to: '/jobs',            label: 'Jobs',       key: '2', icon: '⊞' },
  { to: '/jobs/demo/score', label: 'Fit Score',  key: '3', icon: '◐' },
  { to: '/jobs/demo/tailor',label: 'Tailor',     key: '4', icon: '✦' },
]

export default function NavBar() {
  const { hasProfile } = useProfileStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number } | null>(null)
  const navRef = useRef<HTMLDivElement>(null)
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([])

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
      // Close mobile menu on escape
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [navigate])

  // Update sliding pill position
  useEffect(() => {
    const activeIndex = NAV_LINKS.findIndex((l) => {
      if (l.to === '/profile') return location.pathname === '/profile' || location.pathname === '/'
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
  }, [location.pathname])

  const isLanding = location.pathname === '/'

  return (
    <>
      <nav
        className="sticky top-0 z-50"
        style={{
          background: 'rgba(10, 22, 40, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(148,163,184,0.08)',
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
                background: 'linear-gradient(135deg, #22C55E, #16A34A)',
                boxShadow: '0 0 16px rgba(34,197,94,0.35)',
                transition: 'box-shadow 0.2s',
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
              {pillStyle && !isLanding && (
                <motion.div
                  className="absolute top-1/2 -translate-y-1/2 rounded-lg"
                  style={{
                    height: 34,
                    background: 'rgba(34,197,94,0.1)',
                    border: '1px solid rgba(34,197,94,0.2)',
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
                style={({ isActive }) => ({
                  padding: '7px 14px',
                  borderRadius: 8,
                  textDecoration: 'none',
                  fontSize: 13.5,
                  fontWeight: 500,
                  color: isActive && !isLanding ? '#22C55E' : '#64748B',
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

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3 ml-auto shrink-0">
            {hasProfile && (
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
            <div
              className="flex flex-col gap-1.5"
              style={{ width: 18 }}
            >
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
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  style={({ isActive }) => ({
                    padding: '10px 14px',
                    borderRadius: 10,
                    textDecoration: 'none',
                    fontSize: 14,
                    fontWeight: 500,
                    color: isActive ? '#22C55E' : '#94A3B8',
                    background: isActive ? 'rgba(34,197,94,0.1)' : 'transparent',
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
