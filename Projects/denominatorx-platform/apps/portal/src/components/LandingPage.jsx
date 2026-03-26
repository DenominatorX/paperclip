import { useState } from 'react'

function DXLogoMark({ size = 80 }) {
  return (
    <svg viewBox="0 0 140 140" width={size} height={size} xmlns="http://www.w3.org/2000/svg">
      {/* Pulse rings */}
      <circle cx="70" cy="70" r="62" fill="rgba(212,175,55,0.04)" />
      <circle cx="70" cy="70" r="50" fill="none" stroke="#d4af37" strokeWidth="0.5" opacity="0.15" />
      <circle cx="70" cy="70" r="38" fill="none" stroke="#d4af37" strokeWidth="0.5" opacity="0.1" />

      {/* Edges to satellite nodes */}
      {[
        [70, 70, 28, 40], [70, 70, 112, 40], [70, 70, 28, 100],
        [70, 70, 112, 100], [70, 70, 70, 18], [70, 70, 70, 122],
        [28, 40, 70, 18], [112, 40, 70, 18],
        [28, 100, 70, 122], [112, 100, 70, 122],
        [28, 40, 28, 100], [112, 40, 112, 100],
      ].map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
          stroke="#d4af37" strokeWidth="1" opacity="0.3" />
      ))}

      {/* Satellite nodes */}
      {[[28, 40], [112, 40], [28, 100], [112, 100], [70, 18], [70, 122]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="4" fill="#d4af37" opacity="0.6" />
      ))}

      {/* Center node ring */}
      <circle cx="70" cy="70" r="14" fill="rgba(212,175,55,0.15)" stroke="#d4af37" strokeWidth="1.5" />
      <circle cx="70" cy="70" r="4" fill="#d4af37" />
    </svg>
  )
}

export default function LandingPage({ onSignIn }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--gold-dim)', border: '1px solid var(--gold-border)' }}>
            <span className="text-sm font-bold" style={{ color: 'var(--gold)', fontFamily: 'Georgia, serif' }}>X</span>
          </div>
          <span className="font-semibold text-sm tracking-wide" style={{ color: 'var(--text-muted)', fontFamily: 'Georgia, serif' }}>
            DenominatorX
          </span>
        </div>

        <button
          onClick={onSignIn}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="text-sm px-4 py-1.5 rounded-lg transition-all"
          style={{
            color: hovered ? 'var(--gold)' : 'var(--text-muted)',
            border: `1px solid ${hovered ? 'var(--gold-border)' : 'var(--border)'}`,
            background: hovered ? 'var(--gold-dim)' : 'transparent',
          }}
        >
          Sign In
        </button>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        {/* Logo mark */}
        <div className="mb-8">
          <DXLogoMark size={90} />
        </div>

        {/* Wordmark */}
        <h1
          className="text-4xl sm:text-5xl font-bold mb-3 tracking-tight"
          style={{ color: 'var(--text)', fontFamily: 'Georgia, serif', letterSpacing: '-0.01em' }}
        >
          Denominator<span style={{ color: 'var(--gold)' }}>X</span>
        </h1>

        <p className="text-sm tracking-widest uppercase mb-8" style={{ color: 'var(--gold)', opacity: 0.7, letterSpacing: '0.25em' }}>
          Private Platform
        </p>

        <p className="text-base max-w-sm leading-relaxed mb-10" style={{ color: 'var(--text-muted)' }}>
          Your personal command center. Tools, dashboards, and projects — all in one place.
        </p>

        <button
          onClick={onSignIn}
          className="px-8 py-3 rounded-xl text-sm font-semibold tracking-wide transition-opacity hover:opacity-90"
          style={{ background: 'var(--gold)', color: '#0a0a0a' }}
        >
          Enter Platform
        </button>
      </main>

      {/* Footer */}
      <footer className="px-6 py-4 text-center">
        <p className="text-xs" style={{ color: 'var(--text-muted)', opacity: 0.4 }}>
          DenominatorX · Private Access
        </p>
      </footer>
    </div>
  )
}
