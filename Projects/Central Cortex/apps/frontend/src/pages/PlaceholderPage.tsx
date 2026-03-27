interface PlaceholderPageProps {
  title: string
  description?: string
  icon?: string
}

export function PlaceholderPage({
  title,
  description = 'This module is coming soon.',
  icon = '◈',
}: PlaceholderPageProps) {
  return (
    <div>
      <div className="page-heading">{title}</div>
      <div className="page-subheading">{description}</div>
      <div className="empty-state" style={{ marginTop: '60px' }}>
        <div className="empty-state-icon" style={{ fontSize: '48px', color: 'var(--accent)' }}>
          {icon}
        </div>
        <div
          className="empty-state-text"
          style={{ marginTop: '16px', fontFamily: 'var(--font-heading)', fontSize: '16px' }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
            color: 'var(--text-muted)',
            marginTop: '8px',
          }}
        >
          This panel is in the roadmap — Phase 3+
        </div>
      </div>
    </div>
  )
}
