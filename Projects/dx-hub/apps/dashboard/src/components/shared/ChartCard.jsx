import { useState } from 'react'

const defaultRanges = ['7D', '14D', '30D', '90D']

export default function ChartCard({
  title,
  subtitle,
  children,
  timeRanges = defaultRanges,
  onRangeChange,
  defaultRange = '7D',
  actions,
  className = '',
  fullWidth = false,
}) {
  const [activeRange, setActiveRange] = useState(defaultRange)

  const handleRange = (range) => {
    setActiveRange(range)
    onRangeChange?.(range)
  }

  return (
    <div className={`glass-card overflow-hidden ${fullWidth ? 'col-span-full' : ''} ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <div>
          <h3 className="text-sm font-semibold text-txt">{title}</h3>
          {subtitle && <p className="text-xs text-txt-muted mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {timeRanges.length > 0 && (
            <div className="flex bg-surface rounded-lg p-0.5 border border-surface-border">
              {timeRanges.map((range) => (
                <button
                  key={range}
                  onClick={() => handleRange(range)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                    activeRange === range
                      ? 'bg-white/10 text-txt'
                      : 'text-txt-muted hover:text-txt-secondary'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          )}
          {actions}
        </div>
      </div>

      {/* Chart area */}
      <div className="px-4 pb-4">
        {children}
      </div>
    </div>
  )
}
