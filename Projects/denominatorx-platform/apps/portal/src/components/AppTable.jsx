import { ExternalLink } from 'lucide-react'
import { COLUMNS } from './ColumnVisibilityMenu'

function formatDate(str) {
  if (!str) return '—'
  try {
    return new Date(str).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return str
  }
}

export default function AppTable({ apps, columnVisibility, isAdmin, onLaunch }) {
  const visibleCols = COLUMNS.filter(c => columnVisibility[c.key])

  return (
    <div className="rounded-xl overflow-x-auto" style={{ border: '1px solid var(--border)' }}>
      <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
            {visibleCols.map(col => (
              <th
                key={col.key}
                className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}
              >
                {col.label}
              </th>
            ))}
            <th className="px-4 py-3" style={{ width: '80px' }} />
          </tr>
        </thead>
        <tbody>
          {apps.map((app, i) => {
            const Icon = app.icon
            return (
              <tr
                key={app.id}
                style={{
                  borderBottom: i < apps.length - 1 ? '1px solid var(--border)' : 'none',
                  background: 'var(--bg-card)',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-card)'}
              >
                {visibleCols.map(col => (
                  <td key={col.key} className="px-4 py-3" style={{ color: 'var(--text-secondary)', verticalAlign: 'middle' }}>
                    {col.key === 'name' && (
                      <div className="flex items-center gap-2">
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{ background: app.color + '18', border: `1px solid ${app.color}30` }}
                        >
                          <Icon size={13} style={{ color: app.color }} />
                        </div>
                        <span className="font-semibold whitespace-nowrap" style={{ color: 'var(--text)', fontFamily: 'Georgia, serif' }}>
                          {app.name}
                        </span>
                        {app.badge && (
                          <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold"
                            style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--gold-border)' }}>
                            {app.badge}
                          </span>
                        )}
                      </div>
                    )}
                    {col.key === 'category' && (
                      <span className="text-xs px-2 py-0.5 rounded"
                        style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                        {app.category || '—'}
                      </span>
                    )}
                    {col.key === 'description' && (
                      <span className="text-xs" style={{ color: 'var(--text-muted)', display: 'block', maxWidth: '280px' }}>
                        {app.description || '—'}
                      </span>
                    )}
                    {col.key === 'access' && (
                      isAdmin
                        ? <span className="text-xs">{app.access_count != null ? `${app.access_count} users` : '—'}</span>
                        : <span className="text-xs" style={{ color: 'var(--success)' }}>Granted</span>
                    )}
                    {col.key === 'project_id' && (
                      <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                        {app.project_id || '—'}
                      </span>
                    )}
                    {col.key === 'requestor_info' && (
                      <span className="text-xs">{app.requestor_info || '—'}</span>
                    )}
                    {col.key === 'created_at' && (
                      <span className="text-xs whitespace-nowrap">{formatDate(app.created_at)}</span>
                    )}
                    {col.key === 'updated_at' && (
                      <span className="text-xs whitespace-nowrap">{formatDate(app.updated_at)}</span>
                    )}
                  </td>
                ))}
                <td className="px-4 py-3" style={{ verticalAlign: 'middle' }}>
                  <button
                    onClick={() => onLaunch(app)}
                    aria-label={`Launch ${app.name}`}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
                    style={{ color: app.color, background: app.color + '18', border: `1px solid ${app.color}30` }}
                    onMouseEnter={e => { e.currentTarget.style.background = app.color + '28' }}
                    onMouseLeave={e => { e.currentTarget.style.background = app.color + '18' }}
                  >
                    <ExternalLink size={11} />
                    Launch
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
