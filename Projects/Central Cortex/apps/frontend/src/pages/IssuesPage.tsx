import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Issue } from '../api/client'
import { api } from '../api/client'

const STATUS_LABELS: Record<Issue['status'], string> = {
  backlog: 'Backlog',
  todo: 'Todo',
  in_progress: 'In Progress',
  in_review: 'In Review',
  done: 'Done',
  blocked: 'Blocked',
  cancelled: 'Cancelled',
}

const STATUS_CLS: Record<Issue['status'], string> = {
  backlog: 'badge-backlog',
  todo: 'badge-todo',
  in_progress: 'badge-in-progress',
  in_review: 'badge-in-review',
  done: 'badge-done',
  blocked: 'badge-blocked',
  cancelled: 'badge-backlog',
}

const PRIORITY_ICON: Record<Issue['priority'], string> = {
  critical: '▲',
  high: '●',
  medium: '◉',
  low: '○',
}

export function IssuesPage() {
  const navigate = useNavigate()
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getIssues().then(setIssues).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⟳</div>
        <div className="empty-state-text">Loading issues…</div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex-between mb-6">
        <div>
          <div className="page-heading">Issues</div>
          <div className="page-subheading">{issues.length} issues across all projects</div>
        </div>
        <button className="btn btn-primary btn-sm" aria-label="Create new issue">
          + Issue
        </button>
      </div>

      {issues.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">⊟</div>
          <div className="empty-state-text">No issues found</div>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {issues.map((issue, idx) => (
            <div
              key={issue.id}
              onClick={() => navigate(`/issues/${issue.identifier}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/issues/${issue.identifier}`)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 16px',
                borderBottom: idx < issues.length - 1 ? '1px solid var(--border-light)' : 'none',
                cursor: 'pointer',
                transition: 'background var(--transition)',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)' }}
              onMouseLeave={(e) => { e.currentTarget.style.background = '' }}
            >
              <span
                className={`priority-${issue.priority}`}
                title={`Priority: ${issue.priority}`}
                style={{ fontSize: '11px', flexShrink: 0, width: '14px' }}
              >
                {PRIORITY_ICON[issue.priority]}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  color: 'var(--text-muted)',
                  flexShrink: 0,
                  width: '70px',
                }}
              >
                {issue.identifier}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-ui)',
                  fontSize: '13px',
                  color: 'var(--text-primary)',
                  flex: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {issue.title}
              </span>
              <span className={`badge ${STATUS_CLS[issue.status]}`} style={{ flexShrink: 0 }}>
                {STATUS_LABELS[issue.status]}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
