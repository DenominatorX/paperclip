import { useNavigate } from 'react-router-dom'
import type { Job } from '../types'

const SOURCE_COLORS: Record<string, string> = {
  LinkedIn:  '#0A66C2',
  Indeed:    '#2164F3',
  Monster:   '#6600CC',
  Glassdoor: '#0CAA41',
  Direct:    '#64748B',
}

const SOURCE_ICONS: Record<string, string> = {
  LinkedIn: 'in',
  Indeed: 'id',
  Monster: 'mn',
  Glassdoor: 'gd',
  Direct: '→',
}

interface Props {
  job: Job
  index?: number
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

export default function JobCard({ job, index = 0 }: Props) {
  const navigate = useNavigate()
  const scoreColor =
    (job.fitScore ?? 0) >= 85 ? '#22C55E' :
    (job.fitScore ?? 0) >= 70 ? '#F59E0B' :
    (job.fitScore ?? 0) >= 50 ? '#F97316' : '#64748B'

  return (
    <div
      className="animate-fade-in"
      style={{
        animationDelay: `${index * 60}ms`,
        opacity: 0,
        background: 'rgba(30,41,59,0.5)',
        border: '1px solid rgba(148,163,184,0.1)',
        borderRadius: 14,
        padding: '20px 22px',
        cursor: 'pointer',
        transition: 'all 0.18s',
        backdropFilter: 'blur(8px)',
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget
        el.style.borderColor = 'rgba(34,197,94,0.25)'
        el.style.background = 'rgba(30,41,59,0.8)'
        el.style.transform = 'translateY(-1px)'
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget
        el.style.borderColor = 'rgba(148,163,184,0.1)'
        el.style.background = 'rgba(30,41,59,0.5)'
        el.style.transform = 'translateY(0)'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Company logo placeholder */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 9,
                background: `linear-gradient(135deg, ${scoreColor}22, ${scoreColor}44)`,
                border: `1px solid ${scoreColor}33`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                fontWeight: 700,
                color: scoreColor,
                flexShrink: 0,
              }}
            >
              {job.company.charAt(0)}
            </div>
            <div>
              <div style={{ fontSize: 13, color: '#94A3B8', fontWeight: 500 }}>{job.company}</div>
              <div style={{ fontSize: 11, color: '#475569' }}>{timeAgo(job.postedAt)}</div>
            </div>
          </div>

          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#F1F5F9', lineHeight: 1.3 }}>
            {job.title}
          </h3>

          {/* Meta row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            <Chip icon="📍">{job.location}</Chip>
            {job.remote && <Chip icon="🌐" accent>Remote</Chip>}
            <Chip icon="💰">{formatSalary(job.salaryMin)}–{formatSalary(job.salaryMax)}</Chip>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '3px 9px',
                borderRadius: 5,
                background: SOURCE_COLORS[job.source] + '22',
                border: `1px solid ${SOURCE_COLORS[job.source]}44`,
                fontSize: 11,
                fontWeight: 700,
                color: SOURCE_COLORS[job.source],
                textTransform: 'uppercase' as const,
                letterSpacing: '0.5px',
              }}
            >
              {SOURCE_ICONS[job.source]} {job.source}
            </div>
          </div>
        </div>

        {/* Fit Score badge */}
        {job.fitScore !== undefined && (
          <div
            style={{
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              padding: '8px 12px',
              borderRadius: 10,
              background: `${scoreColor}15`,
              border: `1px solid ${scoreColor}30`,
            }}
          >
            <span style={{ fontSize: 22, fontWeight: 800, color: scoreColor, lineHeight: 1 }}>
              {job.fitScore}
            </span>
            <span style={{ fontSize: 10, color: '#64748B', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
              Fit
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <button
          onClick={() => navigate(`/jobs/${job.id}/score`)}
          style={{
            flex: 1,
            padding: '8px 16px',
            borderRadius: 8,
            border: '1px solid rgba(34,197,94,0.3)',
            background: 'rgba(34,197,94,0.08)',
            color: '#22C55E',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(34,197,94,0.18)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(34,197,94,0.08)'
          }}
        >
          Score This →
        </button>
        <button
          onClick={() => navigate(`/jobs/${job.id}/tailor`)}
          style={{
            padding: '8px 14px',
            borderRadius: 8,
            border: '1px solid rgba(148,163,184,0.15)',
            background: 'transparent',
            color: '#94A3B8',
            fontSize: 13,
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(148,163,184,0.3)'
            e.currentTarget.style.color = '#F1F5F9'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(148,163,184,0.15)'
            e.currentTarget.style.color = '#94A3B8'
          }}
        >
          Tailor
        </button>
      </div>
    </div>
  )
}

function Chip({ icon, children, accent }: { icon?: string; children: React.ReactNode; accent?: boolean }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '3px 8px',
        borderRadius: 5,
        background: accent ? 'rgba(34,197,94,0.08)' : 'rgba(148,163,184,0.08)',
        border: `1px solid ${accent ? 'rgba(34,197,94,0.2)' : 'rgba(148,163,184,0.12)'}`,
        fontSize: 12,
        color: accent ? '#22C55E' : '#94A3B8',
        fontWeight: 500,
        whiteSpace: 'nowrap' as const,
      }}
    >
      {icon && <span>{icon}</span>}
      {children}
    </span>
  )
}
