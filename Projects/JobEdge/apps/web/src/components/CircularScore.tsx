import { useEffect, useRef, useState } from 'react'

interface Props {
  score: number
  size?: number
  strokeWidth?: number
  label?: string
}

export default function CircularScore({ score, size = 160, strokeWidth = 12, label = 'Fit Score' }: Props) {
  const [displayed, setDisplayed] = useState(0)
  const animRef = useRef<number>(0)

  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (displayed / 100) * circumference

  const color =
    score >= 85 ? '#22C55E' :
    score >= 70 ? '#F59E0B' :
    score >= 50 ? '#F97316' : '#EF4444'

  useEffect(() => {
    let start: number | null = null
    const duration = 1200

    const tick = (ts: number) => {
      if (!start) start = ts
      const elapsed = ts - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayed(Math.round(eased * score))
      if (progress < 1) {
        animRef.current = requestAnimationFrame(tick)
      }
    }
    animRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(animRef.current)
  }, [score])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          {/* Track */}
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none"
            stroke="rgba(148,163,184,0.12)"
            strokeWidth={strokeWidth}
          />
          {/* Progress */}
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.03s linear, stroke 0.3s' }}
          />
        </svg>
        {/* Center text */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: size / 4, fontWeight: 800, color, lineHeight: 1 }}>
            {displayed}
          </span>
          <span style={{ fontSize: size / 11, color: '#64748B', fontWeight: 500, marginTop: 2 }}>
            /100
          </span>
        </div>
      </div>
      <span style={{ fontSize: 13, color: '#94A3B8', fontWeight: 500 }}>{label}</span>
    </div>
  )
}
