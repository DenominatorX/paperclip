import { ExternalLink } from 'lucide-react'

export default function AppListRow({ app, onLaunch }) {
  const Icon = app.icon

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors cursor-pointer"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      {/* Icon */}
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: app.color + '18', border: `1px solid ${app.color}30` }}
      >
        <Icon size={16} style={{ color: app.color }} />
      </div>

      {/* Name + description */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm" style={{ color: 'var(--text)', fontFamily: 'Georgia, serif' }}>
            {app.name}
          </span>
          {app.category && (
            <span className="text-xs px-1.5 py-0.5 rounded"
              style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
              {app.category}
            </span>
          )}
          {app.badge && (
            <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold"
              style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--gold-border)' }}>
              {app.badge}
            </span>
          )}
        </div>
        <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
          {app.description}
        </p>
      </div>

      {/* Launch */}
      <button
        onClick={() => onLaunch(app)}
        aria-label={`Launch ${app.name}`}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold flex-shrink-0 transition-colors"
        style={{ color: app.color, background: app.color + '18', border: `1px solid ${app.color}30` }}
        onMouseEnter={e => { e.currentTarget.style.background = app.color + '28'; e.currentTarget.style.borderColor = app.color + '50' }}
        onMouseLeave={e => { e.currentTarget.style.background = app.color + '18'; e.currentTarget.style.borderColor = app.color + '30' }}
      >
        <ExternalLink size={12} />
        Launch
      </button>
    </div>
  )
}
