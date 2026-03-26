export default function ScoreRing({
  score,
  maxScore = 100,
  label,
  sublabel,
  color = '#8b5cf6',
  size = 140,
  strokeWidth = 10,
}) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const progress = Math.min(score / maxScore, 1)
  const offset = circumference - progress * circumference
  const center = size / 2

  const qualitative = score >= 85 ? 'Optimal' : score >= 70 ? 'Good' : score >= 50 ? 'Fair' : 'Low'

  return (
    <div className="glass-card p-5 flex flex-col items-center gap-3 hover:bg-surface-elevated transition-all">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Background track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
          />
          {/* Progress arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
            style={{
              filter: `drop-shadow(0 0 8px ${color}50)`,
            }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-txt">{score}</span>
          <span
            className="text-[10px] font-semibold uppercase tracking-wider"
            style={{ color }}
          >
            {qualitative}
          </span>
        </div>
      </div>
      <div className="text-center">
        <div className="text-sm font-semibold text-txt">{label}</div>
        {sublabel && <div className="text-xs text-txt-muted">{sublabel}</div>}
      </div>
    </div>
  )
}
