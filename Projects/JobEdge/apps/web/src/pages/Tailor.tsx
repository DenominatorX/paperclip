import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { mockTailoredResumes } from '../mocks/scores'
import { mockJobs } from '../mocks/jobs'
import type { DiffChange, AtsKeyword } from '../types'

export default function TailorPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const job = mockJobs.find((j) => j.id === id)
  const resume = mockTailoredResumes[id ?? ''] ?? mockTailoredResumes['job-1']

  const [copied, setCopied] = useState(false)
  const [activeView, setActiveView] = useState<'split' | 'tailored' | 'original'>('split')

  if (!job) {
    return (
      <div style={pageStyle}>
        <div style={{ textAlign: 'center', padding: '80px 24px', color: '#64748B' }}>
          <p>Job not found.</p>
          <button onClick={() => navigate('/jobs')} style={backButtonStyle}>← Back to Jobs</button>
        </div>
      </div>
    )
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(resume.tailored)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const blob = new Blob([resume.tailored], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `resume-tailored-${job.company.toLowerCase().replace(/\s+/g, '-')}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const foundKeywords = resume.atsKeywords.filter((k) => k.found)
  const missingKeywords = resume.atsKeywords.filter((k) => !k.found)
  const atsScore = Math.round((foundKeywords.length / resume.atsKeywords.length) * 100)

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '36px 24px' }}>

        {/* Back + Header */}
        <button onClick={() => navigate(`/jobs/${id}/score`)} style={backButtonStyle}>
          ← Back to Score
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 20, marginBottom: 28, gap: 16 }}>
          <div>
            <div style={badgeStyle}>Resume Tailor</div>
            <h1 style={{ margin: '10px 0 4px', fontSize: 26, fontWeight: 800, letterSpacing: '-0.4px' }}>
              {job.title} @ {job.company}
            </h1>
            <p style={{ margin: 0, color: '#64748B', fontSize: 14 }}>
              {resume.changes.filter((c) => c.type !== 'unchanged').length} changes applied · {resume.atsKeywords.length} ATS keywords analyzed
            </p>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            <button onClick={handleCopy} style={actionButtonStyle('secondary')}>
              {copied ? '✓ Copied!' : '⎘ Copy'}
            </button>
            <button onClick={handleDownload} style={actionButtonStyle('primary')}>
              ↓ Download
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
          <StatCard
            label="ATS Score"
            value={`${atsScore}%`}
            sub={`${foundKeywords.length}/${resume.atsKeywords.length} keywords matched`}
            color={atsScore >= 75 ? '#22C55E' : atsScore >= 50 ? '#F59E0B' : '#EF4444'}
          />
          <StatCard
            label="Changes Made"
            value={String(resume.changes.filter((c) => c.type !== 'unchanged').length)}
            sub="Lines added or rewritten"
            color="#818CF8"
          />
          <StatCard
            label="Keywords Missing"
            value={String(missingKeywords.length)}
            sub={missingKeywords.slice(0, 2).map((k) => k.keyword).join(', ') + (missingKeywords.length > 2 ? '…' : '')}
            color="#F97316"
          />
        </div>

        {/* View toggle */}
        <div style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(148,163,184,0.1)', borderRadius: 10, padding: 4, width: 'fit-content' }}>
          {(['split', 'original', 'tailored'] as const).map((view) => (
            <button
              key={view}
              onClick={() => setActiveView(view)}
              style={{
                padding: '7px 18px',
                borderRadius: 7,
                border: 'none',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 600,
                transition: 'all 0.15s',
                background: activeView === view ? 'rgba(34,197,94,0.15)' : 'transparent',
                color: activeView === view ? '#22C55E' : '#64748B',
              }}
            >
              {view === 'split' ? '⊟ Split' : view === 'original' ? 'Original' : '✨ Tailored'}
            </button>
          ))}
        </div>

        {/* Main content area */}
        <div style={{ display: 'grid', gridTemplateColumns: activeView === 'split' ? '1fr 1fr' : '1fr auto', gap: 16, alignItems: 'start' }}>

          {/* Left panel — Original (shown in split/original) */}
          {(activeView === 'split' || activeView === 'original') && (
            <div>
              <PanelHeader label="Original Resume" color="#64748B" />
              <div style={textPanelStyle}>
                <pre style={preStyle}>{resume.original}</pre>
              </div>
            </div>
          )}

          {/* Right panel — Tailored (shown in split/tailored) */}
          {(activeView === 'split' || activeView === 'tailored') && (
            <div>
              <PanelHeader label="Tailored Resume" color="#22C55E" badge="AI Optimized" />
              <div style={{ ...textPanelStyle, borderColor: 'rgba(34,197,94,0.15)' }}>
                <DiffView changes={resume.changes} />
              </div>
            </div>
          )}

          {/* Sidebar — ATS Keywords (only in tailored single view, or always on right in split) */}
          {activeView === 'tailored' && (
            <div style={{ width: 300 }}>
              <AtsPanel keywords={resume.atsKeywords} />
            </div>
          )}
        </div>

        {/* ATS Keywords panel below in split/original view */}
        {activeView !== 'tailored' && (
          <div style={{ marginTop: 20 }}>
            <AtsPanel keywords={resume.atsKeywords} horizontal />
          </div>
        )}
      </div>
    </div>
  )
}

function DiffView({ changes }: { changes: DiffChange[] }) {
  return (
    <div style={{ fontFamily: "'SF Mono', 'JetBrains Mono', Consolas, monospace", fontSize: 13, lineHeight: 1.7 }}>
      {changes.map((change, i) => {
        const bg =
          change.type === 'added' ? 'rgba(34,197,94,0.08)' :
          change.type === 'removed' ? 'rgba(239,68,68,0.06)' :
          'transparent'
        const color =
          change.type === 'added' ? '#86EFAC' :
          change.type === 'removed' ? '#FCA5A5' :
          '#CBD5E1'
        const prefix =
          change.type === 'added' ? '+' :
          change.type === 'removed' ? '−' :
          ' '
        const prefixColor =
          change.type === 'added' ? '#22C55E' :
          change.type === 'removed' ? '#EF4444' :
          '#475569'

        return (
          <div
            key={i}
            style={{
              display: 'flex',
              gap: 10,
              padding: '1px 0',
              background: bg,
              borderRadius: 3,
              textDecoration: change.type === 'removed' ? 'line-through' : 'none',
              opacity: change.type === 'removed' ? 0.6 : 1,
            }}
          >
            <span style={{ color: prefixColor, userSelect: 'none', width: 12, flexShrink: 0, fontWeight: 700 }}>
              {prefix}
            </span>
            <span style={{ color, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              {change.content}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function AtsPanel({ keywords, horizontal }: { keywords: AtsKeyword[]; horizontal?: boolean }) {
  return (
    <div
      style={{
        background: 'rgba(30,41,59,0.5)',
        border: '1px solid rgba(148,163,184,0.1)',
        borderRadius: 12,
        padding: 18,
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 14 }}>
        ATS Keywords
      </div>
      <div style={horizontal ? { display: 'flex', flexWrap: 'wrap', gap: 8 } : { display: 'flex', flexDirection: 'column', gap: 8 }}>
        {keywords.map((kw) => (
          <div
            key={kw.keyword}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: horizontal ? '5px 10px' : '8px 12px',
              borderRadius: 8,
              background: kw.found ? 'rgba(34,197,94,0.06)' : 'rgba(239,68,68,0.05)',
              border: `1px solid ${kw.found ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.12)'}`,
            }}
          >
            <span style={{ fontSize: 13, color: kw.found ? '#22C55E' : '#EF4444', fontWeight: 700, width: 14, flexShrink: 0 }}>
              {kw.found ? '✓' : '✗'}
            </span>
            <span style={{ fontSize: 13, color: kw.found ? '#86EFAC' : '#FCA5A5', fontWeight: 500, flex: 1 }}>
              {kw.keyword}
            </span>
            {kw.found && kw.frequency > 0 && (
              <span
                style={{
                  fontSize: 11,
                  color: '#22C55E',
                  background: 'rgba(34,197,94,0.1)',
                  padding: '1px 6px',
                  borderRadius: 4,
                  fontWeight: 600,
                }}
              >
                ×{kw.frequency}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function PanelHeader({ label, color, badge }: { label: string; color: string; badge?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
      <span style={{ fontSize: 13, fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
        {label}
      </span>
      {badge && (
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            color: '#22C55E',
            background: 'rgba(34,197,94,0.1)',
            border: '1px solid rgba(34,197,94,0.2)',
            padding: '2px 7px',
            borderRadius: 4,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}
        >
          {badge}
        </span>
      )}
    </div>
  )
}

function StatCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div
      style={{
        background: 'rgba(30,41,59,0.5)',
        border: '1px solid rgba(148,163,184,0.1)',
        borderRadius: 12,
        padding: '16px 18px',
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ fontSize: 26, fontWeight: 800, color, lineHeight: 1, marginBottom: 4 }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: '#475569' }}>{sub}</div>
    </div>
  )
}

// Shared styles
const pageStyle: React.CSSProperties = {
  minHeight: 'calc(100vh - 60px)',
  background: 'radial-gradient(ellipse at 70% 0%, rgba(129,140,248,0.05) 0%, transparent 50%), #0F172A',
}

const backButtonStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: '#64748B',
  fontSize: 14,
  cursor: 'pointer',
  padding: 0,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
}

const badgeStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '4px 12px',
  borderRadius: 20,
  background: 'rgba(129,140,248,0.1)',
  border: '1px solid rgba(129,140,248,0.25)',
  fontSize: 12,
  fontWeight: 600,
  color: '#818CF8',
  textTransform: 'uppercase',
  letterSpacing: '0.8px',
}

const textPanelStyle: React.CSSProperties = {
  background: 'rgba(15,23,42,0.7)',
  border: '1px solid rgba(148,163,184,0.1)',
  borderRadius: 12,
  padding: '20px 22px',
  minHeight: 480,
  maxHeight: 640,
  overflowY: 'auto',
}

const preStyle: React.CSSProperties = {
  margin: 0,
  fontFamily: "'SF Mono', 'JetBrains Mono', Consolas, monospace",
  fontSize: 13,
  lineHeight: 1.7,
  color: '#94A3B8',
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
}

const actionButtonStyle = (variant: 'primary' | 'secondary'): React.CSSProperties => ({
  padding: '9px 18px',
  borderRadius: 9,
  border: variant === 'primary' ? 'none' : '1px solid rgba(148,163,184,0.2)',
  background: variant === 'primary' ? 'linear-gradient(135deg, #22C55E, #16A34A)' : 'transparent',
  color: variant === 'primary' ? '#fff' : '#94A3B8',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'all 0.15s',
})
