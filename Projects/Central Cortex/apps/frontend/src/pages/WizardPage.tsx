import { useState } from 'react'

// ─── DX-Framework phase definitions ──────────────────────────────────────────

const PHASES = [
  {
    id: 0,
    name: 'Discovery',
    icon: '◎',
    conversational: 'What are you trying to build, and why?',
    advanced: 'Requirements capture, stakeholder mapping, and problem definition. The Discovery phase establishes the foundational understanding of user needs, business objectives, and technical constraints. Clear acceptance criteria and a shared problem statement are produced here to guide every subsequent phase.',
    outputs: ['Problem statement', 'Stakeholder list', 'Acceptance criteria'],
    outputDetails: {
      'Problem statement': 'A concise, agreed-upon definition of the problem being solved, written for both technical and non-technical audiences.',
      'Stakeholder list': 'All parties who have influence over or interest in the project outcome, including owners, users, and affected teams.',
      'Acceptance criteria': 'Measurable conditions that must be satisfied for the project to be considered complete and signed off.',
    },
    color: '#7c6fa0',
  },
  {
    id: 1,
    name: 'Architecture',
    icon: '◫',
    conversational: 'What should the system look like at a high level?',
    advanced: 'System design, ADR creation, tech stack decisions, and data model definitions. The Architecture phase translates requirements into a blueprint that engineers can build from. Architecture Decision Records (ADRs) capture the rationale behind key choices, ensuring decisions are traceable and revisable as the project evolves.',
    outputs: ['System diagram', 'ADR documents', 'Tech stack brief'],
    outputDetails: {
      'System diagram': 'A visual representation of system components, their boundaries, and how data flows between them.',
      'ADR documents': 'Architecture Decision Records documenting each significant technical choice, its alternatives, and the reasoning for the selected approach.',
      'Tech stack brief': 'A summary of chosen languages, frameworks, databases, and hosting providers with justification for each selection.',
    },
    color: '#4a90a4',
  },
  {
    id: 2,
    name: 'Backend',
    icon: '⚙',
    conversational: 'What data and logic does the app need?',
    advanced: 'API endpoint design, database schema creation, authentication flows, and background worker setup. The Backend phase produces the data layer and business logic that powers the application. Every endpoint is defined with request/response contracts so the frontend and integrations can proceed in parallel without ambiguity.',
    outputs: ['API contract', 'DB migrations', 'Auth flow'],
    outputDetails: {
      'API contract': 'A complete specification of every HTTP endpoint including methods, request bodies, response shapes, and error codes.',
      'DB migrations': 'Version-controlled database schema files that can be applied, rolled back, and audited across all environments.',
      'Auth flow': 'The complete authentication and authorisation sequence including token management, refresh logic, and role-based access rules.',
    },
    color: '#5a9e6f',
  },
  {
    id: 3,
    name: 'Frontend',
    icon: '◈',
    conversational: 'What should users see and do?',
    advanced: 'UI component design, routing configuration, design system application, and client-side state management. The Frontend phase brings the product to life visually. Components are built to be accessible, responsive, and theme-aware, following the established design system to ensure consistency across the entire application.',
    outputs: ['Component library', 'Route map', 'Design tokens'],
    outputDetails: {
      'Component library': 'A catalogue of reusable UI components with their props, states, and visual variants documented for the whole team.',
      'Route map': 'A complete listing of all application routes, their corresponding components, and any authentication or permission guards.',
      'Design tokens': 'Named CSS variables and theme values that encode colour, typography, spacing, and radius decisions across every theme.',
    },
    color: '#d4af37',
  },
  {
    id: 4,
    name: 'Integration',
    icon: '⬡',
    conversational: 'How does the UI connect to the backend?',
    advanced: 'API client wiring, authentication flow binding, error handling patterns, and end-to-end data binding. The Integration phase closes the loop between frontend and backend, ensuring every user action triggers the correct API call and every API response is presented correctly. This phase surfaces mismatches between the API contract and the UI early, before QA.',
    outputs: ['API client', 'End-to-end flows', 'Error states'],
    outputDetails: {
      'API client': 'A typed wrapper around all API endpoints used by the frontend, handling authentication headers, retries, and response normalisation.',
      'End-to-end flows': 'Full user journeys traced from UI interaction through API call to data persistence, validated against real or staging endpoints.',
      'Error states': 'Defined UI presentations for every failure mode — network errors, validation failures, permission denials, and server errors.',
    },
    color: '#c07840',
  },
  {
    id: 5,
    name: 'QA',
    icon: '◉',
    conversational: 'How do we know it works correctly?',
    advanced: 'Test suite construction, phase gate criteria definition, coverage target setting, and regression check automation. The QA phase ensures the product behaves correctly under all expected conditions before deployment. Tests are written at multiple levels — unit, integration, and end-to-end — and gate criteria are established so automated checks can block broken builds from advancing.',
    outputs: ['Test suite', 'Coverage report', 'Phase gate sign-off'],
    outputDetails: {
      'Test suite': 'The full collection of automated tests including unit tests, integration tests, and end-to-end browser tests organised by feature area.',
      'Coverage report': 'A measurement of what percentage of the codebase is exercised by tests, with highlighted gaps that require additional coverage.',
      'Phase gate sign-off': 'A formal record that all gate criteria have been met, authorising the project to advance to the deployment phase.',
    },
    color: '#4060a8',
  },
  {
    id: 6,
    name: 'Deploy',
    icon: '▲',
    conversational: 'How do we ship it to production?',
    advanced: 'CI/CD pipeline configuration, environment variable management, DNS and domain setup, and production monitoring configuration. The Deploy phase takes the validated application and establishes the automated process for shipping it safely to production. A complete runbook is produced so any team member can operate, troubleshoot, and roll back the deployment independently.',
    outputs: ['Deploy manifest', 'CI pipeline', 'Runbook'],
    outputDetails: {
      'Deploy manifest': 'A declarative specification of all infrastructure, environment configuration, and service dependencies required to run the application.',
      'CI pipeline': 'The automated build, test, and deployment workflow triggered on every commit, with gated approvals for production promotion.',
      'Runbook': 'Step-by-step operational procedures for deploying, monitoring, rolling back, and debugging the production application.',
    },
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
type Mode = 'conversational' | 'pipeline'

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

function OutputHoverCard({
  label,
  detail,
  phaseColor,
}: {
  label: string
  detail: string
  phaseColor: string
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      <span
        style={{
          padding: '4px 12px',
          background: 'var(--bg-tertiary)',
          border: `1px solid ${visible ? phaseColor : 'var(--border-light)'}`,
          borderRadius: 'var(--radius-sm)',
          fontFamily: 'var(--font-ui)',
          fontSize: '11px',
          color: visible ? phaseColor : 'var(--text-secondary)',
          cursor: 'default',
          transition: 'all 0.15s',
          display: 'block',
        }}
      >
        {label}
      </span>
      {visible && (
        <div
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 8px)',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '240px',
            padding: '10px 12px',
            background: 'var(--bg-card)',
            border: `1px solid ${phaseColor}40`,
            borderRadius: 'var(--radius-sm)',
            boxShadow: `0 8px 24px rgba(0,0,0,0.5), 0 0 0 1px ${phaseColor}20`,
            zIndex: 10,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '8px',
              color: phaseColor,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              marginBottom: '5px',
            }}
          >
            {label}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '12px',
              color: 'var(--text-secondary)',
              lineHeight: 1.55,
            }}
          >
            {detail}
          </div>
        </div>
      )}
    </div>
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
              lineHeight: 1.65,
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
          Phase Outputs — hover for details
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {phase.outputs.map((o) => (
            <OutputHoverCard
              key={o}
              label={o}
              detail={phase.outputDetails[o as keyof typeof phase.outputDetails] ?? o}
              phaseColor={phase.color}
            />
          ))}
        </div>
      </div>

      {/* Tier selector (pipeline/advanced mode only) */}
      {mode === 'pipeline' && (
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

// ─── Confirmation Screen ──────────────────────────────────────────────────────

function ConfirmationScreen({
  answers,
  onConfirm,
  onBack,
}: {
  answers: Record<string, string>
  onConfirm: () => void
  onBack: () => void
}) {
  const fields = [
    { label: 'Project Name', key: 'projectName' },
    { label: 'Description', key: 'description' },
    { label: 'Target Audience', key: 'audience' },
    { label: 'Core Goal', key: 'coreGoal' },
    { label: 'Tech Notes', key: 'techNotes' },
  ]

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <span style={{ fontSize: '20px', color: 'var(--accent)' }}>◆</span>
        <div>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', color: 'var(--text-primary)' }}>
            Review Your Pipeline Configuration
          </div>
          <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--text-muted)' }}>
            Check your answers before launching the 7-phase pipeline.
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
        {fields.map(({ label, key }) => (
          <div
            key={key}
            style={{
              padding: '12px 14px',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '5px' }}>
              {label}
            </div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.5 }}>
              {answers[key] || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Not provided</span>}
            </div>
          </div>
        ))}
      </div>

      {/* Phase overview */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '10px' }}>
          Pipeline — 7 phases will be configured
        </div>
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          {PHASES.map((p) => (
            <span
              key={p.id}
              style={{
                padding: '3px 10px',
                background: `${p.color}18`,
                border: `1px solid ${p.color}40`,
                borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-mono)',
                fontSize: '9px',
                color: p.color,
                letterSpacing: '0.06em',
              }}
            >
              P{p.id} {p.name}
            </span>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button onClick={onBack} className="btn btn-ghost btn-sm">
          ← Edit Answers
        </button>
        <button
          onClick={onConfirm}
          style={{
            padding: '9px 28px',
            background: 'var(--accent)',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            color: '#0a0a0a',
            fontFamily: 'var(--font-ui)',
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            cursor: 'pointer',
          }}
        >
          Launch Pipeline →
        </button>
      </div>
    </div>
  )
}

function ConversationalMode({ onLaunch }: { onLaunch: (data: Record<string, string>) => void }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [confirming, setConfirming] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const current = CONV_STEPS[step]
  const value = answers[current?.field ?? ''] ?? ''
  const isLast = step === CONV_STEPS.length - 1

  const handleNext = () => {
    if (isLast) {
      setConfirming(true)
    } else {
      setStep((s) => s + 1)
    }
  }

  const handleConfirm = () => {
    setConfirming(false)
    setSubmitted(true)
    onLaunch(answers)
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
          onClick={() => { setSubmitted(false); setConfirming(false); setStep(0); setAnswers({}) }}
          className="btn btn-ghost btn-sm"
        >
          Start over
        </button>
      </div>
    )
  }

  if (confirming) {
    return (
      <ConfirmationScreen
        answers={answers}
        onConfirm={handleConfirm}
        onBack={() => setConfirming(false)}
      />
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
          {isLast ? 'Review & Confirm →' : 'Continue →'}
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
            { id: 'conversational', label: '◎ Conversational', desc: 'Plain language — we configure for you' },
            { id: 'pipeline', label: '◆ Pipeline Configuration', desc: 'Full control over every phase and gate' },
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
            : 'Customize every phase, tier, and gate setting independently.'}
        </span>
      </div>

      {/* Conversational mode */}
      {mode === 'conversational' && (
        <ConversationalMode onLaunch={handleLaunch} />
      )}

      {/* Pipeline Configuration mode — phase timeline + detail */}
      {mode === 'pipeline' && (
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
