import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

const STATS = [
  { value: '90%', label: 'Fit Accuracy' },
  { value: '10k+', label: 'Jobs / Day' },
  { value: '3×', label: 'More Interviews' },
  { value: '< 2min', label: 'Resume Tailored' },
]

const FEATURES = [
  {
    icon: '⚡',
    title: 'AI Resume Parsing',
    desc: 'Upload once. Your skills, experience, and goals are extracted and structured by AI in seconds.',
  },
  {
    icon: '🎯',
    title: 'Deep Fit Scoring',
    desc: 'Every job scored against your profile — skills, culture, compensation, experience. No more guessing.',
  },
  {
    icon: '✨',
    title: 'One-Click Tailoring',
    desc: 'AI rewrites your resume for each role. Word-level diff shows exactly what changed and why.',
  },
  {
    icon: '🔍',
    title: 'Natural Language Search',
    desc: 'Ask like a human: "Find remote React roles over $150k with equity at growth-stage startups."',
  },
]

// Animated mesh gradient background
function MeshGradient() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Primary gradient orbs */}
      <div
        className="absolute rounded-full blur-3xl opacity-20"
        style={{
          width: 600,
          height: 600,
          top: -200,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'radial-gradient(circle, #22C55E 0%, transparent 70%)',
          animation: 'float 6s ease-in-out infinite',
        }}
      />
      <div
        className="absolute rounded-full blur-3xl opacity-10"
        style={{
          width: 400,
          height: 400,
          top: 100,
          right: '10%',
          background: 'radial-gradient(circle, #818CF8 0%, transparent 70%)',
          animation: 'float 8s ease-in-out infinite',
          animationDelay: '-3s',
        }}
      />
      <div
        className="absolute rounded-full blur-3xl opacity-8"
        style={{
          width: 300,
          height: 300,
          top: 200,
          left: '5%',
          background: 'radial-gradient(circle, #F59E0B 0%, transparent 70%)',
          animation: 'float 7s ease-in-out infinite',
          animationDelay: '-1.5s',
        }}
      />
      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-3"
        style={{
          backgroundImage: `
            linear-gradient(rgba(148,163,184,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148,163,184,0.04) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />
      {/* Noise */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  )
}

// Floating particles
function Particles() {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    delay: Math.random() * 8,
    duration: Math.random() * 6 + 6,
  }))

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full bg-accent-500 opacity-20"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            animation: `particleDrift ${p.duration}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  )
}

// Typing animation for the headline
function AnimatedHeadline() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        className="text-slate-400 uppercase tracking-widest text-xs font-semibold mb-5"
        style={{ letterSpacing: '0.2em' }}
      >
        AI-Powered Career Intelligence
      </div>
      <h1
        className="font-black leading-none mb-6"
        style={{ fontSize: 'clamp(48px, 8vw, 88px)', letterSpacing: '-0.03em' }}
      >
        <span className="gradient-text-warm block">Your AI</span>
        <span className="gradient-text block">Career Engine</span>
      </h1>
      <p
        className="text-slate-400 max-w-xl mx-auto mb-10 leading-relaxed"
        style={{ fontSize: 'clamp(16px, 2vw, 20px)' }}
      >
        Stop applying blindly. JobEdge parses your resume, scores every job for fit,
        and tailors your application — all in under 2 minutes.
      </p>
    </motion.div>
  )
}

export default function Landing() {
  const navigate = useNavigate()
  const heroRef = useRef<HTMLDivElement>(null)

  // Parallax scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (heroRef.current) {
        const scrollY = window.scrollY
        heroRef.current.style.transform = `translateY(${scrollY * 0.3}px)`
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #050A14 0%, #0A1628 30%, #0F172A 100%)' }}
    >
      <MeshGradient />
      <Particles />

      {/* Hero Section */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen text-center px-6 pt-20 pb-16">
        <div ref={heroRef} className="w-full max-w-5xl mx-auto">
          <AnimatedHeadline />

          {/* CTA buttons */}
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <button
              onClick={() => navigate('/profile')}
              className="btn-primary animate-pulse-glow px-8 py-4 rounded-2xl text-base font-bold"
              style={{ minWidth: 220 }}
            >
              Build Your Profile →
            </button>
            <button
              onClick={() => navigate('/jobs')}
              className="btn-ghost px-8 py-4 rounded-2xl text-base"
              style={{ minWidth: 180 }}
            >
              Browse Jobs
            </button>
          </motion.div>

          {/* Stats row */}
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto mb-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                className="glass rounded-2xl p-6 text-center"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.6 + i * 0.08 }}
                whileHover={{ scale: 1.04, y: -2 }}
              >
                <div
                  className="gradient-text font-black mb-1"
                  style={{ fontSize: 32, letterSpacing: '-0.03em' }}
                >
                  {stat.value}
                </div>
                <div className="text-slate-500 text-xs font-semibold uppercase tracking-wide">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Scroll hint */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          animate={{ opacity: [0.4, 1, 0.4], y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-5 h-8 border border-slate-700 rounded-full flex items-start justify-center pt-1.5">
            <div className="w-1 h-2 rounded-full bg-slate-500" />
          </div>
        </motion.div>
      </div>

      {/* Features section */}
      <div className="relative z-10 py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2
              className="font-black text-slate-100 mb-4"
              style={{ fontSize: 'clamp(28px, 5vw, 48px)', letterSpacing: '-0.03em' }}
            >
              Everything you need to land{' '}
              <span className="gradient-text">your dream role</span>
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              Four tools. One platform. Zero guesswork.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                className="glass rounded-2xl p-8 group cursor-default"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.1 }}
                whileHover={{ y: -4, borderColor: 'rgba(34,197,94,0.2)' }}
                style={{ transition: 'border-color 0.2s' }}
              >
                <div
                  className="text-4xl mb-5"
                  style={{ filter: 'drop-shadow(0 0 12px rgba(34,197,94,0.3))' }}
                >
                  {f.icon}
                </div>
                <h3 className="text-slate-100 font-bold text-xl mb-3">{f.title}</h3>
                <p className="text-slate-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="relative z-10 py-24 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2
            className="font-black text-slate-100 mb-6"
            style={{ fontSize: 'clamp(28px, 5vw, 56px)', letterSpacing: '-0.03em' }}
          >
            Ready to get your{' '}
            <span className="gradient-text">edge?</span>
          </h2>
          <button
            onClick={() => navigate('/profile')}
            className="btn-primary px-10 py-5 rounded-2xl text-lg font-bold"
          >
            Get Started — Free →
          </button>
        </motion.div>

        {/* Footer */}
        <div className="mt-20 text-slate-700 text-sm">
          JobEdge · AI-Native Career Intelligence
        </div>
      </div>
    </div>
  )
}
