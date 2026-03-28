import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Project, Issue, Agent } from '../api/client'
import { api } from '../api/client'
import { useAuthStore } from '../store/auth'

function StatusBadge({ status }: { status: Issue['status'] }) {
  const cls = {
    backlog: 'badge-backlog',
    todo: 'badge-todo',
    in_progress: 'badge-in-progress',
    in_review: 'badge-in-review',
    done: 'badge-done',
    blocked: 'badge-blocked',
    cancelled: 'badge-backlog',
  }[status]

  const label = {
    backlog: 'Backlog',
    todo: 'Todo',
    in_progress: 'In Progress',
    in_review: 'In Review',
    done: 'Done',
    blocked: 'Blocked',
    cancelled: 'Cancelled',
  }[status]

  return <span className={`badge ${cls}`}>{label}</span>
}

function PriorityDot({ priority }: { priority: Issue['priority'] }) {
  return (
    <span className={`priority-${priority}`} aria-label={`Priority: ${priority}`}>
      {priority === 'critical' ? '▲' : priority === 'high' ? '●' : priority === 'medium' ? '◉' : '○'}
    </span>
  )
}

function formatRelative(ts: number): string {
  const diff = Math.floor(Date.now() / 1000 - ts)
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const [projects, setProjects] = useState<Project[]>([])
  const [issues, setIssues] = useState<Issue[]>([])
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.getProjects(), api.getIssues(), api.getAgents()])
      .then(([p, i, a]) => {
        setProjects(p)
        setIssues(i)
        setAgents(a)
      })
      .finally(() => setLoading(false))
  }, [])

  const activeIssues = issues.filter((i) => i.status === 'in_progress').length
  const blockedIssues = issues.filter((i) => i.status === 'blocked').length
  const doneIssues = issues.filter((i) => i.status === 'done').length
  const runningAgents = agents.filter((a) => a.status === 'running').length

  if (loading) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⟳</div>
        <div className="empty-state-text">Loading dashboard…</div>
      </div>
    )
  }

  return (
    <div>
      <div className="page-heading">
        Good morning, {user?.displayName ?? 'Owner'}
      </div>
      <div className="page-subheading">Central Cortex — Intelligence Platform</div>

      {/* Stat Cards */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Active Issues</div>
          <div className="stat-value accent">{activeIssues}</div>
          <div className="stat-sub">in progress across all projects</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Blocked</div>
          <div className="stat-value" style={{ color: blockedIssues > 0 ? '#e05520' : 'var(--text-primary)' }}>
            {blockedIssues}
          </div>
          <div className="stat-sub">{blockedIssues > 0 ? 'requires attention' : 'no blockers'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed</div>
          <div className="stat-value">{doneIssues}</div>
          <div className="stat-sub">issues shipped</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Agents</div>
          <div className="stat-value accent">{runningAgents}</div>
          <div className="stat-sub">of {agents.length} running</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Projects</div>
          <div className="stat-value">{projects.length}</div>
          <div className="stat-sub">{projects.filter((p) => p.status === 'active').length} active</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Issues</div>
          <div className="stat-value">{issues.length}</div>
          <div className="stat-sub">across all projects</div>
        </div>
      </div>

      <div className="grid-2">
        {/* Active Projects */}
        <div>
          <div className="section-heading">Active Projects</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {projects.map((p) => (
              <Link key={p.id} to={`/projects/${p.id}`} style={{ textDecoration: 'none' }}>
                <div className="card" style={{ cursor: 'pointer', transition: 'all var(--transition)' }}>
                  <div className="card-header">
                    <div className="card-title">{p.name}</div>
                    <span
                      className="badge"
                      style={{
                        background: 'var(--accent-glow)',
                        color: 'var(--accent)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '9px',
                      }}
                    >
                      Phase {p.phase}/{p.totalPhases}
                    </span>
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-body)',
                      fontSize: '13px',
                      color: 'var(--text-secondary)',
                      marginBottom: '14px',
                    }}
                  >
                    {p.description}
                  </div>
                  {/* Phase progress bar */}
                  <div
                    style={{
                      background: 'var(--bg-tertiary)',
                      borderRadius: 'var(--radius-sm)',
                      height: '3px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        background: 'var(--accent)',
                        width: `${Math.round((p.phase / p.totalPhases) * 100)}%`,
                        height: '100%',
                        borderRadius: 'var(--radius-sm)',
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '9px',
                      color: 'var(--text-muted)',
                      marginTop: '6px',
                    }}
                  >
                    {Math.round((p.phase / p.totalPhases) * 100)}% complete
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Issues */}
        <div>
          <div className="flex-between mb-4">
            <div className="section-heading" style={{ marginBottom: 0 }}>
              Recent Issues
            </div>
            <Link to="/projects" className="btn btn-ghost btn-sm">
              View all →
            </Link>
          </div>
          <div className="card" style={{ padding: 0 }}>
            {issues.slice(0, 6).map((issue, idx) => (
              <Link
                key={issue.id}
                to={`/issues/${issue.identifier}`}
                style={{ textDecoration: 'none' }}
              >
                <div
                  style={{
                    padding: '12px 16px',
                    borderBottom:
                      idx < Math.min(issues.length, 6) - 1
                        ? '1px solid var(--border-light)'
                        : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    transition: 'background var(--transition)',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) =>
                    ((e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)')
                  }
                  onMouseLeave={(e) =>
                    ((e.currentTarget as HTMLElement).style.background = 'transparent')
                  }
                >
                  <PriorityDot priority={issue.priority} />
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      color: 'var(--text-muted)',
                      flexShrink: 0,
                    }}
                  >
                    {issue.identifier}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-ui)',
                      fontSize: '12px',
                      color: 'var(--text-primary)',
                      flex: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {issue.title}
                  </span>
                  <StatusBadge status={issue.status} />
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '9px',
                      color: 'var(--text-muted)',
                      flexShrink: 0,
                    }}
                  >
                    {formatRelative(issue.updatedAt)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
