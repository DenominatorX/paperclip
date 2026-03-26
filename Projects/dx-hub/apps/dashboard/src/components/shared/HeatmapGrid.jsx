const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function HeatmapGrid({
  data = [],
  weeks = 12,
  color = '#8b5cf6',
  label = 'Activity',
  showLegend = true,
}) {
  // data is a flat array of values, one per day, most recent last
  const totalCells = weeks * 7
  const padded = Array(Math.max(0, totalCells - data.length)).fill(0).concat(data)
  const maxVal = Math.max(...padded, 1)

  const getOpacity = (val) => {
    if (val === 0) return 0.05
    return 0.15 + (val / maxVal) * 0.85
  }

  return (
    <div className="glass-card p-4">
      <div className="text-xs font-semibold text-txt mb-3">{label}</div>
      <div className="flex gap-1">
        {/* Day labels */}
        <div className="flex flex-col gap-1 mr-1">
          {DAYS.map((d, i) => (
            <div key={d} className="h-3 flex items-center">
              {i % 2 === 0 && (
                <span className="text-[9px] text-txt-muted w-6">{d}</span>
              )}
            </div>
          ))}
        </div>
        {/* Grid */}
        {Array.from({ length: weeks }).map((_, w) => (
          <div key={w} className="flex flex-col gap-1">
            {Array.from({ length: 7 }).map((_, d) => {
              const idx = w * 7 + d
              const val = padded[idx] || 0
              return (
                <div
                  key={d}
                  className="w-3 h-3 rounded-sm transition-all hover:scale-125"
                  style={{ backgroundColor: color, opacity: getOpacity(val) }}
                  title={`Value: ${val}`}
                />
              )
            })}
          </div>
        ))}
      </div>
      {showLegend && (
        <div className="flex items-center gap-1 mt-2 justify-end">
          <span className="text-[9px] text-txt-muted">Less</span>
          {[0.1, 0.3, 0.5, 0.7, 1].map((op) => (
            <div
              key={op}
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: color, opacity: op }}
            />
          ))}
          <span className="text-[9px] text-txt-muted">More</span>
        </div>
      )}
    </div>
  )
}
