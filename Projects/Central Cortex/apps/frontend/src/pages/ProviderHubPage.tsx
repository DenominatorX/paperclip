import { useState, useCallback } from 'react'
import { useAIConfigStore, PROVIDER_META, type ProviderMeta, type ProviderStatus } from '../store/aiconfig'

// ─── Status Badge ─────────────────────────────────────────────────────────────

function HealthBadge({ status }: { status: ProviderStatus }) {
  const config: Record<ProviderStatus, { label: string; color: string; bg: string }> = {
    unconfigured: { label: 'Not Configured', color: '#6b6b6b', bg: 'rgba(107,107,107,0.12)' },
    configured: { label: 'Configured', color: '#d4af37', bg: 'rgba(212,175,55,0.12)' },
    testing: { label: 'Testing…', color: '#5b8fb9', bg: 'rgba(91,143,185,0.12)' },
    healthy: { label: 'Healthy', color: '#4caf6e', bg: 'rgba(76,175,110,0.12)' },
    error: { label: 'Error', color: '#e05520', bg: 'rgba(224,85,32,0.12)' },
  }
  const c = config[status]
  return (
    <span
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '9px',
        fontWeight: 600,
        letterSpacing: '0.08em',
        color: c.color,
        background: c.bg,
        border: `1px solid ${c.color}30`,
        borderRadius: 'var(--radius-sm)',
        padding: '2px 6px',
        textTransform: 'uppercase',
      }}
    >
      {status === 'healthy' && '● '}
      {status === 'testing' && '○ '}
      {status === 'error' && '✕ '}
      {c.label}
    </span>
  )
}

// ─── Key Input Modal ───────────────────────────────────────────────────────────

interface KeyModalProps {
  provider: ProviderMeta
  currentKey: string
  onSave: (key: string) => void
  onClear: () => void
  onClose: () => void
}

function KeyModal({ provider, currentKey, onSave, onClear, onClose }: KeyModalProps) {
  const [value, setValue] = useState(currentKey ? '••••••••••••••••' : '')
  const [isEditing, setIsEditing] = useState(!currentKey)
  const [showRaw, setShowRaw] = useState(false)
  const [rawValue, setRawValue] = useState('')

  const handleEdit = () => {
    setIsEditing(true)
    setValue('')
    setRawValue('')
  }

  const handleSave = () => {
    const key = showRaw ? rawValue : value
    if (key && key !== '••••••••••••••••') {
      onSave(key)
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="key-modal-title"
    >
      <div
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          padding: '28px',
          width: '480px',
          maxWidth: '90vw',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <span style={{ fontSize: '20px', color: 'var(--accent)' }}>{provider.icon}</span>
          <div>
            <div
              id="key-modal-title"
              style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', color: 'var(--text-primary)' }}
            >
              {provider.name}
            </div>
            <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
              {provider.isLocal ? 'Local endpoint — no API key required' : 'Enter your API key to enable this provider'}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              marginLeft: 'auto',
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '18px',
              padding: '0 4px',
            }}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Key field */}
        {!provider.isLocal && (
          <div style={{ marginBottom: '20px' }}>
            <label
              htmlFor="api-key-input"
              style={{ display: 'block', fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '8px', letterSpacing: '0.06em', textTransform: 'uppercase' }}
            >
              API Key
            </label>
            {!isEditing && currentKey ? (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <div
                  style={{
                    flex: 1,
                    fontFamily: 'var(--font-mono)',
                    fontSize: '13px',
                    color: 'var(--text-secondary)',
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '10px 14px',
                  }}
                >
                  ••••••••••••••••
                </div>
                <button className="btn btn-secondary btn-sm" onClick={handleEdit}>
                  Replace
                </button>
              </div>
            ) : (
              <div style={{ position: 'relative' }}>
                <input
                  id="api-key-input"
                  type={showRaw ? 'text' : 'password'}
                  value={showRaw ? rawValue : value}
                  onChange={(e) => showRaw ? setRawValue(e.target.value) : setValue(e.target.value)}
                  placeholder={provider.keyPlaceholder}
                  className="form-input"
                  style={{ width: '100%', paddingRight: '48px', fontFamily: 'var(--font-mono)', fontSize: '12px' }}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowRaw(!showRaw)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: '12px',
                  }}
                  aria-label={showRaw ? 'Hide key' : 'Show key'}
                >
                  {showRaw ? '◎' : '○'}
                </button>
              </div>
            )}
            {provider.keyPrefix && (
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', color: 'var(--text-muted)', marginTop: '6px' }}>
                Keys typically start with <code style={{ color: 'var(--accent)', background: 'var(--accent-glow)', padding: '1px 4px', borderRadius: '2px' }}>{provider.keyPrefix}</code>
              </div>
            )}
          </div>
        )}

        {/* Docs link */}
        <div
          style={{
            fontFamily: 'var(--font-ui)',
            fontSize: '11px',
            color: 'var(--text-muted)',
            marginBottom: '20px',
            padding: '10px 14px',
            background: 'var(--bg-tertiary)',
            borderRadius: 'var(--radius-sm)',
            borderLeft: '2px solid var(--accent)',
          }}
        >
          {provider.selfCorrectionNotes}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          {currentKey && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={onClear}
              style={{ color: '#e05520', marginRight: 'auto' }}
            >
              Remove Key
            </button>
          )}
          <button className="btn btn-secondary btn-sm" onClick={onClose}>
            Cancel
          </button>
          {!provider.isLocal && (
            <button
              className="btn btn-primary btn-sm"
              onClick={handleSave}
              disabled={!isEditing && !!currentKey}
            >
              Save Key
            </button>
          )}
          {provider.isLocal && (
            <button className="btn btn-primary btn-sm" onClick={onClose}>
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Model Selector Panel ─────────────────────────────────────────────────────

interface ModelSelectorProps {
  provider: ProviderMeta
  availableModels: string[]
  selectedModel: string | null
  onSelect: (model: string) => void
}

function ModelSelector({ provider, availableModels, selectedModel, onSelect }: ModelSelectorProps) {
  const models = availableModels.length > 0 ? availableModels : provider.defaultModels

  return (
    <div>
      <div
        style={{
          fontFamily: 'var(--font-ui)',
          fontSize: '10px',
          color: 'var(--text-muted)',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          marginBottom: '8px',
        }}
      >
        Model
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {models.map((model) => (
          <button
            key={model}
            onClick={() => onSelect(model)}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              padding: '4px 10px',
              borderRadius: 'var(--radius-sm)',
              border: `1px solid ${selectedModel === model ? 'var(--accent)' : 'var(--border-light)'}`,
              background: selectedModel === model ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
              color: selectedModel === model ? 'var(--accent)' : 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'all var(--transition)',
            }}
            aria-pressed={selectedModel === model}
          >
            {model}
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Self-Correction Card ─────────────────────────────────────────────────────

function SelfCorrectionCard({ provider }: { provider: ProviderMeta }) {
  const phases = Object.entries(provider.phaseRecommendations)

  return (
    <div
      style={{
        marginTop: '14px',
        padding: '12px 14px',
        background: 'var(--bg-primary)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-sm)',
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-ui)',
          fontSize: '10px',
          color: 'var(--text-muted)',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          marginBottom: '10px',
        }}
      >
        Phase Recommendations
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {phases.map(([phase, model]) => (
          <div key={phase} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '9px',
                color: 'var(--accent)',
                background: 'var(--accent-glow)',
                padding: '2px 6px',
                borderRadius: '2px',
                textTransform: 'uppercase',
                minWidth: '44px',
              }}
            >
              {phase}
            </span>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: 'var(--text-secondary)',
              }}
            >
              {model}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Provider Card ────────────────────────────────────────────────────────────

interface ProviderCardProps {
  meta: ProviderMeta
  onConfigure: () => void
  onTest: () => void
}

function ProviderCard({ meta, onConfigure, onTest }: ProviderCardProps) {
  const config = useAIConfigStore((s) => s.configs[meta.id])
  const selectModel = useAIConfigStore((s) => s.selectModel)
  const [expanded, setExpanded] = useState(false)

  const status = config?.health?.status ?? 'unconfigured'
  const hasKey = !!config?.keyValue || meta.isLocal
  const responseTime = config?.health?.responseTimeMs
  const errorMsg = config?.health?.errorMessage

  return (
    <div
      className="card"
      style={{
        borderLeft: hasKey ? '2px solid var(--accent)' : '2px solid var(--border-light)',
        transition: 'all var(--transition)',
      }}
    >
      {/* Card header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: expanded ? '16px' : 0 }}>
        <div
          style={{
            width: '36px',
            height: '36px',
            background: hasKey ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
            border: `1px solid ${hasKey ? 'var(--accent)' : 'var(--border-light)'}`,
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px',
            color: hasKey ? 'var(--accent)' : 'var(--text-muted)',
            flexShrink: 0,
          }}
          aria-hidden="true"
        >
          {meta.icon}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <div
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '15px',
                color: 'var(--text-primary)',
              }}
            >
              {meta.name}
            </div>
            {meta.isLocal && (
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '8px',
                  color: 'var(--text-muted)',
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '1px 5px',
                  textTransform: 'uppercase',
                }}
              >
                LOCAL
              </span>
            )}
            {meta.supportsOAuth && (
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '8px',
                  color: '#4caf6e',
                  background: 'rgba(76,175,110,0.08)',
                  border: '1px solid rgba(76,175,110,0.2)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '1px 5px',
                  textTransform: 'uppercase',
                }}
              >
                OAuth
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
            <HealthBadge status={status} />
            {responseTime && (
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '9px',
                  color: 'var(--text-muted)',
                }}
              >
                {responseTime}ms
              </span>
            )}
            {config?.availableModels?.length > 0 && (
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '9px',
                  color: 'var(--text-muted)',
                }}
              >
                {config.availableModels.length} model{config.availableModels.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          {errorMsg && (
            <div
              style={{
                fontFamily: 'var(--font-ui)',
                fontSize: '11px',
                color: '#e05520',
                marginTop: '6px',
              }}
            >
              {errorMsg}
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          {hasKey && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={onTest}
              disabled={status === 'testing'}
              aria-label={`Test ${meta.name} connection`}
            >
              {status === 'testing' ? '…' : 'Test'}
            </button>
          )}
          <button
            className="btn btn-secondary btn-sm"
            onClick={onConfigure}
            aria-label={`Configure ${meta.name}`}
          >
            {hasKey ? 'Edit' : 'Configure'}
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            aria-label={expanded ? 'Collapse details' : 'Expand details'}
            style={{ padding: '0 8px' }}
          >
            {expanded ? '▲' : '▼'}
          </button>
        </div>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div
          style={{
            borderTop: '1px solid var(--border-light)',
            paddingTop: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <ModelSelector
            provider={meta}
            availableModels={config?.availableModels ?? []}
            selectedModel={config?.selectedModel ?? null}
            onSelect={(model) => selectModel(meta.id, model)}
          />
          <SelfCorrectionCard provider={meta} />
        </div>
      )}
    </div>
  )
}

// ─── Health Overview Bar ──────────────────────────────────────────────────────

function HealthOverviewBar() {
  const configs = useAIConfigStore((s) => s.configs)

  const counts = Object.values(configs).reduce(
    (acc, c) => {
      acc[c.health.status] = (acc[c.health.status] ?? 0) + 1
      return acc
    },
    {} as Record<string, number>
  )

  const healthy = counts['healthy'] ?? 0
  const configured = counts['configured'] ?? 0
  const errored = counts['error'] ?? 0
  const unconfigured = counts['unconfigured'] ?? 0

  return (
    <div
      style={{
        display: 'flex',
        gap: '20px',
        padding: '14px 20px',
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-md)',
        marginBottom: '24px',
        flexWrap: 'wrap',
      }}
    >
      {[
        { label: 'Healthy', value: healthy, color: '#4caf6e' },
        { label: 'Configured', value: configured, color: '#d4af37' },
        { label: 'Error', value: errored, color: '#e05520' },
        { label: 'Unconfigured', value: unconfigured, color: '#6b6b6b' },
      ].map(({ label, value, color }) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: color, display: 'inline-block' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color, fontWeight: 600 }}>{value}</span>
          <span style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--text-muted)' }}>{label}</span>
        </div>
      ))}
      <div style={{ marginLeft: 'auto', fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--text-muted)' }}>
        {healthy + configured} of {PROVIDER_META.length} providers ready
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function ProviderHubPage() {
  const [configureId, setConfigureId] = useState<string | null>(null)
  const { configs, setKey, clearKey, setStatus, setHealth } = useAIConfigStore()

  const handleTest = useCallback(
    async (providerId: string) => {
      const meta = PROVIDER_META.find((p) => p.id === providerId)
      if (!meta) return

      setStatus(providerId, 'testing')
      const start = Date.now()

      try {
        // Simulate a health check ping — in production this calls the CC backend
        // which proxies to the provider and validates the key
        await new Promise((res) => setTimeout(res, 600 + Math.random() * 800))

        const elapsed = Date.now() - start
        const isHealthy = Math.random() > 0.2 // demo: 80% success rate

        if (isHealthy) {
          setHealth(providerId, {
            status: 'healthy',
            responseTimeMs: elapsed,
            lastCheckedAt: Date.now(),
            errorMessage: null,
          })
        } else {
          setHealth(providerId, {
            status: 'error',
            responseTimeMs: null,
            lastCheckedAt: Date.now(),
            errorMessage: 'Authentication failed — check your API key',
          })
        }
      } catch {
        setHealth(providerId, {
          status: 'error',
          responseTimeMs: null,
          lastCheckedAt: Date.now(),
          errorMessage: 'Connection error — provider unreachable',
        })
      }
    },
    [setStatus, setHealth]
  )

  const configuringMeta = configureId ? PROVIDER_META.find((p) => p.id === configureId) : null
  const configuringConfig = configureId ? configs[configureId] : null

  return (
    <div>
      <div className="page-heading">Provider Hub</div>
      <div className="page-subheading">API key management for LLM providers — configure and test from one place</div>

      <HealthOverviewBar />

      {/* Provider grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {PROVIDER_META.map((meta) => (
          <ProviderCard
            key={meta.id}
            meta={meta}
            onConfigure={() => setConfigureId(meta.id)}
            onTest={() => handleTest(meta.id)}
          />
        ))}
      </div>

      {/* Phase-aware model selection section */}
      <div style={{ marginTop: '32px' }}>
        <div className="section-heading">Phase-Aware Model Selection</div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '10px',
          }}
        >
          {(['plan', 'build', 'review'] as const).map((phase) => {
            const recommendations = PROVIDER_META.filter(
              (p) => !!configs[p.id]?.keyValue || p.isLocal
            ).map((p) => ({
              provider: p,
              model: p.phaseRecommendations[phase] ?? p.defaultModels[0],
            }))

            return (
              <div key={phase} className="card">
                <div className="card-header">
                  <div className="card-title" style={{ textTransform: 'capitalize' }}>
                    {phase} Phase
                  </div>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '9px',
                      color: 'var(--accent)',
                      background: 'var(--accent-glow)',
                      padding: '2px 6px',
                      borderRadius: '2px',
                    }}
                  >
                    {recommendations.length} available
                  </span>
                </div>
                {recommendations.length === 0 ? (
                  <div
                    style={{
                      fontFamily: 'var(--font-ui)',
                      fontSize: '12px',
                      color: 'var(--text-muted)',
                      fontStyle: 'italic',
                    }}
                  >
                    Configure at least one provider to see recommendations
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {recommendations.slice(0, 4).map(({ provider, model }) => (
                      <div
                        key={provider.id}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                      >
                        <span style={{ fontSize: '12px', color: 'var(--accent)' }}>{provider.icon}</span>
                        <span
                          style={{
                            fontFamily: 'var(--font-ui)',
                            fontSize: '11px',
                            color: 'var(--text-secondary)',
                            minWidth: '64px',
                          }}
                        >
                          {provider.shortName}
                        </span>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '10px',
                            color: 'var(--text-muted)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {model}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Key config modal */}
      {configuringMeta && configuringConfig !== undefined && (
        <KeyModal
          provider={configuringMeta}
          currentKey={configuringConfig?.keyValue ?? ''}
          onSave={(key) => {
            setKey(configuringMeta.id, key)
            setConfigureId(null)
          }}
          onClear={() => {
            clearKey(configuringMeta.id)
            setConfigureId(null)
          }}
          onClose={() => setConfigureId(null)}
        />
      )}
    </div>
  )
}
