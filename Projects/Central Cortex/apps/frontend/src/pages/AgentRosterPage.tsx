import { useEffect, useState } from 'react'
import type { Agent } from '../api/client'
import { api } from '../api/client'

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

export function AgentRosterPage() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)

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
        <button className="btn btn-primary" aria-label="Hire new agent">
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
    </div>
  )
}
