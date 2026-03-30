import { useEffect, useState } from 'react'
import type { Agent } from '../api/client'
import { api } from '../api/client'
import { Modal } from '../components/common/Modal'

function formatLastSeen(iso: string | null): string {
  if (!iso) return 'Never'
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (diff < 60) return 'Just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

function BudgetBar({ spent, budget }: { spent: number; budget: number }) {
  if (budget === 0) {
    return (
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-muted)' }}>
        ${(spent / 100).toFixed(2)} spent · unlimited
      </div>
    )
  }
  const pct = Math.min((spent / budget) * 100, 100)
  const color = pct > 80 ? '#e05520' : pct > 60 ? '#d4af37' : '#4ac864'
  return (
    <div>
      <div
        style={{
          background: 'var(--bg-tertiary)',
          borderRadius: 'var(--radius-sm)',
          height: '3px',
          overflow: 'hidden',
          marginBottom: '4px',
        }}
      >
        <div style={{ background: color, width: `${pct}%`, height: '100%' }} />
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-muted)' }}>
        ${(spent / 100).toFixed(2)} / ${(budget / 100).toFixed(2)} monthly
      </div>
    </div>
  )
}

function HireAgentModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('')
  const [role, setRole] = useState<Agent['role']>('engineer')
  const [instructions, setInstructions] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontFamily: 'var(--font-mono)',
    fontSize: '9px',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginBottom: '6px',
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

  if (submitted) {
    return (
      <Modal title="Hire Agent" onClose={onClose}>
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <div style={{ fontSize: '32px', color: 'var(--accent)', marginBottom: '12px' }}>◆</div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', color: 'var(--text-primary)', marginBottom: '8px' }}>
            Hire Request Submitted
          </div>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '20px' }}>
            Your request to hire <strong>{name}</strong> has been submitted for approval. An administrator will review and provision the agent.
          </p>
          <button onClick={onClose} className="btn btn-ghost btn-sm">Close</button>
        </div>
      </Modal>
    )
  }

  return (
    <Modal title="Hire Agent" onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label style={labelStyle}>Agent Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Backend Engineer"
            autoFocus
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Agent['role'])}
            style={inputStyle}
          >
            <option value="engineer">Engineer</option>
            <option value="manager">Manager</option>
            <option value="ceo">CEO</option>
            <option value="member">Member</option>
          </select>
        </div>

        <div>
          <label style={labelStyle}>Instructions / Purpose</label>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Describe what this agent should do and what tasks it will handle…"
            rows={4}
            style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.5, fontFamily: 'var(--font-body)' }}
          />
        </div>

        <div
          style={{
            padding: '12px 14px',
            background: 'var(--bg-tertiary)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-sm)',
          }}
        >
          <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Hiring an agent requires admin approval. The agent will be provisioned with API access and assigned to your workspace once approved.
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
          <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">Cancel</button>
          <button
            type="button"
            disabled={!name.trim()}
            onClick={() => setSubmitted(true)}
            className="btn btn-primary btn-sm"
            style={{ opacity: !name.trim() ? 0.5 : 1 }}
          >
            Submit Request
          </button>
        </div>
      </div>
    </Modal>
  )
}

export function AgentRosterPage() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [showHire, setShowHire] = useState(false)

  useEffect(() => {
    api.getAgents().then(setAgents).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⟳</div>
        <div className="empty-state-text">Loading agents…</div>
      </div>
    )
  }

  const running = agents.filter((a) => a.status === 'running').length
  const idle = agents.filter((a) => a.status === 'idle').length

  return (
    <div>
      <div className="flex-between mb-6">
        <div>
          <div className="page-heading">Agent Roster</div>
          <div className="page-subheading">
            {running} running · {idle} idle · {agents.length} total
          </div>
        </div>
        <button className="btn btn-primary" aria-label="Hire new agent" onClick={() => setShowHire(true)}>
          + Hire Agent
        </button>
      </div>

      <div className="grid-2">
        {agents.map((agent) => (
          <div key={agent.id} className="agent-card">
            <div className="agent-avatar" aria-hidden="true">
              {agent.icon}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '2px',
                }}
              >
                <div className="agent-name">{agent.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span
                    className={`agent-status-dot ${agent.status}`}
                    aria-label={`Status: ${agent.status}`}
                  />
                  <span
                    style={{
                      fontFamily: 'var(--font-ui)',
                      fontSize: '9px',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em',
                    }}
                  >
                    {agent.status}
                  </span>
                </div>
              </div>
              <div className="agent-title">{agent.title}</div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  margin: '8px 0',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '9px',
                  color: 'var(--text-muted)',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-ui)',
                    fontSize: '8px',
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                    padding: '2px 6px',
                    background: 'var(--bg-tertiary)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {agent.role}
                </span>
                <span>Last seen: {formatLastSeen(agent.lastHeartbeatAt)}</span>
              </div>
              <BudgetBar spent={agent.spentMonthlyCents} budget={agent.budgetMonthlyCents} />
            </div>
          </div>
        ))}
      </div>

      {showHire && <HireAgentModal onClose={() => setShowHire(false)} />}
    </div>
  )
}
