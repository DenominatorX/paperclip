import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { mockFitScores } from '../mocks/scores'
import { mockJobs } from '../mocks/jobs'

// Animated score arc component
function ScoreArc({ score, size = 220 }: { score: number; size?: number }) {
  const [displayScore, setDisplayScore] = useState(0)

  // Animate count-up
  useEffect(() => {
    setDisplayScore(0)
    const duration = 1200
    const startTime = performance.now()
    const animate = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Eased progress
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayScore(Math.round(score * eased))
      if (progress < 1) requestAnimationFrame(animate)
    }
    const id = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(id)
  }, [score])

  const radius = (size - 28) / 2
  const circumference = 2 * Math.PI * radius
  // Only draw 75% of circle (270 degrees, starting at 135deg)
  const arcLength = circumference * 0.75
  const offset = arcLength * (1 - score / 100)

  const scoreColor =
    score >= 85 ? '#22C55E' :
    score >= 70 ? '#FBBF24' :
    score >= 50 ? '#F97316' : '#EF4444'

  const scoreLabel =
    score >= 85 ? 'Excellent' :
    score >= 70 ? 'Good' :
    score >= 50 ? 'Fair' : 'Low'

  return (
    <div className="flex flex-col items-center" style={{ width: size }}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(135deg)' }}>
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(148,163,184,0.08)"
            strokeWidth={14}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
          />
          {/* Glow */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={scoreColor}
            strokeWidth={14}
            strokeOpacity={0.15}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="animate-arc"
            style={{ filter: `blur(6px)` }}
          />
          {/* Main arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={scoreColor}
            strokeWidth={10}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="animate-arc"
            style={{ transition: 'stroke 0.3s' }}
          />
        </svg>

        {/* Center content */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ paddingBottom: size * 0.1 }}
        >
          <motion.div
            className="font-black leading-none"
            style={{
              fontSize: size * 0.28,
              color: scoreColor,
              letterSpacing: '-0.04em',
            }}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3, type: 'spring', stiffness: 200 }}
          >
            {displayScore}
          </motion.div>
          <div
            className="font-semibold uppercase tracking-widest mt-1"
            style={{ fontSize: size * 0.07, color: 'rgba(148,163,184,0.5)' }}
          >
            / 100
          </div>
        </div>
      </div>

      <div
        className="px-4 py-1.5 rounded-full font-bold uppercase tracking-wider text-xs -mt-4"
        style={{
          background: `${scoreColor}18`,
          border: `1px solid ${scoreColor}35`,
          color: scoreColor,
          letterSpacing: '0.1em',
        }}
      >
        {scoreLabel} Match
      </div>
    </div>
  )
}

// Score bar component
function ScoreBar({ label, score, delay = 0, icon }: { label: string; score: number; delay?: number; icon: string }) {
  const scoreColor =
    score >= 85 ? '#22C55E' :
    score >= 70 ? '#FBBF24' :
    score >= 50 ? '#F97316' : '#EF4444'

  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <span style={{ fontSize: 13 }}>{icon}</span>
          <span className="text-slate-400 text-xs font-medium">{label}</span>
        </div>
        <span className="font-bold text-sm" style={{ color: scoreColor }}>{score}</span>
      </div>
      <div
        className="rounded-full overflow-hidden"
        style={{ height: 5, background: 'rgba(148,163,184,0.08)' }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(90deg, ${scoreColor}88, ${scoreColor})`,
            boxShadow: `0 0 6px ${scoreColor}60`,
          }}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.9, delay: delay / 1000, ease: [0.4, 0, 0.2, 1] }}
        />
      </div>
    </div>
  )
}

// Custom radar tooltip
function RadarTooltip({ active, payload }: { active?: boolean; payload?: Array<{ value: number; name: string }> }) {
  if (!active || !payload?.length) return null
  return (
    <div
      className="glass rounded-xl px-3 py-2"
      style={{ border: '1px solid rgba(34,197,94,0.2)' }}
    >
      <div className="text-accent-500 font-bold text-sm">{payload[0]?.value}</div>
    </div>
  )
}

export default function FitScorePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const job = mockJobs.find((j) => j.id === id)
  const scoreData = mockFitScores[id ?? ''] ?? mockFitScores['job-1']

  const radarData = [
    { subject: 'Skills',      value: scoreData?.dimensions.skills ?? 0 },
    { subject: 'Experience',  value: scoreData?.dimensions.experience ?? 0 },
    { subject: 'Culture',     value: scoreData?.dimensions.culture ?? 0 },
    { subject: 'Salary',      value: scoreData?.dimensions.compensation ?? 0 },
  ]

  if (!job) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: '#0A1628' }}
      >
        <div className="text-center">
          <p className="text-slate-500 mb-4">Job not found.</p>
          <button onClick={() => navigate('/jobs')} className="btn-ghost px-6 py-2 rounded-xl text-sm">
            ← Back to Jobs
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen"
      style={{
        background: 'radial-gradient(ellipse 60% 40% at 30% -5%, rgba(34,197,94,0.05) 0%, transparent 60%), #0A1628',
      }}
    >
      <div className="max-w-screen-lg mx-auto px-6 py-10">

        {/* Back */}
        <button
          onClick={() => navigate('/jobs')}
          className="btn-ghost px-0 text-sm mb-8 flex items-center gap-2"
          style={{ background: 'none', border: 'none' }}
        >
          ← Back to Jobs
        </button>

        {/* Header */}
        <motion.div
          className="mb-10"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div
            className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4"
            style={{
              background: 'rgba(34,197,94,0.1)',
              border: '1px solid rgba(34,197,94,0.2)',
              color: '#22C55E',
              letterSpacing: '0.12em',
            }}
          >
            Fit Analysis
          </div>
          <h1
            className="text-slate-100 font-black mb-2"
            style={{ fontSize: 'clamp(22px, 4vw, 34px)', letterSpacing: '-0.03em' }}
          >
            {job.title}
          </h1>
          <p className="text-slate-500 text-sm">{job.company} · {job.location}</p>
        </motion.div>

        {/* Main grid: score + radar | details */}
        <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">

          {/* Left column */}
          <div className="flex flex-col gap-5">

            {/* Giant arc score */}
            <motion.div
              className="glass rounded-2xl p-8 flex flex-col items-center"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <ScoreArc score={scoreData?.overall ?? 0} size={220} />

              <div className="w-full mt-8">
                <ScoreBar label="Skills Match"  score={scoreData?.dimensions.skills ?? 0}       delay={200} icon="⚡" />
                <ScoreBar label="Experience"    score={scoreData?.dimensions.experience ?? 0}    delay={350} icon="📈" />
                <ScoreBar label="Culture Fit"   score={scoreData?.dimensions.culture ?? 0}       delay={500} icon="✦" />
                <ScoreBar label="Compensation"  score={scoreData?.dimensions.compensation ?? 0}  delay={650} icon="💰" />
              </div>
            </motion.div>

            {/* Radar chart */}
            <motion.div
              className="glass rounded-2xl p-6"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <div
                className="uppercase font-bold text-slate-600 mb-4"
                style={{ fontSize: 10, letterSpacing: '0.12em' }}
              >
                Dimension Radar
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
                  <PolarGrid
                    gridType="polygon"
                    stroke="rgba(148,163,184,0.08)"
                  />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{
                      fill: '#475569',
                      fontSize: 11,
                      fontFamily: 'Inter',
                      fontWeight: 600,
                    }}
                  />
                  <Radar
                    name="Score"
                    dataKey="value"
                    stroke="#22C55E"
                    fill="#22C55E"
                    fillOpacity={0.12}
                    strokeWidth={2}
                    dot={{ fill: '#22C55E', r: 4, strokeWidth: 0 }}
                  />
                  <Tooltip content={<RadarTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-5">

            {/* Gap analysis */}
            <motion.div
              className="glass rounded-2xl p-6"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <SectionLabel>Gap Analysis</SectionLabel>
              <div className="flex flex-col gap-2">
                {scoreData?.matchedSkills.map((skill, i) => (
                  <motion.div
                    key={skill}
                    className="flex items-center gap-3 rounded-xl px-4 py-2.5"
                    style={{
                      background: 'rgba(34,197,94,0.05)',
                      border: '1px solid rgba(34,197,94,0.1)',
                    }}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.04 }}
                  >
                    <span className="text-accent-500 font-black text-xs">✓</span>
                    <span className="text-slate-300 text-sm font-medium flex-1">{skill}</span>
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-md"
                      style={{
                        background: 'rgba(34,197,94,0.1)',
                        color: '#22C55E',
                        fontSize: 10,
                      }}
                    >
                      Matched
                    </span>
                  </motion.div>
                ))}
                {scoreData?.missingSkills.map((skill, i) => (
                  <motion.div
                    key={skill}
                    className="flex items-center gap-3 rounded-xl px-4 py-2.5"
                    style={{
                      background: 'rgba(239,68,68,0.04)',
                      border: '1px solid rgba(239,68,68,0.1)',
                    }}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.04 }}
                  >
                    <span className="text-red-400 font-black text-xs">✗</span>
                    <span className="text-slate-400 text-sm font-medium flex-1">{skill}</span>
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-md"
                      style={{
                        background: 'rgba(239,68,68,0.1)',
                        color: '#EF4444',
                        fontSize: 10,
                      }}
                    >
                      Missing
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* AI Recommendations */}
            <motion.div
              className="glass rounded-2xl p-6"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.35 }}
            >
              <SectionLabel>AI Recommendations</SectionLabel>
              <div className="flex flex-col gap-3">
                {scoreData?.recommendations.map((rec, i) => (
                  <motion.div
                    key={i}
                    className="flex gap-3 rounded-xl px-4 py-3"
                    style={{
                      background: 'rgba(251,191,36,0.04)',
                      border: '1px solid rgba(251,191,36,0.12)',
                    }}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.08 }}
                  >
                    <span className="text-amber-500 text-base shrink-0 mt-0.5">💡</span>
                    <span className="text-slate-400 text-sm leading-relaxed">{rec}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* CTA */}
            <motion.button
              onClick={() => navigate(`/jobs/${id}/tailor`)}
              className="btn-primary animate-pulse-glow py-5 rounded-2xl text-base font-bold flex items-center justify-center gap-3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.5 }}
              whileTap={{ scale: 0.97 }}
            >
              <span>✨</span>
              Tailor My Resume for This Role
              <span>→</span>
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="uppercase font-bold text-slate-600 mb-4"
      style={{ fontSize: 10, letterSpacing: '0.12em' }}
    >
      {children}
    </div>
  )
}
