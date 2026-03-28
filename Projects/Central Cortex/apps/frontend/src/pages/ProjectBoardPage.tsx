import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import type { Issue, Project } from '../api/client'
import { api } from '../api/client'

type Status = Issue['status']

const COLUMNS: { status: Status; label: string }[] = [
  { status: 'backlog', label: 'Backlog' },
  { status: 'todo', label: 'Todo' },
  { status: 'in_progress', label: 'In Progress' },
  { status: 'in_review', label: 'In Review' },
  { status: 'blocked', label: 'Blocked' },
  { status: 'done', label: 'Done' },
]

const PRIORITY_ICON: Record<Issue['priority'], string> = {
  critical: '▲',
  high: '●',
  medium: '◉',
  low: '○',
}

const STATUS_COLOR: Record<Status, string> = {
  backlog: 'var(--text-muted)',
  todo: 'var(--text-secondary)',
  in_progress: 'var(--accent)',
  in_review: '#4a9cd8',
  done: '#4ac864',
  blocked: '#e05520',
  cancelled: 'var(--text-muted)',
}

function formatDate(ts: number): string {
  return new Date(ts * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

interface KanbanCardProps {
  issue: Issue
  onClick: () => void
}

function KanbanCard({ issue, onClick }: KanbanCardProps) {
  return (
    <div
      className="kanban-card"
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={`${issue.identifier}: ${issue.title}`}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
    >
      <div className="kanban-card-id">{issue.identifier}</div>
      <div className="kanban-card-title">{issue.title}</div>
      <div className="kanban-card-footer">
        <span
          className={`priority-${issue.priority}`}
          title={`Priority: ${issue.priority}`}
          aria-label={`Priority ${issue.priority}`}
          style={{ fontSize: '10px' }}
        >
          {PRIORITY_ICON[issue.priority]}{' '}
          <span style={{ fontFamily: 'var(--font-ui)', fontSize: '9px', marginLeft: '2px' }}>
            {issue.priority}
          </span>
        </span>
        {issue.assigneeDisplayName && (
          <span
            style={{
              fontFamily: 'var(--font-ui)',
              fontSize: '9px',
              color: 'var(--text-muted)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: '120px',
            }}
          >
            {issue.assigneeDisplayName}
          </span>
        )}
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '9px',
            color: 'var(--text-muted)',
            flexShrink: 0,
          }}
        >
          {formatDate(issue.updatedAt)}
        </span>
      </div>
    </div>
  )
}

export function ProjectBoardPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState<Project | null>(null)
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      const [allProjects, allIssues] = await Promise.all([
        api.getProjects(),
        api.getIssues(projectId),
      ])
      const proj = projectId ? allProjects.find((p) => p.id === projectId) ?? null : null
      setProject(proj)
      setIssues(allIssues)
      setLoading(false)
    }
    loadData().catch(console.error)
  }, [projectId])

  if (loading) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⟳</div>
        <div className="empty-state-text">Loading board…</div>
      </div>
    )
  }

  const issuesByStatus = (status: Status) => issues.filter((i) => i.status === status)

  return (
    <div>
      <div className="flex-between mb-6">
        <div>
          {project && (
            <div
              style={{
                fontFamily: 'var(--font-ui)',
                fontSize: '9px',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                marginBottom: '4px',
              }}
            >
              <Link to="/projects" style={{ color: 'inherit' }}>
                Projects
              </Link>{' '}
              / {project.name}
            </div>
          )}
          <div className="page-heading" style={{ marginBottom: 0 }}>
            {project ? project.name : 'All Issues'} — Board
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-secondary btn-sm" aria-label="Filter issues">
            ⊟ Filter
          </button>
          <button className="btn btn-primary btn-sm" aria-label="Create new issue">
            + Issue
          </button>
        </div>
      </div>

      <div className="kanban-board" role="region" aria-label="Project board">
        {COLUMNS.map((col) => {
          const colIssues = issuesByStatus(col.status)
          return (
            <div key={col.status} className="kanban-column" aria-label={`${col.label} column`}>
              <div className="kanban-col-header">
                <span
                  className="kanban-col-title"
                  style={{ color: STATUS_COLOR[col.status] }}
                >
                  {col.label}
                </span>
                <span className="kanban-col-count">{colIssues.length}</span>
              </div>
              <div className="kanban-cards">
                {colIssues.length === 0 ? (
                  <div
                    style={{
                      padding: '20px',
                      textAlign: 'center',
                      fontFamily: 'var(--font-ui)',
                      fontSize: '10px',
                      color: 'var(--text-muted)',
                    }}
                  >
                    No issues
                  </div>
                ) : (
                  colIssues.map((issue) => (
                    <KanbanCard
                      key={issue.id}
                      issue={issue}
                      onClick={() => navigate(`/issues/${issue.identifier}`)}
                    />
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
