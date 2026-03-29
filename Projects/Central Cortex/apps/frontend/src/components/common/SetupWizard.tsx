import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type SetupStatus } from '../../api/client'

interface SetupWizardProps {
  onComplete: () => void
}

const STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to Central Cortex',
    subtitle: 'Your AI-powered project intelligence platform.',
  },
  {
    id: 'profile',
    title: 'Your Profile',
    subtitle: 'Set your display name and timezone.',
  },
  {
    id: 'project',
    title: 'Your First Project',
    subtitle: 'Optionally scaffold a project to get started.',
  },
  {
    id: 'tour',
    title: 'Quick Orientation',
    subtitle: 'Key areas of the platform at a glance.',
  },
  {
    id: 'providers',
    title: 'Connect a Provider',
    subtitle: 'Add an API key to power your AI agents.',
  },
]

// Curated timezone list with Intl fallback
function getTimezones(): string[] {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (Intl as any).supportedValuesOf('timeZone') as string[]
  } catch {
    return [
      'America/New_York',
      'America/Chicago',
      'America/Denver',
      'America/Los_Angeles',
      'America/Phoenix',
      'America/Anchorage',
      'Pacific/Honolulu',
      'Europe/London',
      'Europe/Paris',
      'Europe/Berlin',
      'Europe/Moscow',
      'Asia/Dubai',
      'Asia/Kolkata',
      'Asia/Singapore',
      'Asia/Tokyo',
      'Asia/Shanghai',
      'Australia/Sydney',
      'Pacific/Auckland',
      'UTC',
    ]
  }
}

const NAV_ITEMS = [
  { icon: '⬡', label: 'Dashboard', path: '/dashboard' },
  { icon: '◫', label: 'Projects', path: '/projects' },
  { icon: '◈', label: 'DX-Framework', path: '/wizard' },
  { icon: '⬢', label: 'Agents', path: '/agents' },
  { icon: '◉', label: 'Provider Hub', path: '/providers' },
]

function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          style={{
            width: i === current ? '24px' : '6px',
            height: '6px',
            borderRadius: '3px',
            background: i === current ? 'var(--accent)' : i < current ? 'var(--accent-secondary)' : 'var(--border)',
            transition: 'all 0.25s ease',
          }}
        />
      ))}
    </div>
  )
}

export function SetupWizard({ onComplete }: SetupWizardProps) {
  const [step, setStep] = useState(0)
  const [setupStatus, setSetupStatus] = useState<SetupStatus | null>(null)
  const [displayName, setDisplayName] = useState('')
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone)
  const [projectName, setProjectName] = useState('')
  const [skipping, setSkipping] = useState(false)
  const [tzSearch, setTzSearch] = useState('')
  const [tzOpen, setTzOpen] = useState(false)
  const tzRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  // Close timezone dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (tzRef.current && !tzRef.current.contains(e.target as Node)) {
        setTzOpen(false)
        setTzSearch('')
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    api.getSetupStatus().then(setSetupStatus)
  }, [])

  const advanceStep = useCallback(async () => {
    const current = STEPS[step]

    // Mark steps complete as user progresses
    if (current.id === 'profile' && displayName.trim()) {
      await api.completeSetupStep('profile_configured')
    }
    if (current.id === 'providers') {
      await api.skipSetup()
      onComplete()
      return
    }

    setStep((s) => s + 1)
  }, [step, displayName, onComplete])

  const handleSkip = useCallback(async () => {
    setSkipping(true)
    await api.skipSetup()
    onComplete()
  }, [onComplete])

  const handleProviderLink = () => {
    handleSkip()
    navigate('/providers')
  }

  if (!setupStatus) return null

  const currentStep = STEPS[step]
  const isLast = step === STEPS.length - 1

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="First-run setup wizard"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.85)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        style={{
          width: '560px',
          maxWidth: 'calc(100vw - 40px)',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
        }}
      >
        {/* Header bar */}
        <div
          style={{
            padding: '20px 28px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              letterSpacing: '0.12em',
              color: 'var(--accent)',
              textTransform: 'uppercase',
            }}
          >
            SETUP — {step + 1} / {STEPS.length}
          </span>
          <button
            onClick={handleSkip}
            disabled={skipping}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-ui)',
              fontSize: '11px',
              cursor: 'pointer',
              letterSpacing: '0.06em',
              padding: '2px 0',
            }}
            aria-label="Skip setup wizard"
          >
            {skipping ? 'Saving…' : 'Skip setup'}
          </button>
        </div>

        {/* Content area */}
        <div style={{ padding: '24px 28px 28px' }}>
          <h2
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '26px',
              fontWeight: 400,
              color: 'var(--text-primary)',
              marginBottom: '6px',
              lineHeight: 1.2,
            }}
          >
            {currentStep.title}
          </h2>
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '15px',
              color: 'var(--text-secondary)',
              marginBottom: '28px',
            }}
          >
            {currentStep.subtitle}
          </p>

          {/* Step-specific content */}
          {currentStep.id === 'welcome' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[
                { icon: '◈', label: 'DX-Framework', desc: '7-phase AI project pipeline' },
                { icon: '⬢', label: 'Agent Roster', desc: 'Autonomous agents do the work' },
                { icon: '◉', label: 'Provider Hub', desc: 'Connect your LLM API keys' },
                { icon: '◫', label: 'Project Board', desc: 'Kanban tracking per project' },
              ].map((f) => (
                <div
                  key={f.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    padding: '12px 16px',
                    background: 'var(--bg-tertiary)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-light)',
                  }}
                >
                  <span style={{ fontSize: '18px', color: 'var(--accent)', minWidth: '24px' }}>{f.icon}</span>
                  <div>
                    <div style={{ fontFamily: 'var(--font-ui)', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '0.04em' }}>
                      {f.label}
                    </div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {f.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {currentStep.id === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    letterSpacing: '0.1em',
                    color: 'var(--accent)',
                    textTransform: 'uppercase',
                    marginBottom: '8px',
                  }}
                >
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Kevin"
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
              </div>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    letterSpacing: '0.1em',
                    color: 'var(--accent)',
                    textTransform: 'uppercase',
                    marginBottom: '8px',
                  }}
                >
                  Timezone
                </label>
                <div ref={tzRef} style={{ position: 'relative' }}>
                  {/* Trigger button showing selected value */}
                  <button
                    type="button"
                    onClick={() => { setTzOpen((o) => !o); setTzSearch('') }}
                    aria-haspopup="listbox"
                    aria-expanded={tzOpen}
                    aria-label="Select timezone"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-ui)',
                      fontSize: '14px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>{timezone}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>{tzOpen ? '▲' : '▼'}</span>
                  </button>

                  {tzOpen && (
                    <div
                      role="listbox"
                      aria-label="Timezone options"
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 4px)',
                        left: 0,
                        right: 0,
                        zIndex: 100,
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-sm)',
                        boxShadow: 'var(--shadow-lg)',
                        overflow: 'hidden',
                      }}
                    >
                      {/* Search input */}
                      <div style={{ padding: '8px', borderBottom: '1px solid var(--border-light)' }}>
                        <input
                          type="text"
                          autoFocus
                          value={tzSearch}
                          onChange={(e) => setTzSearch(e.target.value)}
                          placeholder="Search timezones…"
                          style={{
                            width: '100%',
                            padding: '7px 10px',
                            background: 'var(--bg-tertiary)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-sm)',
                            color: 'var(--text-primary)',
                            fontFamily: 'var(--font-ui)',
                            fontSize: '13px',
                            outline: 'none',
                          }}
                        />
                      </div>
                      {/* Option list */}
                      <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                        {getTimezones()
                          .filter((tz) => tz.toLowerCase().includes(tzSearch.toLowerCase()))
                          .map((tz) => (
                            <div
                              key={tz}
                              role="option"
                              aria-selected={tz === timezone}
                              onClick={() => { setTimezone(tz); setTzOpen(false); setTzSearch('') }}
                              style={{
                                padding: '8px 14px',
                                fontFamily: 'var(--font-ui)',
                                fontSize: '13px',
                                color: tz === timezone ? 'var(--accent)' : 'var(--text-primary)',
                                background: tz === timezone ? 'var(--bg-tertiary)' : 'transparent',
                                cursor: 'pointer',
                              }}
                              onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'var(--bg-tertiary)' }}
                              onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = tz === timezone ? 'var(--bg-tertiary)' : 'transparent' }}
                            >
                              {tz}
                            </div>
                          ))}
                        {getTimezones().filter((tz) => tz.toLowerCase().includes(tzSearch.toLowerCase())).length === 0 && (
                          <div style={{ padding: '10px 14px', fontFamily: 'var(--font-ui)', fontSize: '13px', color: 'var(--text-muted)' }}>
                            No results
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {currentStep.id === 'providers' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Central Cortex routes AI tasks through your own API keys — you keep full control of which models are used and what gets spent.
              </p>
              <div
                style={{
                  padding: '16px',
                  background: 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '10px', letterSpacing: '0.04em' }}>
                  Supported providers include:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {['OpenAI', 'Anthropic', 'Google Gemini', 'Mistral', 'Groq', 'Cohere', 'Perplexity', 'Together AI'].map((p) => (
                    <span
                      key={p}
                      style={{
                        padding: '3px 10px',
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '10px',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={handleProviderLink}
                style={{
                  alignSelf: 'flex-start',
                  padding: '9px 20px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--accent)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--accent)',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '12px',
                  letterSpacing: '0.06em',
                  cursor: 'pointer',
                }}
              >
                Open Provider Hub →
              </button>
            </div>
          )}

          {currentStep.id === 'project' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Optionally name your first project. You can also create one later from the Projects page.
              </p>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    letterSpacing: '0.1em',
                    color: 'var(--accent)',
                    textTransform: 'uppercase',
                    marginBottom: '8px',
                  }}
                >
                  Project Name (optional)
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. My Platform Build"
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
              </div>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--text-muted)' }}>
                Projects move through the 7-phase DX-Framework pipeline. Each phase produces work that feeds into the next.
              </p>
            </div>
          )}

          {currentStep.id === 'tour' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {NAV_ITEMS.map((item) => (
                <div
                  key={item.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    padding: '10px 14px',
                    background: 'var(--bg-tertiary)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-light)',
                  }}
                >
                  <span style={{ fontSize: '16px', color: 'var(--accent)', minWidth: '22px' }}>{item.icon}</span>
                  <span
                    style={{
                      fontFamily: 'var(--font-ui)',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      letterSpacing: '0.04em',
                      minWidth: '130px',
                    }}
                  >
                    {item.label}
                  </span>
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {item.path}
                  </span>
                </div>
              ))}
              <p
                style={{
                  marginTop: '8px',
                  fontFamily: 'var(--font-body)',
                  fontSize: '13px',
                  color: 'var(--text-muted)',
                  lineHeight: 1.6,
                }}
              >
                You can always access the User Guide via the <strong style={{ color: 'var(--text-secondary)' }}>?</strong> button in the top bar.
              </p>
            </div>
          )}

          {/* Footer */}
          <div
            style={{
              marginTop: '28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <StepDots total={STEPS.length} current={step} />
            <div style={{ display: 'flex', gap: '10px' }}>
              {step > 0 && (
                <button
                  onClick={() => setStep((s) => s - 1)}
                  style={{
                    padding: '9px 20px',
                    background: 'none',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-secondary)',
                    fontFamily: 'var(--font-ui)',
                    fontSize: '12px',
                    letterSpacing: '0.06em',
                    cursor: 'pointer',
                  }}
                  aria-label="Previous step"
                >
                  Back
                </button>
              )}
              <button
                onClick={advanceStep}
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
                  cursor: 'pointer',
                }}
                aria-label={isLast ? 'Finish setup' : 'Continue to next step'}
              >
                {isLast ? 'Get Started' : 'Continue'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
