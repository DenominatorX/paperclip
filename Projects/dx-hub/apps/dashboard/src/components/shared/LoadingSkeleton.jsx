export function SkeletonCard({ className = '' }) {
  return (
    <div className={`glass-card p-4 animate-pulse ${className}`}>
      <div className="h-3 w-20 bg-white/5 rounded mb-3" />
      <div className="h-7 w-16 bg-white/5 rounded mb-2" />
      <div className="h-2 w-24 bg-white/5 rounded" />
    </div>
  )
}

export function SkeletonChart({ className = '', height = 200 }) {
  return (
    <div className={`glass-card p-4 animate-pulse ${className}`}>
      <div className="h-3 w-32 bg-white/5 rounded mb-4" />
      <div className="rounded bg-white/[0.03]" style={{ height }} />
    </div>
  )
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 py-3 px-4 animate-pulse">
      <div className="w-8 h-8 rounded bg-white/5" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-32 bg-white/5 rounded" />
        <div className="h-2 w-48 bg-white/5 rounded" />
      </div>
      <div className="h-3 w-12 bg-white/5 rounded" />
    </div>
  )
}
