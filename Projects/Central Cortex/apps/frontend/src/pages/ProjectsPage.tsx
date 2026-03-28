import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Project } from '../api/client'
import { api } from '../api/client'

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getProjects().then(setProjects).finally(() => setLoading(false))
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
        <button className="btn btn-primary" aria-label="Create new project">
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
    </div>
  )
}
