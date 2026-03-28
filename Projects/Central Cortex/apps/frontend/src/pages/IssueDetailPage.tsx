import { useEffect, useRef, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import type { Issue, Comment } from '../api/client'
import { api } from '../api/client'
import { useAppStore } from '../store/app'

const STATUS_LABELS: Record<Issue['status'], string> = {
  backlog: 'Backlog',
  todo: 'Todo',
  in_progress: 'In Progress',
  in_review: 'In Review',
  done: 'Done',
  blocked: 'Blocked',
  cancelled: 'Cancelled',
}

const PRIORITY_LABELS: Record<Issue['priority'], string> = {
  critical: '▲ Critical',
  high: '● High',
  medium: '◉ Medium',
  low: '○ Low',
}

function formatDateTime(ts: number): string {
  return new Date(ts * 1000).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function IssueDetailPage() {
  const { identifier } = useParams()
  const navigate = useNavigate()
  const [issue, setIssue] = useState<Issue | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const issueAutoScroll = useAppStore((s) => s.issueAutoScroll)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!identifier) return
    const load = async () => {
      try {
        const [iss, comms] = await Promise.all([
          api.getIssue(identifier),
          api.getComments(identifier),
        ])
        setIssue(iss)
        setComments(comms)
      } catch {
        setError('Issue not found.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [identifier])

  useEffect(() => {
    if (!loading && issueAutoScroll && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [loading, issueAutoScroll])

  if (loading) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⟳</div>
        <div className="empty-state-text">Loading issue…</div>
      </div>
    )
  }

  if (error || !issue) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⚠</div>
        <div className="empty-state-text">{error ?? 'Issue not found.'}</div>
        <button className="btn btn-ghost" onClick={() => navigate(-1)} style={{ marginTop: '16px' }}>
          ← Go back
        </button>
      </div>
    )
  }

  const statusCls = {
    backlog: 'badge-backlog',
    todo: 'badge-todo',
    in_progress: 'badge-in-progress',
    in_review: 'badge-in-review',
    done: 'badge-done',
    blocked: 'badge-blocked',
    cancelled: 'badge-backlog',
  }[issue.status]

  return (
    <div className="issue-detail">
      {/* Breadcrumb */}
      <div
        style={{
          fontFamily: 'var(--font-ui)',
          fontSize: '10px',
          color: 'var(--text-muted)',
          marginBottom: '20px',
          letterSpacing: '0.08em',
        }}
      >
        <Link to="/projects" style={{ color: 'inherit' }}>
          Projects
        </Link>{' '}
        /{' '}
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'none',
            border: 'none',
            color: 'inherit',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: 'inherit',
            letterSpacing: 'inherit',
            padding: 0,
          }}
        >
          Board
        </button>{' '}
        / {issue.identifier}
      </div>

      <div className="issue-detail-header">
        <div className="issue-id">{issue.identifier}</div>
        <div className="issue-title">{issue.title}</div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span className={`badge ${statusCls}`}>{STATUS_LABELS[issue.status]}</span>
          <span
            className={`badge priority-${issue.priority}`}
            style={{
              background: 'var(--bg-tertiary)',
              color: 'inherit',
              border: '1px solid var(--border-light)',
            }}
          >
            {PRIORITY_LABELS[issue.priority]}
          </span>
        </div>
      </div>

      <div className="issue-meta">
        <div className="issue-meta-item">
          <div className="issue-meta-label">Status</div>
          <div className="issue-meta-value">{STATUS_LABELS[issue.status]}</div>
        </div>
        <div className="issue-meta-item">
          <div className="issue-meta-label">Priority</div>
          <div className={`issue-meta-value priority-${issue.priority}`}>
            {PRIORITY_LABELS[issue.priority]}
          </div>
        </div>
        <div className="issue-meta-item">
          <div className="issue-meta-label">Assignee</div>
          <div className="issue-meta-value">{issue.assigneeDisplayName ?? 'Unassigned'}</div>
        </div>
        <div className="issue-meta-item">
          <div className="issue-meta-label">Created</div>
          <div className="issue-meta-value">{formatDateTime(issue.createdAt)}</div>
        </div>
        <div className="issue-meta-item">
          <div className="issue-meta-label">Updated</div>
          <div className="issue-meta-value">{formatDateTime(issue.updatedAt)}</div>
        </div>
      </div>

      <div className="issue-description">
        {issue.description || (
          <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No description.</span>
        )}
      </div>

      {/* Comments */}
      <div>
        <div className="section-heading">
          Comments{' '}
          <span
            style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-muted)' }}
          >
            ({comments.length})
          </span>
        </div>
        <div className="comment-thread">
          {comments.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px' }}>
              <div className="empty-state-text">No comments yet.</div>
            </div>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="comment">
                <div className="comment-author">
                  {c.authorName}
                  <span className="comment-time">{formatDateTime(c.createdAt)}</span>
                  <span
                    style={{
                      fontFamily: 'var(--font-ui)',
                      fontSize: '8px',
                      letterSpacing: '0.15em',
                      textTransform: 'uppercase',
                      color: 'var(--text-muted)',
                      background: 'var(--bg-tertiary)',
                      padding: '1px 6px',
                      borderRadius: 'var(--radius-sm)',
                      marginLeft: '8px',
                      fontWeight: 'normal',
                    }}
                  >
                    {c.authorRole}
                  </span>
                </div>
                <div className="comment-body">{c.body}</div>
              </div>
            ))
          )}
        </div>
      </div>
      <div ref={bottomRef} />
    </div>
  )
}
