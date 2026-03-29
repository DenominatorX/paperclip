import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { Job } from '../types'

const SOURCE_COLORS: Record<string, string> = {
  LinkedIn:  '#0A66C2',
  Indeed:    '#2164F3',
  Monster:   '#6600CC',
  Glassdoor: '#0CAA41',
  Direct:    '#64748B',
}

function formatSalary(n: number): string {
  return n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`
}

function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return '1d ago'
  return `${days}d ago`
}

function getScoreColor(score: number) {
  if (score >= 85) return { text: '#22C55E', bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.25)',  label: 'Excellent' }
  if (score >= 70) return { text: '#FBBF24', bg: 'rgba(251,191,36,0.1)', border: 'rgba(251,191,36,0.25)', label: 'Good' }
  if (score >= 50) return { text: '#F97316', bg: 'rgba(249,115,22,0.1)', border: 'rgba(249,115,22,0.25)', label: 'Fair' }
  return { text: '#EF4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.25)', label: 'Low' }
}

interface Props {
  job: Job
}

export default function JobCard({ job }: Props) {
  const navigate = useNavigate()
  const scoreInfo = job.fitScore !== undefined ? getScoreColor(job.fitScore) : null
  const sourceColor = SOURCE_COLORS[job.source] ?? '#64748B'

  return (
    <motion.div
      className="glass rounded-2xl p-5 cursor-pointer flex flex-col h-full"
      style={{ transition: 'border-color 0.18s, box-shadow 0.18s' }}
      whileHover={{
        y: -3,
        boxShadow: scoreInfo
          ? `0 8px 32px ${scoreInfo.text}20`
          : '0 8px 32px rgba(0,0,0,0.3)',
        borderColor: scoreInfo ? scoreInfo.border : 'rgba(148,163,184,0.2)',
      }}
      whileTap={{ scale: 0.99 }}
      onClick={() => navigate(`/jobs/${job.id}/score`)}
    >
      {/* Top row: company + fit score ring */}
      <div className="flex items-start justify-between gap-3 mb-4">
        {/* Company identity */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Logo placeholder — letter avatar */}
          <div
            className="shrink-0 rounded-xl flex items-center justify-center font-black text-base"
            style={{
              width: 42,
              height: 42,
              background: `linear-gradient(135deg, ${sourceColor}22, ${sourceColor}44)`,
              border: `1px solid ${sourceColor}33`,
              color: sourceColor,
              boxShadow: `0 2px 8px ${sourceColor}20`,
            }}
          >
            {job.company.charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="text-slate-200 font-semibold text-sm truncate">{job.company}</div>
            <div className="text-slate-600 text-xs">{timeAgo(job.postedAt)}</div>
          </div>
        </div>

        {/* Fit score ring */}
        {scoreInfo && job.fitScore !== undefined && (
          <div
            className="shrink-0 flex flex-col items-center justify-center rounded-xl px-3 py-2"
            style={{
              background: scoreInfo.bg,
              border: `1px solid ${scoreInfo.border}`,
              minWidth: 52,
            }}
          >
            <span
              className="font-black leading-none"
              style={{ fontSize: 22, color: scoreInfo.text }}
            >
              {job.fitScore}
            </span>
            <span
              className="font-semibold uppercase"
              style={{ fontSize: 9, color: scoreInfo.text, letterSpacing: '0.06em', marginTop: 2 }}
            >
              Fit
            </span>
          </div>
        )}
      </div>

      {/* Job title */}
      <h3
        className="text-slate-100 font-bold mb-3 leading-snug flex-1"
        style={{ fontSize: 15, letterSpacing: '-0.02em' }}
      >
        {job.title}
      </h3>

      {/* Meta chips */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        <MetaChip>📍 {job.location}</MetaChip>
        {job.remote && <MetaChip accent>🌐 Remote</MetaChip>}
        <MetaChip>
          💰 {formatSalary(job.salaryMin)}–{formatSalary(job.salaryMax)}
        </MetaChip>
        {/* Source badge */}
        <span
          className="inline-flex items-center px-2 py-0.5 rounded-md font-bold uppercase"
          style={{
            fontSize: 9,
            color: sourceColor,
            background: `${sourceColor}18`,
            border: `1px solid ${sourceColor}30`,
            letterSpacing: '0.06em',
          }}
        >
          {job.source}
        </span>
      </div>

      {/* AI match reason (mock) */}
      {scoreInfo && job.fitScore !== undefined && job.fitScore >= 70 && (
        <div
          className="rounded-xl px-3 py-2 mb-4 text-xs text-slate-400 leading-relaxed"
          style={{
            background: 'rgba(34,197,94,0.04)',
            border: '1px solid rgba(34,197,94,0.1)',
          }}
        >
          <span className="text-accent-500 font-semibold">AI: </span>
          Strong skills match · {job.remote ? 'Remote-friendly ' : ''}role aligns with your experience level
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 mt-auto" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => navigate(`/jobs/${job.id}/score`)}
          className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all"
          style={{
            background: 'rgba(34,197,94,0.08)',
            border: '1px solid rgba(34,197,94,0.2)',
            color: '#22C55E',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(34,197,94,0.16)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(34,197,94,0.08)'
          }}
        >
          Score →
        </button>
        <button
          onClick={() => navigate(`/jobs/${job.id}/tailor`)}
          className="py-2 px-3 rounded-xl text-xs font-medium transition-all btn-ghost"
        >
          Tailor
        </button>
      </div>
    </motion.div>
  )
}

function MetaChip({ children, accent }: { children: React.ReactNode; accent?: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium"
      style={{
        background: accent ? 'rgba(34,197,94,0.08)' : 'rgba(148,163,184,0.06)',
        border: `1px solid ${accent ? 'rgba(34,197,94,0.18)' : 'rgba(148,163,184,0.1)'}`,
        color: accent ? '#22C55E' : '#64748B',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  )
}
