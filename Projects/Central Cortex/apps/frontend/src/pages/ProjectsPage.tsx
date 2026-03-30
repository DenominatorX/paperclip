import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Project } from '../api/client'
import { api } from '../api/client'
import { Modal } from '../components/common/Modal'

// ─── Create Project Multi-Step Modal ─────────────────────────────────────────

type CreateProjectStep = 'basics' | 'team' | 'pipeline' | 'budget'
const STEPS: { id: CreateProjectStep; label: string; icon: string }[] = [
  { id: 'basics', label: 'Basics', icon: '◎' },
  { id: 'team', label: 'Team', icon: '◉' },
  { id: 'pipeline', label: 'Pipeline', icon: '◆' },
  { id: 'budget', label: 'Budget', icon: '◈' },
]

interface CreateProjectData {
  name: string
  description: string
  visibility: 'private' | 'team' | 'public'
  tier: 'low' | 'medium' | 'high' | 'premium'
  phaseCount: number
  budgetCents: string
}

function StepIndicator({ current }: { current: CreateProjectStep }) {
  const currentIdx = STEPS.findIndex((s) => s.id === current)
  return (
    <div style={{ display: 'flex', gap: '0', marginBottom: '24px' }}>
      {STEPS.map((step, idx) => {
        const done = idx < currentIdx
        const active = idx === currentIdx
        return (
          <div
            key={step.id}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              position: 'relative',
            }}
          >
            {idx > 0 && (
              <div
                style={{
                  position: 'absolute',
                  top: '10px',
                  left: 0,
                  right: '50%',
                  height: '1px',
                  background: done ? 'var(--accent)' : 'var(--border)',
                  transform: 'translateX(-50%)',
                  zIndex: 0,
                }}
              />
            )}
            {idx < STEPS.length - 1 && (
              <div
                style={{
                  position: 'absolute',
                  top: '10px',
                  left: '50%',
                  right: 0,
                  height: '1px',
                  background: done ? 'var(--accent)' : 'var(--border)',
                  zIndex: 0,
                }}
              />
            )}
            <div
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: active ? 'var(--accent)' : done ? 'var(--accent)' : 'var(--bg-tertiary)',
                border: `1px solid ${active || done ? 'var(--accent)' : 'var(--border)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                color: active || done ? '#0a0a0a' : 'var(--text-muted)',
                position: 'relative',
                zIndex: 1,
              }}
            >
              {done ? '✓' : step.icon}
            </div>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: active ? 'var(--accent)' : done ? 'var(--text-secondary)' : 'var(--text-muted)',
              }}
            >
              {step.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function CreateProjectModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [step, setStep] = useState<CreateProjectStep>('basics')
  const [data, setData] = useState<CreateProjectData>({
    name: '',
    description: '',
    visibility: 'private',
    tier: 'medium',
    phaseCount: 7,
    budgetCents: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const update = (patch: Partial<CreateProjectData>) => setData((d) => ({ ...d, ...patch }))

  const stepIdx = STEPS.findIndex((s) => s.id === step)
  const isLast = stepIdx === STEPS.length - 1
  const canProceed = step === 'basics' ? !!data.name.trim() : true

  const handleNext = async () => {
    if (isLast) {
      setSaving(true)
      setError(null)
      try {
        await api.createProject({
          name: data.name.trim(),
          description: data.description.trim(),
          tier: data.tier,
          totalPhases: data.phaseCount,
          budgetCents: data.budgetCents ? parseInt(data.budgetCents) * 100 : undefined,
        })
        onCreated()
        onClose()
      } catch {
        setError('Failed to create project. Please try again.')
        setSaving(false)
      }
    } else {
      setStep(STEPS[stepIdx + 1].id)
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '9px 12px',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-ui)',
    fontSize: '13px',
    outline: 'none',
    boxSizing: 'border-box',
  }

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontFamily: 'var(--font-mono)',
    fontSize: '9px',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginBottom: '6px',
  }

  return (
    <Modal title="New Project" onClose={onClose} width={520}>
      <StepIndicator current={step} />

      {step === 'basics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={labelStyle}>Project Name *</label>
            <input
              type="text"
              value={data.name}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="e.g. Customer Portal v2"
              autoFocus
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Description</label>
            <textarea
              value={data.description}
              onChange={(e) => update({ description: e.target.value })}
              placeholder="What is this project about?"
              rows={3}
              style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.5, fontFamily: 'var(--font-body)' }}
            />
          </div>
          <div>
            <label style={labelStyle}>Visibility</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {(['private', 'team', 'public'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => update({ visibility: v })}
                  style={{
                    flex: 1,
                    padding: '7px 12px',
                    background: data.visibility === v ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
                    border: `1px solid ${data.visibility === v ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius-sm)',
                    color: data.visibility === v ? 'var(--accent)' : 'var(--text-secondary)',
                    fontFamily: 'var(--font-ui)',
                    fontSize: '11px',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 'team' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              padding: '16px',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            <div style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Team members and agent assignments can be configured after project creation from the project settings page. Your agents will be automatically available to work on this project.
            </div>
          </div>
          <div>
            <label style={labelStyle}>Project Owner</label>
            <input
              type="text"
              value="You (current user)"
              readOnly
              style={{ ...inputStyle, opacity: 0.6 }}
            />
          </div>
        </div>
      )}

      {step === 'pipeline' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={labelStyle}>Automation Tier</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[
                { id: 'low', label: 'Low', desc: 'Manual review at each phase gate' },
                { id: 'medium', label: 'Medium', desc: 'Balanced automation, human in the loop' },
                { id: 'high', label: 'High', desc: 'Full automation with auto-gates' },
                { id: 'premium', label: 'Premium', desc: 'Parallel agent execution, fastest delivery' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => update({ tier: t.id as CreateProjectData['tier'] })}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 14px',
                    background: data.tier === t.id ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
                    border: `1px solid ${data.tier === t.id ? 'var(--accent)' : 'var(--border-light)'}`,
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: data.tier === t.id ? 'var(--accent)' : 'var(--border)',
                      flexShrink: 0,
                    }}
                  />
                  <div>
                    <div style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', color: data.tier === t.id ? 'var(--accent)' : 'var(--text-primary)', fontWeight: data.tier === t.id ? 600 : 400 }}>
                      {t.label}
                    </div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: 'var(--text-muted)' }}>
                      {t.desc}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label style={labelStyle}>Number of Phases</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="range"
                min={1}
                max={10}
                value={data.phaseCount}
                onChange={(e) => update({ phaseCount: parseInt(e.target.value) })}
                style={{ flex: 1 }}
              />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--accent)', minWidth: '20px' }}>
                {data.phaseCount}
              </span>
            </div>
          </div>
        </div>
      )}

      {step === 'budget' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={labelStyle}>Monthly Budget (USD)</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-muted)' }}>$</span>
              <input
                type="number"
                value={data.budgetCents}
                onChange={(e) => update({ budgetCents: e.target.value })}
                placeholder="0 = unlimited"
                min={0}
                style={{ ...inputStyle, paddingLeft: '24px' }}
              />
            </div>
            <div style={{ marginTop: '6px', fontFamily: 'var(--font-body)', fontSize: '11px', color: 'var(--text-muted)' }}>
              Leave empty or enter 0 for no limit.
            </div>
          </div>
          <div
            style={{
              padding: '14px 16px',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '10px' }}>
              Project Summary
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {[
                ['Name', data.name || '—'],
                ['Tier', data.tier],
                ['Phases', String(data.phaseCount)],
                ['Budget', data.budgetCents ? `$${data.budgetCents}/mo` : 'Unlimited'],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-ui)', fontSize: '12px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                  <span style={{ color: 'var(--text-primary)', textTransform: 'capitalize' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div style={{ marginTop: '12px', fontFamily: 'var(--font-ui)', fontSize: '12px', color: '#e05520' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
        <button
          type="button"
          onClick={() => stepIdx > 0 ? setStep(STEPS[stepIdx - 1].id) : onClose()}
          className="btn btn-ghost btn-sm"
        >
          {stepIdx > 0 ? '← Back' : 'Cancel'}
        </button>
        <button
          type="button"
          onClick={handleNext}
          disabled={!canProceed || saving}
          className="btn btn-primary btn-sm"
          style={{ opacity: (!canProceed || saving) ? 0.5 : 1 }}
        >
          {saving ? 'Creating…' : isLast ? 'Create Project' : 'Continue →'}
        </button>
      </div>
    </Modal>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)

  const loadProjects = () => {
    api.getProjects().then(setProjects).finally(() => setLoading(false))
  }

  useEffect(() => {
    loadProjects()
  }, [])

  if (loading) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⟳</div>
        <div className="empty-state-text">Loading projects…</div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex-between mb-6">
        <div>
          <div className="page-heading">Projects</div>
          <div className="page-subheading">{projects.length} projects in workspace</div>
        </div>
        <button
          className="btn btn-primary"
          aria-label="Create new project"
          onClick={() => setShowCreate(true)}
        >
          + New Project
        </button>
      </div>

      <div className="grid-3">
        {projects.map((p) => (
          <div key={p.id} className="card">
            <div className="card-header">
              <div className="card-title">{p.name}</div>
              <span
                style={{
                  fontFamily: 'var(--font-ui)',
                  fontSize: '9px',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: p.status === 'active' ? '#4ac864' : 'var(--text-muted)',
                  padding: '2px 8px',
                  background:
                    p.status === 'active' ? 'rgba(74,200,100,0.1)' : 'rgba(255,255,255,0.04)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                {p.status}
              </span>
            </div>
            <div
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
                color: 'var(--text-secondary)',
                marginBottom: '16px',
                lineHeight: 1.6,
              }}
            >
              {p.description}
            </div>

            {/* Phase progress */}
            <div className="card-label">Phase Progress</div>
            <div style={{ marginBottom: '12px' }}>
              <div
                style={{
                  background: 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius-sm)',
                  height: '4px',
                  overflow: 'hidden',
                  marginBottom: '4px',
                }}
              >
                <div
                  style={{
                    background: 'var(--accent)',
                    width: `${Math.round((p.phase / p.totalPhases) * 100)}%`,
                    height: '100%',
                  }}
                />
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '9px',
                  color: 'var(--text-muted)',
                }}
              >
                Phase {p.phase} of {p.totalPhases} ({Math.round((p.phase / p.totalPhases) * 100)}%)
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <Link to={`/projects/${p.id}`} className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                View Board
              </Link>
              <Link to={`/projects/${p.id}/issues`} className="btn btn-ghost btn-sm">
                Issues
              </Link>
            </div>
          </div>
        ))}
      </div>

      {showCreate && (
        <CreateProjectModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setLoading(true)
            loadProjects()
          }}
        />
      )}
    </div>
  )
}
