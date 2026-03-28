import { useState } from 'react'

// ─── DX-Framework phase definitions ──────────────────────────────────────────

const PHASES = [
  {
    id: 0,
    name: 'Discovery',
    icon: '◎',
    conversational: 'What are you trying to build, and why?',
    advanced: 'Requirements capture, stakeholder mapping, problem definition',
    outputs: ['Problem statement', 'Stakeholder list', 'Acceptance criteria'],
    color: '#7c6fa0',
  },
  {
    id: 1,
    name: 'Architecture',
    icon: '◫',
    conversational: 'What should the system look like at a high level?',
    advanced: 'System design, ADR creation, tech stack decisions, data models',
    outputs: ['System diagram', 'ADR documents', 'Tech stack brief'],
    color: '#4a90a4',
  },
  {
    id: 2,
    name: 'Backend',
    icon: '⚙',
    conversational: 'What data and logic does the app need?',
    advanced: 'API endpoints, database schema, authentication, worker setup',
    outputs: ['API contract', 'DB migrations', 'Auth flow'],
    color: '#5a9e6f',
  },
  {
    id: 3,
    name: 'Frontend',
    icon: '◈',
    conversational: 'What should users see and do?',
    advanced: 'UI components, routing, design system, state management',
    outputs: ['Component library', 'Route map', 'Design tokens'],
    color: '#d4af37',
  },
  {
    id: 4,
    name: 'Integration',
    icon: '⬡',
    conversational: 'How does the UI connect to the backend?',
    advanced: 'API wiring, auth flows, error handling, data binding',
    outputs: ['API client', 'End-to-end flows', 'Error states'],
    color: '#c07840',
  },
  {
    id: 5,
    name: 'QA',
    icon: '◉',
    conversational: 'How do we know it works correctly?',
    advanced: 'Test suites, gate criteria, coverage targets, regression checks',
    outputs: ['Test suite', 'Coverage report', 'Phase gate sign-off'],
    color: '#4060a8',
  },
  {
    id: 6,
    name: 'Deploy',
    icon: '▲',
    conversational: 'How do we ship it to production?',
    advanced: 'CI/CD pipeline, environment config, DNS, monitoring setup',
    outputs: ['Deploy manifest', 'CI pipeline', 'Runbook'],
    color: '#e05520',
  },
]

const TIERS = [
  { id: 'low', label: 'Low', desc: 'Manual review at each gate' },
  { id: 'medium', label: 'Medium', desc: 'Balanced automation' },
  { id: 'high', label: 'High', desc: 'Full automation + auto-gates' },
  { id: 'premium', label: 'Premium', desc: 'Parallel agent execution' },
] as const

type Tier = (typeof TIERS)[number]['id']
type Mode = 'conversational' | 'advanced'

// ─── components ──────────────────────────────────────────────────────────────

function PhaseNode({
  phase,
  active,
  completed,
  onClick,
}: {
  phase: (typeof PHASES)[0]
  active: boolean
  completed: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      aria-label={`Phase ${phase.id}: ${phase.name}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '6px',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: '0',
        flex: 1,
      }}
    >
      <div
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '16px',
          background: active
            ? phase.color
            : completed
            ? 'var(--bg-tertiary)'
            : 'var(--bg-card)',
          border: `2px solid ${active ? phase.color : completed ? phase.color : 'var(--border)'}`,
          color: active ? '#fff' : completed ? phase.color : 'var(--text-muted)',
          transition: 'all 0.2s ease',
          boxShadow: active ? `0 0 12px ${phase.color}44` : 'none',
        }}
      >
        {completed && !active ? '✓' : phase.icon}
      </div>
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '8px',
          letterSpacing: '0.06em',
          color: active ? phase.color : completed ? 'var(--text-secondary)' : 'var(--text-muted)',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        P{phase.id} {phase.name}
      </span>
    </button>
  )
}

function PhaseDetail({
  phase,
  mode,
  tier,
  onTierChange,
}: {
  phase: (typeof PHASES)[0]
  mode: Mode
  tier: Tier
  onTierChange: (t: Tier) => void
}) {
  return (
    <div className="card" style={{ marginTop: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <span style={{ fontSize: '22px', color: phase.color }}>{phase.icon}</span>
            <span
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '22px',
                fontWeight: 400,
                color: 'var(--text-primary)',
              }}
            >
              Phase {phase.id} — {phase.name}
            </span>
          </div>
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '14px',
              color: 'var(--text-secondary)',
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            {mode === 'conversational' ? phase.conversational : phase.advanced}
          </p>
        </div>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '9px',
            padding: '3px 10px',
            background: 'var(--bg-tertiary)',
            border: `1px solid ${phase.color}`,
            borderRadius: 'var(--radius-sm)',
            color: phase.color,
            whiteSpace: 'nowrap',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          P{phase.id}
        </span>
      </div>

      {/* Outputs */}
      <div style={{ marginBottom: '20px' }}>
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '9px',
            letterSpacing: '0.1em',
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            marginBottom: '10px',
          }}
        >
          Phase Outputs
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {phase.outputs.map((o) => (
            <span
              key={o}
              style={{
                padding: '4px 12px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-ui)',
                fontSize: '11px',
                color: 'var(--text-secondary)',
              }}
            >
              {o}
            </span>
          ))}
        </div>
      </div>

      {/* Tier selector (advanced mode only) */}
      {mode === 'advanced' && (
        <div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              letterSpacing: '0.1em',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              marginBottom: '10px',
            }}
          >
            Phase Tier Override
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {TIERS.map((t) => (
              <button
                key={t.id}
                onClick={() => onTierChange(t.id)}
                aria-pressed={tier === t.id}
                style={{
                  padding: '7px 16px',
                  background: tier === t.id ? phase.color : 'var(--bg-tertiary)',
                  border: `1px solid ${tier === t.id ? phase.color : 'var(--border)'}`,
                  borderRadius: 'var(--radius-sm)',
                  color: tier === t.id ? '#fff' : 'var(--text-secondary)',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '11px',
                  letterSpacing: '0.04em',
                  cursor: 'pointer',
                  transition: 'all var(--transition)',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div style={{ marginTop: '8px', fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--text-muted)' }}>
            {TIERS.find((t) => t.id === tier)?.desc}
          </div>
        </div>
      )}

      {/* Phase gate */}
      <div
        style={{
          marginTop: '20px',
          padding: '12px 16px',
          background: 'var(--bg-tertiary)',
          border: '1px solid var(--border-light)',
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <span style={{ color: phase.color, fontSize: '14px' }}>◎</span>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '2px' }}>
            Phase Gate
          </div>
          <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--text-secondary)' }}>
            {mode === 'conversational'
              ? 'The platform will check that all outputs are ready before moving to the next phase.'
              : `All outputs validated, tests passing, and ${tier} tier criteria met before gate clears.`}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── conversational step wizard ───────────────────────────────────────────────

const CONV_STEPS = [
  {
    question: "What's the name of your project?",
    field: 'projectName',
    placeholder: 'e.g. My SaaS Platform',
    type: 'text',
  },
  {
    question: "Describe what you're building in plain language.",
    field: 'description',
    placeholder: 'e.g. A web app that lets users track their fitness goals with AI coaching.',
    type: 'textarea',
  },
  {
    question: 'Who are the main users of this product?',
    field: 'audience',
    placeholder: 'e.g. Fitness enthusiasts aged 18–40 who want personalized guidance.',
    type: 'textarea',
  },
  {
    question: "What's the most important thing this product must do?",
    field: 'coreGoal',
    placeholder: "e.g. Let users log workouts and get AI-generated improvement plans.",
    type: 'text',
  },
  {
    question: 'Do you have any technology preferences or constraints?',
    field: 'techNotes',
    placeholder: 'e.g. Must use React. Backend on Cloudflare. No vendor lock-in.',
    type: 'textarea',
  },
]

function ConversationalMode({ onLaunch }: { onLaunch: (data: Record<string, string>) => void }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)

  const current = CONV_STEPS[step]
  const value = answers[current.field] ?? ''
  const isLast = step === CONV_STEPS.length - 1

  const handleNext = () => {
    if (isLast) {
      setSubmitted(true)
      onLaunch(answers)
    } else {
      setStep((s) => s + 1)
    }
  }

  if (submitted) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px 28px' }}>
        <div style={{ fontSize: '36px', marginBottom: '16px', color: 'var(--accent)' }}>◆</div>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: '22px', color: 'var(--text-primary)', marginBottom: '8px' }}>
          Pipeline Configured
        </div>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '24px' }}>
          Your project "<strong>{answers.projectName}</strong>" has been set up across all 7 phases. Agents will begin Discovery immediately.
        </p>
        <button
          onClick={() => { setSubmitted(false); setStep(0); setAnswers({}) }}
          className="btn btn-ghost btn-sm"
        >
          Start over
        </button>
      </div>
    )
  }

  return (
    <div className="card">
      {/* Progress */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '24px' }}>
        {CONV_STEPS.map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: '3px',
              borderRadius: '2px',
              background: i <= step ? 'var(--accent)' : 'var(--border)',
              transition: 'background 0.2s',
            }}
          />
        ))}
      </div>

      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '9px',
          color: 'var(--text-muted)',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          marginBottom: '10px',
        }}
      >
        Step {step + 1} of {CONV_STEPS.length}
      </div>

      <h3
        style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '20px',
          fontWeight: 400,
          color: 'var(--text-primary)',
          marginBottom: '20px',
          lineHeight: 1.3,
        }}
      >
        {current.question}
      </h3>

      {current.type === 'textarea' ? (
        <textarea
          value={value}
          onChange={(e) => setAnswers((a) => ({ ...a, [current.field]: e.target.value }))}
          placeholder={current.placeholder}
          rows={3}
          autoFocus
          style={{
            width: '100%',
            padding: '10px 14px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
            outline: 'none',
            resize: 'vertical',
            lineHeight: 1.5,
          }}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => setAnswers((a) => ({ ...a, [current.field]: e.target.value }))}
          placeholder={current.placeholder}
          autoFocus
          style={{
            width: '100%',
            padding: '10px 14px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-ui)',
            fontSize: '14px',
            outline: 'none',
          }}
        />
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
        {step > 0 ? (
          <button
            onClick={() => setStep((s) => s - 1)}
            className="btn btn-ghost btn-sm"
            style={{ fontFamily: 'var(--font-ui)' }}
          >
            ← Back
          </button>
        ) : <span />}
        <button
          onClick={handleNext}
          disabled={!value.trim()}
          style={{
            padding: '9px 24px',
            background: 'var(--accent)',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            color: '#0a0a0a',
            fontFamily: 'var(--font-ui)',
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            cursor: value.trim() ? 'pointer' : 'not-allowed',
            opacity: value.trim() ? 1 : 0.4,
          }}
        >
          {isLast ? 'Launch Pipeline →' : 'Continue →'}
        </button>
      </div>
    </div>
  )
}

// ─── main page ───────────────────────────────────────────────────────────────

export function WizardPage() {
  const [mode, setMode] = useState<Mode>('conversational')
  const [activePhase, setActivePhase] = useState(0)
  const [completedPhases, setCompletedPhases] = useState<Set<number>>(new Set())
  const [phaseTiers, setPhaseTiers] = useState<Record<number, Tier>>(
    Object.fromEntries(PHASES.map((p) => [p.id, 'medium']))
  )

  const handleLaunch = (_data: Record<string, string>) => {
    // mark all phases as "configured" in conversational mode
    setCompletedPhases(new Set(PHASES.map((p) => p.id)))
  }

  const handleTierChange = (t: Tier) => {
    setPhaseTiers((prev) => ({ ...prev, [activePhase]: t }))
  }

  const advancePhase = () => {
    setCompletedPhases((prev) => new Set([...prev, activePhase]))
    if (activePhase < PHASES.length - 1) setActivePhase((p) => p + 1)
  }

  const currentPhase = PHASES[activePhase]

  return (
    <div>
      <div className="page-heading">DX-Framework Wizard</div>
      <div className="page-subheading">7-phase AI project pipeline</div>

      {/* Mode toggle */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '28px',
        }}
      >
        <div
          style={{
            display: 'flex',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            overflow: 'hidden',
          }}
          role="group"
          aria-label="Wizard mode"
        >
          {([
            { id: 'conversational', label: '◎ Conversational', desc: 'Plain language' },
            { id: 'advanced', label: '◆ Advanced', desc: 'Full control' },
          ] as const).map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              aria-pressed={mode === m.id}
              style={{
                padding: '8px 20px',
                background: mode === m.id ? 'var(--accent)' : 'transparent',
                border: 'none',
                color: mode === m.id ? '#0a0a0a' : 'var(--text-secondary)',
                fontFamily: 'var(--font-ui)',
                fontSize: '12px',
                fontWeight: mode === m.id ? 700 : 400,
                letterSpacing: '0.05em',
                cursor: 'pointer',
                transition: 'all var(--transition)',
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
        <span style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--text-muted)' }}>
          {mode === 'conversational'
            ? 'Answer plain-language questions — we configure the pipeline for you.'
            : 'Customize every phase, tier, and gate setting.'}
        </span>
      </div>

      {/* Conversational mode */}
      {mode === 'conversational' && (
        <ConversationalMode onLaunch={handleLaunch} />
      )}

      {/* Advanced mode — phase timeline + detail */}
      {mode === 'advanced' && (
        <>
          {/* Phase timeline */}
          <div className="card" style={{ padding: '20px 24px' }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '9px',
                color: 'var(--text-muted)',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                marginBottom: '16px',
              }}
            >
              Pipeline Phases — select to configure
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', position: 'relative' }}>
              {/* connector line */}
              <div
                style={{
                  position: 'absolute',
                  top: '19px',
                  left: '20px',
                  right: '20px',
                  height: '2px',
                  background: 'var(--border)',
                  zIndex: 0,
                }}
              />
              <div style={{ display: 'flex', width: '100%', position: 'relative', zIndex: 1 }}>
                {PHASES.map((phase) => (
                  <PhaseNode
                    key={phase.id}
                    phase={phase}
                    active={activePhase === phase.id}
                    completed={completedPhases.has(phase.id)}
                    onClick={() => setActivePhase(phase.id)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Phase detail */}
          <PhaseDetail
            phase={currentPhase}
            mode={mode}
            tier={phaseTiers[activePhase]}
            onTierChange={handleTierChange}
          />

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', alignItems: 'center' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)' }}>
              {completedPhases.size}/{PHASES.length} phases configured
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              {activePhase > 0 && (
                <button
                  onClick={() => setActivePhase((p) => p - 1)}
                  className="btn btn-ghost btn-sm"
                >
                  ← Previous
                </button>
              )}
              <button
                onClick={advancePhase}
                style={{
                  padding: '9px 24px',
                  background: completedPhases.has(activePhase) ? 'var(--bg-tertiary)' : 'var(--accent)',
                  border: `1px solid ${completedPhases.has(activePhase) ? 'var(--border)' : 'var(--accent)'}`,
                  borderRadius: 'var(--radius-sm)',
                  color: completedPhases.has(activePhase) ? 'var(--text-secondary)' : '#0a0a0a',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                }}
              >
                {completedPhases.has(activePhase)
                  ? activePhase < PHASES.length - 1 ? 'Next Phase →' : 'All Configured ✓'
                  : activePhase < PHASES.length - 1 ? 'Confirm & Next →' : 'Confirm Phase ✓'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
