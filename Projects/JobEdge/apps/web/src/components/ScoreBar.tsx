import { useEffect, useRef, useState } from 'react'

interface Props {
  label: string
  score: number
  delay?: number
}

export default function ScoreBar({ label, score, delay = 0 }: Props) {
  const [width, setWidth] = useState(0)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const color =
    score >= 85 ? '#22C55E' :
    score >= 70 ? '#F59E0B' :
    score >= 50 ? '#F97316' : '#EF4444'

  useEffect(() => {
    timeoutRef.current = setTimeout(() => setWidth(score), delay)
    return () => clearTimeout(timeoutRef.current)
  }, [score, delay])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 14, color: '#94A3B8', fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: 14, fontWeight: 700, color }}>{score}</span>
      </div>
      <div
        style={{
          height: 6,
          background: 'rgba(148,163,184,0.1)',
          borderRadius: 3,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${width}%`,
            background: `linear-gradient(90deg, ${color}88, ${color})`,
            borderRadius: 3,
            transition: 'width 0.9s cubic-bezier(0.4,0,0.2,1)',
          }}
        />
      </div>
    </div>
  )
}
