import { useEffect, useState } from 'react'
import { withAuth, getCompanyIdFromToken } from '../api/client'

interface Goal {
  id: string
  title: string
  description: string | null
  level: 'company' | 'project' | 'team'
  status: 'active' | 'completed' | 'paused' | 'cancelled'
  parentId: string | null
  ownerAgentId: string | null
  createdAt: string
  updatedAt: string
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  active: { label: 'Active', color: '#4ac864', bg: 'rgba(74,200,100,0.1)', icon: '●' },
  completed: { label: 'Completed', color: '#d4af37', bg: 'rgba(212,175,55,0.1)', icon: '◆' },
  paused: { label: 'Paused', color: '#6b6b6b', bg: 'rgba(107,107,107,0.1)', icon: '◎' },
  cancelled: { label: 'Cancelled', color: '#e05520', bg: 'rgba(224,85,32,0.1)', icon: '✕' },
}

const LEVEL_CONFIG: Record<string, { label: string; icon: string; color: string }> = {
  company: { label: 'Company', icon: '◈', color: '#d4af37' },
  project: { label: 'Project', icon: '◫', color: '#4a90a4' },
  team: { label: 'Team', icon: '◉', color: '#7c6fa0' },
}

function GoalCard({ goal, isChild }: { goal: Goal; isChild?: boolean }) {
  const status = STATUS_CONFIG[goal.status] ?? STATUS_CONFIG.active
  const level = LEVEL_CONFIG[goal.level] ?? LEVEL_CONFIG.company

  return (
    <div
      className="card"
      style={{
        marginLeft: isChild ? '24px' : undefined,
        borderLeft: isChild ? `2px solid var(--border)` : undefined,
        borderRadius: isChild ? '0 var(--radius) var(--radius) 0' : undefined,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
            {/* Level badge */}
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '8px',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: level.color,
                background: `${level.color}18`,
                border: `1px solid ${level.color}30`,
                borderRadius: 'var(--radius-sm)',
                padding: '2px 6px',
              }}
            >
              {level.icon} {level.label}
            </span>
            {/* Status badge */}
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '8px',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: status.color,
                background: status.bg,
                border: `1px solid ${status.color}30`,
                borderRadius: 'var(--radius-sm)',
                padding: '2px 6px',
              }}
            >
              {status.icon} {status.label}
            </span>
          </div>
          <div
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '16px',
              fontWeight: 400,
              color: 'var(--text-primary)',
              lineHeight: 1.4,
              marginBottom: goal.description ? '8px' : 0,
            }}
          >
            {goal.title}
          </div>
          {goal.description && (
            <div
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
              }}
            >
              {goal.description}
            </div>
          )}
        </div>
      </div>
      <div
        style={{
          marginTop: '12px',
          fontFamily: 'var(--font-mono)',
          fontSize: '9px',
          color: 'var(--text-muted)',
        }}
      >
        Updated {new Date(goal.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
      </div>
    </div>
  )
}

export function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const cid = getCompanyIdFromToken()
        const res = await withAuth(`/api/companies/${cid}/goals`)
        if (!res.ok) throw new Error('Failed to load goals')
        const data = await res.json() as Goal[]
        setGoals(Array.isArray(data) ? data : [])
      } catch {
        setError('Could not load goals.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⟳</div>
        <div className="empty-state-text">Loading goals…</div>
      </div>
    )
  }

  const rootGoals = goals.filter((g) => !g.parentId)
  const childGoals = goals.filter((g) => g.parentId)

  const active = goals.filter((g) => g.status === 'active').length
  const completed = goals.filter((g) => g.status === 'completed').length

  return (
    <div>
      <div className="flex-between mb-6">
        <div>
          <div className="page-heading">Goals</div>
          <div className="page-subheading">
            {active} active · {completed} completed · {goals.length} total
          </div>
        </div>
      </div>

      {error ? (
        <div className="empty-state">
          <div className="empty-state-icon">⚠</div>
          <div className="empty-state-text">{error}</div>
        </div>
      ) : goals.length === 0 ? (
        <div className="empty-state" style={{ marginTop: '48px' }}>
          <div className="empty-state-icon">◎</div>
          <div className="empty-state-text">No goals defined</div>
          <div
            style={{
              fontFamily: 'var(--font-ui)',
              fontSize: '12px',
              color: 'var(--text-muted)',
              marginTop: '8px',
            }}
          >
            Goals will appear here once configured by your team.
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {rootGoals.map((goal) => (
            <div key={goal.id}>
              <GoalCard goal={goal} />
              {childGoals
                .filter((c) => c.parentId === goal.id)
                .map((child) => (
                  <div key={child.id} style={{ marginTop: '8px' }}>
                    <GoalCard goal={child} isChild />
                  </div>
                ))}
            </div>
          ))}
          {/* Orphaned children (parentId not in root list) */}
          {childGoals
            .filter((c) => !rootGoals.find((r) => r.id === c.parentId))
            .map((goal) => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
        </div>
      )}
    </div>
  )
}
