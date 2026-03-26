const variants = {
  default: 'bg-white/10 text-txt-secondary',
  success: 'bg-positive/15 text-positive',
  warning: 'bg-warning/15 text-warning',
  error: 'bg-negative/15 text-negative',
  oura: 'bg-oura-dim text-oura-light',
  omi: 'bg-omi-dim text-omi-light',
  govee: 'bg-govee-dim text-govee-light',
  gold: 'bg-accent-gold-dim text-accent-gold',
}

export default function Badge({ children, variant = 'default', dot, className = '' }) {
  return (
    <span className={`badge ${variants[variant] || variants.default} ${className}`}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}
