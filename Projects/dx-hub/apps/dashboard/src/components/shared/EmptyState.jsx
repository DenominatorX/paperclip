import { Link } from 'react-router-dom'

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  color,
}) {
  return (
    <div className="glass-card p-12 flex flex-col items-center text-center">
      {Icon && (
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
          style={{ backgroundColor: color ? `${color}15` : 'rgba(255,255,255,0.05)' }}
        >
          <Icon size={28} style={{ color: color || '#6b7585' }} />
        </div>
      )}
      <h3 className="text-lg font-semibold text-txt mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-txt-muted max-w-md mb-4">{description}</p>
      )}
      {actionLabel && (
        actionTo ? (
          <Link to={actionTo} className="btn-accent">{actionLabel}</Link>
        ) : (
          <button onClick={onAction} className="btn-accent">{actionLabel}</button>
        )
      )}
    </div>
  )
}
