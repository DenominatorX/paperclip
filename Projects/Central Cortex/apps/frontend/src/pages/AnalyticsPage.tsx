import { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import type { Agent, Issue } from '../api/client'
import { api } from '../api/client'

// ─── mock analytics data ─────────────────────────────────────────────────────

const PHASE_EFFICIENCY = [
  { phase: 'P0 Discovery', score: 92, target: 85 },
  { phase: 'P1 Arch', score: 88, target: 85 },
  { phase: 'P2 Backend', score: 76, target: 80 },
  { phase: 'P3 Frontend', score: 84, target: 80 },
  { phase: 'P4 Integrate', score: 79, target: 80 },
  { phase: 'P5 QA', score: 91, target: 85 },
  { phase: 'P6 Deploy', score: 95, target: 90 },
]

const COST_TREND = [
  { day: 'Mar 22', cost: 1.20 },
  { day: 'Mar 23', cost: 2.40 },
  { day: 'Mar 24', cost: 1.80 },
  { day: 'Mar 25', cost: 3.10 },
  { day: 'Mar 26', cost: 2.70 },
  { day: 'Mar 27', cost: 4.20 },
  { day: 'Mar 28', cost: 3.50 },
]

const MODEL_PERF = [
  { model: 'Opus 4.6', tasks: 14, avgMs: 3200, costCents: 890 },
  { model: 'Sonnet 4.6', tasks: 38, avgMs: 1800, costCents: 410 },
  { model: 'Haiku 4.5', tasks: 22, avgMs: 680, costCents: 90 },
]

const COMPLEXITY = [
  { label: 'Low', count: 12, color: '#4caf50' },
  { label: 'Medium', count: 18, color: '#d4af37' },
  { label: 'High', count: 7, color: '#e05520' },
  { label: 'Critical', count: 2, color: '#b71c1c' },
]

// ─── sub-components ──────────────────────────────────────────────────────────

const CHART_TOOLTIP_STYLE = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border)',
  borderRadius: '2px',
  fontFamily: 'var(--font-mono)',
  fontSize: '10px',
  color: 'var(--text-primary)',
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '9px',
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color: 'var(--accent)',
        marginBottom: '16px',
      }}
    >
      {children}
    </div>
  )
}

function MetricCard({ label, value, sub, accent }: { label: string; value: string | number; sub?: string; accent?: boolean }) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className={`stat-value${accent ? ' accent' : ''}`}>{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  )
}

// ─── estimator ───────────────────────────────────────────────────────────────

function CostEstimator() {
  const [phases, setPhases] = useState(7)
  const [tier, setTier] = useState<'low' | 'medium' | 'high' | 'premium'>('medium')

  const TIER_MULTIPLIER = { low: 0.6, medium: 1.0, high: 1.6, premium: 2.4 }
  const BASE_COST_PER_PHASE = 8.50
  const estimate = (phases * BASE_COST_PER_PHASE * TIER_MULTIPLIER[tier]).toFixed(2)

  return (
    <div className="card">
      <SectionHeading>Cost Estimator</SectionHeading>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div>
          <label
            style={{
              display: 'block',
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              marginBottom: '8px',
            }}
          >
            Phases ({phases})
          </label>
          <input
            type="range"
            min={1}
            max={9}
            value={phases}
            onChange={(e) => setPhases(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent)' }}
            aria-label={`Phases: ${phases}`}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-muted)', marginTop: '4px' }}>
            <span>1</span><span>9</span>
          </div>
        </div>

        <div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              marginBottom: '8px',
            }}
          >
            Tier
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {(['low', 'medium', 'high', 'premium'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTier(t)}
                style={{
                  padding: '6px 14px',
                  background: tier === t ? 'var(--accent)' : 'var(--bg-tertiary)',
                  border: `1px solid ${tier === t ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-sm)',
                  color: tier === t ? '#0a0a0a' : 'var(--text-secondary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  transition: 'all var(--transition)',
                }}
                aria-pressed={tier === t}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            padding: '16px 20px',
            background: 'var(--accent-glow)',
            border: '1px solid var(--accent)',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-secondary)', letterSpacing: '0.06em' }}>
            ESTIMATED COST
          </span>
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', color: 'var(--accent)', fontWeight: 400 }}>
            ${estimate}
          </span>
        </div>
        <div style={{ fontFamily: 'var(--font-body)', fontSize: '11px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          Estimate based on {phases} phase{phases !== 1 ? 's' : ''} at {tier} tier · ${BASE_COST_PER_PHASE}/phase base rate · ×{TIER_MULTIPLIER[tier]} multiplier
        </div>
      </div>
    </div>
  )
}

// ─── main page ───────────────────────────────────────────────────────────────

export function AnalyticsPage() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.getAgents(), api.getIssues()])
      .then(([a, i]) => { setAgents(a); setIssues(i) })
      .finally(() => setLoading(false))
  }, [])

  const totalSpentCents = agents.reduce((sum, a) => sum + a.spentMonthlyCents, 0)
  const avgEfficiency = Math.round(PHASE_EFFICIENCY.reduce((s, p) => s + p.score, 0) / PHASE_EFFICIENCY.length)
  const completedIssues = issues.filter((i) => i.status === 'done').length
  const totalIssues = issues.length

  if (loading) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⟳</div>
        <div className="empty-state-text">Loading analytics…</div>
      </div>
    )
  }

  return (
    <div>
      <div className="page-heading">Analytics</div>
      <div className="page-subheading">Efficiency scores, model performance, cost tracking</div>

      {/* Top metrics */}
      <div className="stat-grid">
        <MetricCard label="Avg Efficiency" value={`${avgEfficiency}%`} sub="across all phases" accent />
        <MetricCard label="Monthly Spend" value={`$${(totalSpentCents / 100).toFixed(2)}`} sub="all agents" />
        <MetricCard label="Completion Rate" value={`${totalIssues ? Math.round((completedIssues / totalIssues) * 100) : 0}%`} sub={`${completedIssues}/${totalIssues} issues`} accent />
        <MetricCard label="Active Agents" value={agents.filter((a) => a.status === 'running').length} sub="running this session" />
      </div>

      {/* Charts row 1 */}
      <div className="grid-2">
        {/* Phase Efficiency */}
        <div className="card">
          <SectionHeading>Phase Efficiency Scores</SectionHeading>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={PHASE_EFFICIENCY} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
              <XAxis dataKey="phase" tick={{ fontFamily: 'var(--font-mono)', fontSize: 8, fill: 'var(--text-muted)' }} />
              <YAxis domain={[60, 100]} tick={{ fontFamily: 'var(--font-mono)', fontSize: 9, fill: 'var(--text-muted)' }} />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
              <Bar dataKey="score" fill="var(--accent)" name="Score" radius={[2, 2, 0, 0]} />
              <Bar dataKey="target" fill="var(--border)" name="Target" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Daily Cost Trend */}
        <div className="card">
          <SectionHeading>Daily Cost Trend (USD)</SectionHeading>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={COST_TREND} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
              <XAxis dataKey="day" tick={{ fontFamily: 'var(--font-mono)', fontSize: 8, fill: 'var(--text-muted)' }} />
              <YAxis tick={{ fontFamily: 'var(--font-mono)', fontSize: 9, fill: 'var(--text-muted)' }} />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(v: number) => [`$${v.toFixed(2)}`, 'Cost']} />
              <Line type="monotone" dataKey="cost" stroke="var(--accent)" strokeWidth={2} dot={{ fill: 'var(--accent)', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid-2">
        {/* Model Performance Table */}
        <div className="card">
          <SectionHeading>Model Performance</SectionHeading>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 60px 80px 70px',
                padding: '0 0 10px',
                fontFamily: 'var(--font-mono)',
                fontSize: '9px',
                letterSpacing: '0.08em',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <span>Model</span>
              <span style={{ textAlign: 'right' }}>Tasks</span>
              <span style={{ textAlign: 'right' }}>Avg Latency</span>
              <span style={{ textAlign: 'right' }}>Cost</span>
            </div>
            {MODEL_PERF.map((m) => (
              <div
                key={m.model}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 60px 80px 70px',
                  padding: '10px 0',
                  borderBottom: '1px solid var(--border-light)',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '13px',
                  color: 'var(--text-primary)',
                }}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}>{m.model}</span>
                <span style={{ textAlign: 'right', color: 'var(--text-secondary)' }}>{m.tasks}</span>
                <span style={{ textAlign: 'right', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                  {m.avgMs >= 1000 ? `${(m.avgMs / 1000).toFixed(1)}s` : `${m.avgMs}ms`}
                </span>
                <span style={{ textAlign: 'right', color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                  ${(m.costCents / 100).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Complexity Distribution */}
        <div className="card">
          <SectionHeading>Issue Complexity</SectionHeading>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
            {COMPLEXITY.map((c) => {
              const total = COMPLEXITY.reduce((s, x) => s + x.count, 0)
              const pct = Math.round((c.count / total) * 100)
              return (
                <div key={c.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                    <span style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', color: 'var(--text-primary)' }}>
                      {c.label}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)' }}>
                      {c.count} · {pct}%
                    </span>
                  </div>
                  <div
                    style={{
                      background: 'var(--bg-tertiary)',
                      borderRadius: 'var(--radius-sm)',
                      height: '4px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        background: c.color,
                        width: `${pct}%`,
                        height: '100%',
                        borderRadius: 'var(--radius-sm)',
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          {/* Agent spend breakdown */}
          <div style={{ marginTop: '24px' }}>
            <SectionHeading>Agent Spend (This Month)</SectionHeading>
            {agents.map((a) => (
              <div
                key={a.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '7px 0',
                  borderBottom: '1px solid var(--border-light)',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '12px',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>{a.icon}</span>
                  <span style={{ color: 'var(--text-primary)' }}>{a.name}</span>
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent)' }}>
                  ${(a.spentMonthlyCents / 100).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Estimator */}
      <CostEstimator />
    </div>
  )
}
