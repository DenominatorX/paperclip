import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Issue } from '../api/client'
import { api } from '../api/client'
import { Modal } from '../components/common/Modal'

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

function CreateIssueModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Issue['priority']>('medium')
  const [status, setStatus] = useState<Issue['status']>('todo')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setSaving(true)
    setError(null)
    try {
      await api.createIssue({ title: title.trim(), description: description.trim(), priority, status })
      onCreated()
      onClose()
    } catch {
      setError('Failed to create issue. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title="Create Issue" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Issue title"
              autoFocus
              required
              style={{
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
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description…"
              rows={3}
              style={{
                width: '100%',
                padding: '9px 12px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
                outline: 'none',
                resize: 'vertical',
                lineHeight: 1.5,
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Issue['priority'])}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '13px',
                  outline: 'none',
                }}
              >
                <option value="critical">▲ Critical</option>
                <option value="high">● High</option>
                <option value="medium">◉ Medium</option>
                <option value="low">○ Low</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Issue['status'])}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '13px',
                  outline: 'none',
                }}
              >
                <option value="backlog">Backlog</option>
                <option value="todo">Todo</option>
                <option value="in_progress">In Progress</option>
              </select>
            </div>
          </div>

          {error && (
            <div style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', color: '#e05520' }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
            <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim() || saving}
              className="btn btn-primary btn-sm"
              style={{ opacity: (!title.trim() || saving) ? 0.5 : 1 }}
            >
              {saving ? 'Creating…' : 'Create Issue'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}

export function IssuesPage() {
  const navigate = useNavigate()
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)

  const loadIssues = () => {
    api.getIssues().then(setIssues).finally(() => setLoading(false))
  }

  useEffect(() => {
    loadIssues()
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
        <button
          className="btn btn-primary btn-sm"
          aria-label="Create new issue"
          onClick={() => setShowCreate(true)}
        >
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

      {showCreate && (
        <CreateIssueModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setLoading(true)
            loadIssues()
          }}
        />
      )}
    </div>
  )
}
