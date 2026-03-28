import { NavLink, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import type { Project } from '../../api/mock'
import { api } from '../../api/client'

const MAIN_NAV = [
  { to: '/dashboard', icon: '◈', label: 'Dashboard' },
  { to: '/issues', icon: '⊟', label: 'Issues' },
  { to: '/goals', icon: '◎', label: 'Goals' },
  { to: '/projects', icon: '⬡', label: 'Projects' },
  { to: '/agents', icon: '◉', label: 'Agent Roster' },
  { to: '/wizard', icon: '◆', label: 'DX-Framework' },
  { to: '/providers', icon: '⬢', label: 'Provider Hub' },
  { to: '/analytics', icon: '▲', label: 'Analytics' },
  { to: '/guide', icon: '○', label: 'User Guide' },
]

const OWNER_NAV = [
  { to: '/admin', icon: '◐', label: 'Admin Panel' },
  { to: '/settings', icon: '◌', label: 'Settings' },
]

export function Sidebar() {
  const [projects, setProjects] = useState<Project[]>([])
  const { projectId } = useParams()

  useEffect(() => {
    api.getProjects().then(setProjects).catch(console.error)
  }, [])

  return (
    <aside className="sidebar" role="navigation" aria-label="Main navigation">
      <div className="sidebar-header">
        <div className="sidebar-title">Workspace</div>
        <div className="sidebar-subtitle">Central Cortex</div>
      </div>

      <div className="nav-section">
        <div className="nav-section-label">Navigation</div>
        {MAIN_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true" style={{ fontSize: '12px' }}>
              {item.icon}
            </span>
            {item.label}
          </NavLink>
        ))}
      </div>

      {projects.length > 0 && (
        <div className="nav-section">
          <div className="nav-section-label">Projects</div>
          {projects.map((p) => (
            <div key={p.id}>
              <NavLink
                to={`/projects/${p.id}`}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <span aria-hidden="true" style={{ fontSize: '12px' }}>
                  ▸
                </span>
                <span
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    flex: 1,
                  }}
                >
                  {p.name}
                </span>
                <span className="nav-item-badge">
                  {p.phase}/{p.totalPhases}
                </span>
              </NavLink>
              {projectId === p.id && (
                <>
                  <NavLink to={`/projects/${p.id}/board`} className="nav-sub-item">
                    Board
                  </NavLink>
                  <NavLink to={`/projects/${p.id}/issues`} className="nav-sub-item">
                    Issues
                  </NavLink>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="nav-section">
        <div className="nav-section-label">Owner</div>
        {OWNER_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true" style={{ fontSize: '12px' }}>
              {item.icon}
            </span>
            {item.label}
          </NavLink>
        ))}
      </div>

      <div style={{ flex: 1 }} />
      <div
        style={{
          padding: '12px 20px',
          borderTop: '1px solid var(--border-light)',
          fontFamily: 'var(--font-mono)',
          fontSize: '9px',
          color: 'var(--text-muted)',
          letterSpacing: '0.05em',
        }}
      >
        v0.1.0 · Phase 2
      </div>
    </aside>
  )
}
