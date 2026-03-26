import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import MiniSparkline from './MiniSparkline'

export default function StatCard({
  label,
  value,
  unit,
  delta,
  deltaLabel,
  color,
  icon: Icon,
  sparklineData,
  className = '',
}) {
  const deltaDir = delta > 0 ? 'up' : delta < 0 ? 'down' : 'neutral'
  const deltaColor = deltaDir === 'up' ? 'text-positive' : deltaDir === 'down' ? 'text-negative' : 'text-txt-muted'
  const DeltaIcon = deltaDir === 'up' ? TrendingUp : deltaDir === 'down' ? TrendingDown : Minus

  return (
    <div className={`glass-card p-4 relative overflow-hidden group hover:bg-surface-elevated transition-all duration-200 ${className}`}>
      {/* Accent line */}
      {color && (
        <div
          className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl"
          style={{ backgroundColor: color }}
        />
      )}

      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            {Icon && (
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: color ? `${color}15` : 'rgba(255,255,255,0.05)' }}
              >
                <Icon size={14} style={{ color: color || '#6b7585' }} />
              </div>
            )}
            <span className="section-title truncate">{label}</span>
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="stat-value">{value}</span>
            {unit && <span className="text-sm text-txt-muted font-medium">{unit}</span>}
          </div>

          {delta !== undefined && (
            <div className={`flex items-center gap-1 mt-1.5 ${deltaColor}`}>
              <DeltaIcon size={12} />
              <span className="text-xs font-medium">
                {delta > 0 ? '+' : ''}{delta}%
              </span>
              {deltaLabel && (
                <span className="text-xs text-txt-muted ml-1">{deltaLabel}</span>
              )}
            </div>
          )}
        </div>

        {/* Sparkline */}
        {sparklineData && sparklineData.length > 0 && (
          <div className="w-20 h-10 opacity-60 group-hover:opacity-100 transition-opacity">
            <MiniSparkline data={sparklineData} color={color || '#6b7585'} />
          </div>
        )}
      </div>
    </div>
  )
}
