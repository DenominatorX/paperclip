import { useState, useCallback, useEffect, useRef } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import {
  useAIConfigStore,
  PROVIDER_META,
  LIFECYCLE_PHASES,
  CAPABILITY_LABELS,
  type ProviderMeta,
  type ProviderStatus,
  type LifecyclePhase,
  type ModelCapability,
  type HealthSnapshot,
} from '../store/aiconfig'
import { useAuthStore } from '../store/auth'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
// API calls use relative paths (/api/...) — works in dev (proxy) and production (Worker Route)
const HEALTH_REFRESH_MS = 5 * 60 * 1000 // 5 minutes

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTimestamp(ts: number | null): string {
  if (!ts) return '—'
  const diff = Math.floor((Date.now() - ts) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  return `${Math.floor(diff / 3600)}h ago`
}

function CostStars({ rating }: { rating: 1 | 2 | 3 | 4 | 5 }) {
  return (
    <span
      style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '1px' }}
      aria-label={`Cost efficiency: ${rating} out of 5`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} style={{ color: i < rating ? 'var(--accent)' : 'var(--border)' }}>
          ◆
        </span>
      ))}
    </span>
  )
}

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
  const [validationError, setValidationError] = useState<string | null>(null)

  const activeValue = showRaw ? rawValue : value

  const validateKey = (key: string): string | null => {
    if (!key || key === '••••••••••••••••') return null
    if (provider.isLocal) return null
    if (provider.keyPrefix && !key.startsWith(provider.keyPrefix)) {
      return `Key should start with "${provider.keyPrefix}"`
    }
    if (key.length < 8) return 'Key looks too short'
    return null
  }

  const handleChange = (val: string) => {
    if (showRaw) {
      setRawValue(val)
    } else {
      setValue(val)
    }
    setValidationError(validateKey(val))
  }

  const handleEdit = () => {
    setIsEditing(true)
    setValue('')
    setRawValue('')
    setValidationError(null)
  }

  const handleSave = () => {
    const key = showRaw ? rawValue : value
    const err = validateKey(key)
    if (err) { setValidationError(err); return }
    if (key && key !== '••••••••••••••••') {
      onSave(key)
    }
  }

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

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
              style={{
                display: 'block',
                fontFamily: 'var(--font-ui)',
                fontSize: '11px',
                color: 'var(--text-secondary)',
                marginBottom: '8px',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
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
                  value={activeValue}
                  onChange={(e) => handleChange(e.target.value)}
                  placeholder={provider.keyPlaceholder}
                  className="form-input"
                  aria-invalid={!!validationError}
                  aria-describedby={validationError ? 'key-validation-error' : undefined}
                  style={{
                    width: '100%',
                    paddingRight: '48px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    borderColor: validationError ? '#e05520' : undefined,
                  }}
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
            {validationError && (
              <div
                id="key-validation-error"
                role="alert"
                style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', color: '#e05520', marginTop: '6px' }}
              >
                ✕ {validationError}
              </div>
            )}
            {!validationError && provider.keyPrefix && (
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', color: 'var(--text-muted)', marginTop: '6px' }}>
                Keys typically start with{' '}
                <code
                  style={{ color: 'var(--accent)', background: 'var(--accent-glow)', padding: '1px 4px', borderRadius: '2px' }}
                >
                  {provider.keyPrefix}
                </code>
              </div>
            )}
          </div>
        )}

        {/* Notes */}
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

// ─── Capability Filter Bar ─────────────────────────────────────────────────────

interface CapabilityFilterProps {
  activeFilters: ModelCapability[]
  onToggle: (cap: ModelCapability) => void
}

function CapabilityFilter({ activeFilters, onToggle }: CapabilityFilterProps) {
  const caps = Object.keys(CAPABILITY_LABELS) as ModelCapability[]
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
        Filter by Capability
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {caps.map((cap) => {
          const active = activeFilters.includes(cap)
          return (
            <button
              key={cap}
              onClick={() => onToggle(cap)}
              aria-pressed={active}
              style={{
                fontFamily: 'var(--font-ui)',
                fontSize: '9px',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                padding: '3px 8px',
                borderRadius: 'var(--radius-sm)',
                border: `1px solid ${active ? 'var(--accent)' : 'var(--border-light)'}`,
                background: active ? 'var(--accent-glow)' : 'transparent',
                color: active ? 'var(--accent)' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all var(--transition)',
              }}
            >
              {CAPABILITY_LABELS[cap]}
            </button>
          )
        })}
        {activeFilters.length > 0 && (
          <button
            onClick={() => activeFilters.forEach((c) => onToggle(c))}
            style={{
              fontFamily: 'var(--font-ui)',
              fontSize: '9px',
              padding: '3px 8px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-light)',
              background: 'transparent',
              color: 'var(--text-muted)',
              cursor: 'pointer',
            }}
            aria-label="Clear all capability filters"
          >
            ✕ Clear
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Model Selector (compact, per-provider) ───────────────────────────────────

interface ModelSelectorProps {
  provider: ProviderMeta
  availableModels: string[]
  selectedModel: string | null
  bookmarkedModels: string[]
  onSelect: (model: string) => void
  onToggleBookmark: (model: string) => void
}

function ModelSelector({ provider, availableModels, selectedModel, bookmarkedModels, onSelect, onToggleBookmark }: ModelSelectorProps) {
  const [capFilters, setCapFilters] = useState<ModelCapability[]>([])
  const allModels = availableModels.length > 0 ? availableModels : provider.defaultModels

  const toggleCap = (cap: ModelCapability) => {
    setCapFilters((prev) =>
      prev.includes(cap) ? prev.filter((c) => c !== cap) : [...prev, cap]
    )
  }

  // Filter models by selected capabilities
  const filteredModels = capFilters.length === 0 ? allModels : allModels.filter((modelId) => {
    const meta = provider.modelMeta.find((m) => m.id === modelId)
    if (!meta) return true
    return capFilters.every((cap) => meta.capabilities.includes(cap))
  })

  // Sort: bookmarks first
  const sorted = [...filteredModels].sort((a, b) => {
    const aBookmarked = bookmarkedModels.includes(a) ? -1 : 0
    const bBookmarked = bookmarkedModels.includes(b) ? -1 : 0
    return aBookmarked - bBookmarked
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <CapabilityFilter activeFilters={capFilters} onToggle={toggleCap} />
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
          Default Model {capFilters.length > 0 && `— ${sorted.length} matching`}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {sorted.map((model) => {
            const isSelected = selectedModel === model
            const isBookmarked = bookmarkedModels.includes(model)
            const meta = provider.modelMeta.find((m) => m.id === model)
            return (
              <div
                key={model}
                style={{ position: 'relative', display: 'flex', alignItems: 'center' }}
              >
                <button
                  onClick={() => onSelect(model)}
                  title={meta ? `${meta.contextWindowK}K context${meta.inputCostPer1M !== null ? ` · $${meta.inputCostPer1M}/1M in` : ''}` : undefined}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    padding: '4px 28px 4px 10px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border-light)'}`,
                    background: isSelected ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
                    color: isSelected ? 'var(--accent)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    transition: 'all var(--transition)',
                  }}
                  aria-pressed={isSelected}
                >
                  {isBookmarked && <span style={{ marginRight: '4px', color: 'var(--accent)' }}>★</span>}
                  {model}
                </button>
                <button
                  onClick={() => onToggleBookmark(model)}
                  title={isBookmarked ? 'Remove bookmark' : 'Bookmark this model'}
                  aria-label={isBookmarked ? `Remove bookmark for ${model}` : `Bookmark ${model}`}
                  style={{
                    position: 'absolute',
                    right: '4px',
                    background: 'none',
                    border: 'none',
                    padding: '0 2px',
                    cursor: 'pointer',
                    fontSize: '10px',
                    color: isBookmarked ? 'var(--accent)' : 'var(--border)',
                    lineHeight: 1,
                  }}
                >
                  {isBookmarked ? '★' : '☆'}
                </button>
              </div>
            )
          })}
          {sorted.length === 0 && (
            <span style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', color: 'var(--text-muted)' }}>
              No models match selected filters
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Phase Model Override Panel ───────────────────────────────────────────────

interface PhaseModelOverrideProps {
  provider: ProviderMeta
  availableModels: string[]
  phaseModelOverrides: Partial<Record<LifecyclePhase, string>>
  onSetOverride: (phase: LifecyclePhase, model: string) => void
  onClearOverride: (phase: LifecyclePhase) => void
}

function PhaseModelOverridePanel({
  provider,
  availableModels,
  phaseModelOverrides,
  onSetOverride,
  onClearOverride,
}: PhaseModelOverrideProps) {
  const [expandedPhase, setExpandedPhase] = useState<LifecyclePhase | null>(null)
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
          marginBottom: '10px',
        }}
      >
        Phase Model Overrides
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {LIFECYCLE_PHASES.map(({ id, label }) => {
          const defaultModel = provider.phaseRecommendations[id]
          const override = phaseModelOverrides[id]
          const activeModel = override ?? defaultModel
          const isExpanded = expandedPhase === id

          return (
            <div key={id}>
              <button
                onClick={() => setExpandedPhase(isExpanded ? null : id)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '6px 10px',
                  background: isExpanded ? 'var(--bg-secondary)' : 'var(--bg-primary)',
                  border: `1px solid ${isExpanded ? 'var(--accent)' : 'var(--border-light)'}`,
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
                aria-expanded={isExpanded}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    color: 'var(--accent)',
                    background: 'var(--accent-glow)',
                    padding: '1px 5px',
                    borderRadius: '2px',
                    textTransform: 'uppercase',
                    minWidth: '56px',
                  }}
                >
                  {id}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-ui)',
                    fontSize: '11px',
                    color: 'var(--text-secondary)',
                    flex: 1,
                  }}
                >
                  {label}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    color: override ? 'var(--accent)' : 'var(--text-muted)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: '160px',
                  }}
                >
                  {activeModel}
                  {override && (
                    <span style={{ color: 'var(--accent)', marginLeft: '4px' }}>✎</span>
                  )}
                </span>
                <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>{isExpanded ? '▲' : '▼'}</span>
              </button>

              {isExpanded && (
                <div
                  style={{
                    padding: '10px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--accent)',
                    borderTop: 'none',
                    borderBottomLeftRadius: 'var(--radius-sm)',
                    borderBottomRightRadius: 'var(--radius-sm)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'var(--font-ui)',
                      fontSize: '10px',
                      color: 'var(--text-muted)',
                      marginBottom: '8px',
                    }}
                  >
                    Default: <code style={{ color: 'var(--text-secondary)' }}>{defaultModel}</code>
                    {override && (
                      <button
                        onClick={() => onClearOverride(id)}
                        style={{
                          marginLeft: '8px',
                          fontFamily: 'var(--font-ui)',
                          fontSize: '10px',
                          color: '#e05520',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        Reset to default
                      </button>
                    )}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {models.map((model) => (
                      <button
                        key={model}
                        onClick={() => { onSetOverride(id, model); setExpandedPhase(null) }}
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '10px',
                          padding: '3px 8px',
                          borderRadius: 'var(--radius-sm)',
                          border: `1px solid ${activeModel === model ? 'var(--accent)' : 'var(--border-light)'}`,
                          background: activeModel === model ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
                          color: activeModel === model ? 'var(--accent)' : 'var(--text-muted)',
                          cursor: 'pointer',
                        }}
                        aria-pressed={activeModel === model}
                      >
                        {model}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Self-Correction Card ─────────────────────────────────────────────────────

function SelfCorrectionCard({ provider }: { provider: ProviderMeta }) {
  const [section, setSection] = useState<'phases' | 'profile'>('phases')
  const profile = provider.selfCorrectionProfile

  return (
    <div
      style={{
        marginTop: '14px',
        background: 'var(--bg-primary)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
      }}
    >
      {/* Tab bar */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-light)' }}>
        {(['phases', 'profile'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setSection(tab)}
            style={{
              flex: 1,
              padding: '7px 12px',
              fontFamily: 'var(--font-ui)',
              fontSize: '10px',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: section === tab ? 'var(--accent)' : 'var(--text-muted)',
              background: section === tab ? 'var(--accent-glow)' : 'transparent',
              border: 'none',
              borderBottom: section === tab ? '2px solid var(--accent)' : '2px solid transparent',
              cursor: 'pointer',
            }}
            aria-selected={section === tab}
          >
            {tab === 'phases' ? 'Phase Recommendations' : 'Self-Correction Profile'}
          </button>
        ))}
      </div>

      <div style={{ padding: '12px 14px' }}>
        {section === 'phases' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {LIFECYCLE_PHASES.map(({ id, label }) => (
              <div key={id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    color: 'var(--accent)',
                    background: 'var(--accent-glow)',
                    padding: '2px 6px',
                    borderRadius: '2px',
                    textTransform: 'uppercase',
                    minWidth: '56px',
                    textAlign: 'center',
                  }}
                >
                  {id}
                </span>
                <span style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--text-secondary)', minWidth: '100px' }}>
                  {label}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)' }}>
                  {provider.phaseRecommendations[id]}
                </span>
              </div>
            ))}
          </div>
        )}

        {section === 'profile' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Cost efficiency */}
            <div>
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                Cost Efficiency
              </div>
              <CostStars rating={profile.costEfficiencyRating} />
              <span style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', color: 'var(--text-muted)', marginLeft: '8px' }}>
                {profile.costEfficiencyRating >= 5 ? 'Very cheap' : profile.costEfficiencyRating >= 4 ? 'Cheap' : profile.costEfficiencyRating >= 3 ? 'Moderate' : profile.costEfficiencyRating >= 2 ? 'Expensive' : 'Very expensive'}
              </span>
            </div>

            {/* Strengths */}
            <div>
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', color: '#4caf6e', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                ↑ Strengths
              </div>
              <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {profile.strengths.map((s) => (
                  <li key={s} style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--text-secondary)' }}>
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div>
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', color: '#e05520', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                ↓ Weaknesses
              </div>
              <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {profile.weaknesses.map((w) => (
                  <li key={w} style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--text-secondary)' }}>
                    {w}
                  </li>
                ))}
              </ul>
            </div>

            {/* Common failure patterns */}
            <div>
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', color: '#d4af37', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                ⚠ Common Failure Patterns
              </div>
              <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {profile.failurePatterns.map((f) => (
                  <li key={f} style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--text-secondary)' }}>
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Fallback chain */}
            <div>
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
                Recommended Fallback Chain
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                {profile.fallbackChain.map((model, i) => (
                  <div key={model} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '10px',
                        padding: '2px 8px',
                        borderRadius: '2px',
                        background: i === 0 ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
                        border: `1px solid ${i === 0 ? 'var(--accent)' : 'var(--border-light)'}`,
                        color: i === 0 ? 'var(--accent)' : 'var(--text-muted)',
                      }}
                    >
                      {model}
                    </span>
                    {i < profile.fallbackChain.length - 1 && (
                      <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>→</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Health Trend Chart (7-day rolling) ───────────────────────────────────────

function formatDay(ts: number): string {
  const d = new Date(ts)
  return `${d.getMonth() + 1}/${d.getDate()}`
}

interface HealthTrendChartProps {
  history: HealthSnapshot[]
  providerId: string
}

function HealthTrendChart({ history, providerId }: HealthTrendChartProps) {
  if (history.length < 2) {
    return (
      <div
        style={{
          fontFamily: 'var(--font-ui)',
          fontSize: '10px',
          color: 'var(--text-muted)',
          padding: '12px',
          textAlign: 'center',
          background: 'var(--bg-tertiary)',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-light)',
        }}
      >
        No trend data yet — health checks populate this chart over time
      </div>
    )
  }

  const data = history.map((s) => ({
    time: formatDay(s.timestamp),
    responseMs: s.responseTimeMs ?? 0,
    errorRate: s.errorRate ?? 0,
    healthy: s.status === 'healthy' ? 1 : 0,
  }))

  return (
    <div>
      <div
        style={{
          fontFamily: 'var(--font-ui)',
          fontSize: '10px',
          color: 'var(--text-muted)',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          marginBottom: '10px',
        }}
        id={`trend-label-${providerId}`}
      >
        7-Day Health Trend
      </div>
      <div role="img" aria-labelledby={`trend-label-${providerId}`} style={{ height: '80px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id={`grad-${providerId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4caf6e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#4caf6e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="time" tick={{ fontFamily: 'var(--font-mono)', fontSize: 8, fill: '#6b6b6b' }} />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                borderRadius: '2px',
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
              }}
              formatter={(value: number, name: string) =>
                name === 'responseMs' ? [`${value}ms`, 'Response'] : [`${value}%`, 'Error Rate']
              }
            />
            <Area
              type="monotone"
              dataKey="responseMs"
              stroke="#4caf6e"
              strokeWidth={1.5}
              fill={`url(#grad-${providerId})`}
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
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
  const toggleEnabled = useAIConfigStore((s) => s.toggleEnabled)
  const setPhaseModelOverride = useAIConfigStore((s) => s.setPhaseModelOverride)
  const clearPhaseModelOverride = useAIConfigStore((s) => s.clearPhaseModelOverride)
  const toggleBookmark = useAIConfigStore((s) => s.toggleBookmark)
  const [expanded, setExpanded] = useState(false)

  const status = config?.health?.status ?? 'unconfigured'
  const hasKey = !!config?.keyValue || meta.isLocal
  const isEnabled = config?.enabled ?? true
  const responseTime = config?.health?.responseTimeMs
  const errorMsg = config?.health?.errorMessage
  const errorRate = config?.health?.errorRate
  const lastChecked = config?.health?.lastCheckedAt

  return (
    <div
      className="card"
      style={{
        borderLeft: hasKey && isEnabled ? '2px solid var(--accent)' : '2px solid var(--border-light)',
        opacity: isEnabled ? 1 : 0.5,
        transition: 'all var(--transition)',
      }}
    >
      {/* Card header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: expanded ? '16px' : 0 }}>
        <div
          style={{
            width: '36px',
            height: '36px',
            background: hasKey && isEnabled ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
            border: `1px solid ${hasKey && isEnabled ? 'var(--accent)' : 'var(--border-light)'}`,
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px',
            color: hasKey && isEnabled ? 'var(--accent)' : 'var(--text-muted)',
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
            {responseTime !== null && responseTime !== undefined && (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-muted)' }}>
                {responseTime}ms
              </span>
            )}
            {errorRate !== null && errorRate !== undefined && (
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '9px',
                  color: errorRate > 5 ? '#e05520' : 'var(--text-muted)',
                }}
              >
                {errorRate.toFixed(1)}% err
              </span>
            )}
            {config?.availableModels?.length > 0 && (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-muted)' }}>
                {config.availableModels.length} model{config.availableModels.length !== 1 ? 's' : ''}
              </span>
            )}
            {lastChecked && (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-muted)' }}>
                checked {formatTimestamp(lastChecked)}
              </span>
            )}
          </div>

          {errorMsg && (
            <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: '#e05520', marginTop: '6px' }}>
              {errorMsg}
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          {/* Enable/disable toggle */}
          <button
            onClick={() => toggleEnabled(meta.id)}
            title={isEnabled ? 'Disable provider' : 'Enable provider'}
            aria-label={isEnabled ? `Disable ${meta.name}` : `Enable ${meta.name}`}
            style={{
              width: '32px',
              height: '18px',
              borderRadius: '9px',
              background: isEnabled ? 'var(--accent)' : 'var(--border)',
              border: 'none',
              cursor: 'pointer',
              position: 'relative',
              transition: 'background 0.2s',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                position: 'absolute',
                top: '3px',
                left: isEnabled ? '17px' : '3px',
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: '#fff',
                transition: 'left 0.2s',
              }}
            />
          </button>

          {hasKey && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={onTest}
              disabled={status === 'testing' || !isEnabled}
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
            gap: '16px',
          }}
        >
          <ModelSelector
            provider={meta}
            availableModels={config?.availableModels ?? []}
            selectedModel={config?.selectedModel ?? null}
            bookmarkedModels={config?.bookmarkedModels ?? []}
            onSelect={(model) => selectModel(meta.id, model)}
            onToggleBookmark={(model) => toggleBookmark(meta.id, model)}
          />

          <PhaseModelOverridePanel
            provider={meta}
            availableModels={config?.availableModels ?? []}
            phaseModelOverrides={config?.phaseModelOverrides ?? {}}
            onSetOverride={(phase, model) => setPhaseModelOverride(meta.id, phase, model)}
            onClearOverride={(phase) => clearPhaseModelOverride(meta.id, phase)}
          />

          <HealthTrendChart history={config?.healthHistory ?? []} providerId={meta.id} />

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
  const enabled = Object.values(configs).filter((c) => c.enabled).length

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
        {enabled} enabled · {healthy + configured} of {PROVIDER_META.length} ready
      </div>
    </div>
  )
}

// ─── Phase Matrix Section ─────────────────────────────────────────────────────

function PhaseMatrixSection() {
  const configs = useAIConfigStore((s) => s.configs)

  const readyProviders = PROVIDER_META.filter(
    (p) => (!!configs[p.id]?.keyValue || p.isLocal) && (configs[p.id]?.enabled ?? true)
  )

  return (
    <div style={{ marginTop: '32px' }}>
      <div className="section-heading">Phase-Aware Model Matrix</div>
      <div
        style={{
          fontFamily: 'var(--font-ui)',
          fontSize: '12px',
          color: 'var(--text-muted)',
          marginBottom: '16px',
        }}
      >
        Active model assignments across all lifecycle phases for configured providers. Override per-provider via the card above.
      </div>

      {readyProviders.length === 0 ? (
        <div
          style={{
            fontFamily: 'var(--font-ui)',
            fontSize: '13px',
            color: 'var(--text-muted)',
            fontStyle: 'italic',
            padding: '24px',
            textAlign: 'center',
            border: '1px dashed var(--border-light)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          Configure at least one provider to see the model matrix
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: 'left',
                    fontFamily: 'var(--font-ui)',
                    fontSize: '10px',
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    padding: '8px 12px 8px 0',
                    borderBottom: '1px solid var(--border-light)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Provider
                </th>
                {LIFECYCLE_PHASES.map(({ id, label }) => (
                  <th
                    key={id}
                    style={{
                      textAlign: 'center',
                      fontFamily: 'var(--font-ui)',
                      fontSize: '10px',
                      color: 'var(--accent)',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      padding: '8px 12px',
                      borderBottom: '1px solid var(--border-light)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {readyProviders.map((provider) => {
                const cfg = configs[provider.id]
                return (
                  <tr key={provider.id}>
                    <td
                      style={{
                        padding: '8px 12px 8px 0',
                        borderBottom: '1px solid var(--border-light)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '12px', color: 'var(--accent)' }}>{provider.icon}</span>
                        <span style={{ fontFamily: 'var(--font-ui)', fontSize: '12px' }}>{provider.shortName}</span>
                      </div>
                    </td>
                    {LIFECYCLE_PHASES.map(({ id }) => {
                      const override = cfg?.phaseModelOverrides?.[id]
                      const model = override ?? provider.phaseRecommendations[id]
                      return (
                        <td
                          key={id}
                          style={{
                            padding: '8px 12px',
                            borderBottom: '1px solid var(--border-light)',
                            textAlign: 'center',
                            color: override ? 'var(--accent)' : 'var(--text-muted)',
                            maxWidth: '160px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                          title={model}
                        >
                          {model}
                          {override && <span style={{ marginLeft: '3px', fontSize: '9px' }}>✎</span>}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function ProviderHubPage() {
  const [configureId, setConfigureId] = useState<string | null>(null)
  const { configs, setKey, clearKey, setStatus, setHealth, appendHealthSnapshot } = useAIConfigStore()
  const { user, token } = useAuthStore()
  const autoRefreshRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Test a single provider — calls real backend, falls back gracefully
  const handleTest = useCallback(
    async (providerId: string) => {
      const meta = PROVIDER_META.find((p) => p.id === providerId)
      if (!meta) return

      setStatus(providerId, 'testing')
      const start = Date.now()

      try {
        // Attempt real API call if auth token available
        if (token && user?.companyId) {
          const res = await fetch(
            `/api/companies/${user.companyId}/providers/${providerId}/test`,
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              signal: AbortSignal.timeout(10_000),
            }
          )

          // 200 = active, 422 = invalid key — both are real results
          if (res.status === 200 || res.status === 422) {
            const data = await res.json()
            const health = {
              status: (data.success ? 'healthy' : 'error') as ProviderStatus,
              responseTimeMs: Date.now() - start,
              lastCheckedAt: Date.now(),
              errorMessage: data.error ?? null,
              errorRate: null,
            }
            setHealth(providerId, health)
            appendHealthSnapshot(providerId, { timestamp: Date.now(), status: health.status, responseTimeMs: health.responseTimeMs, errorRate: health.errorRate })
            return
          }
          // 404 = key not yet saved — fall through to mock
        }

        // Mock health check (dev / pre-Phase-5 backend)
        await new Promise((res) => setTimeout(res, 600 + Math.random() * 800))
        const elapsed = Date.now() - start
        const isHealthy = Math.random() > 0.15
        const mockHealth = {
          status: (isHealthy ? 'healthy' : 'error') as ProviderStatus,
          responseTimeMs: isHealthy ? elapsed : null,
          lastCheckedAt: Date.now(),
          errorMessage: isHealthy ? null : 'Authentication failed — check your API key',
          errorRate: isHealthy ? parseFloat((Math.random() * 3).toFixed(1)) : null,
        }

        setHealth(providerId, mockHealth)
        appendHealthSnapshot(providerId, { timestamp: Date.now(), status: mockHealth.status, responseTimeMs: mockHealth.responseTimeMs, errorRate: mockHealth.errorRate })
      } catch {
        const errHealth = {
          status: 'error' as ProviderStatus,
          responseTimeMs: null,
          lastCheckedAt: Date.now(),
          errorMessage: 'Connection error — provider unreachable',
          errorRate: null,
        }
        setHealth(providerId, errHealth)
        appendHealthSnapshot(providerId, { timestamp: Date.now(), status: 'error', responseTimeMs: null, errorRate: null })
      }
    },
    [token, user, setStatus, setHealth, appendHealthSnapshot]
  )

  // Auto-refresh health for all configured providers every 5 minutes
  useEffect(() => {
    const runAutoRefresh = () => {
      Object.values(configs).forEach((cfg) => {
        const meta = PROVIDER_META.find((p) => p.id === cfg.id)
        if (!meta) return
        const hasKey = !!cfg.keyValue || meta.isLocal
        if (hasKey && cfg.enabled && cfg.health.status !== 'testing') {
          handleTest(cfg.id)
        }
      })
    }

    autoRefreshRef.current = setInterval(runAutoRefresh, HEALTH_REFRESH_MS)
    return () => {
      if (autoRefreshRef.current) clearInterval(autoRefreshRef.current)
    }
  }, [configs, handleTest])

  const configuringMeta = configureId ? PROVIDER_META.find((p) => p.id === configureId) : null
  const configuringConfig = configureId ? configs[configureId] : null

  const handleRefreshAll = useCallback(() => {
    Object.values(configs).forEach((cfg) => {
      const meta = PROVIDER_META.find((p) => p.id === cfg.id)
      if (!meta) return
      const hasKey = !!cfg.keyValue || meta.isLocal
      if (hasKey && cfg.enabled && cfg.health.status !== 'testing') {
        handleTest(cfg.id)
      }
    })
  }, [configs, handleTest])

  const anyTesting = Object.values(configs).some((c) => c.health.status === 'testing')

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '4px' }}>
        <div className="page-heading" style={{ marginBottom: 0 }}>Provider Hub</div>
        <button
          className="btn btn-secondary btn-sm"
          onClick={handleRefreshAll}
          disabled={anyTesting}
          aria-label="Refresh health for all configured providers"
        >
          {anyTesting ? '↺ Checking…' : '↺ Refresh All'}
        </button>
      </div>
      <div className="page-subheading">
        API key management for LLM providers — configure, test, and assign models per lifecycle phase
      </div>

      <HealthOverviewBar />

      {/* Provider grid — compact 3-col layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '10px',
        }}
      >
        {PROVIDER_META.map((meta) => (
          <ProviderCard
            key={meta.id}
            meta={meta}
            onConfigure={() => setConfigureId(meta.id)}
            onTest={() => handleTest(meta.id)}
          />
        ))}
      </div>

      <PhaseMatrixSection />

      {/* Key config modal */}
      {configuringMeta && configuringConfig !== undefined && (
        <KeyModal
          provider={configuringMeta}
          currentKey={configuringConfig?.keyValue ?? ''}
          onSave={async (key) => {
            // Persist to encrypted vault before updating local store
            if (token && user?.companyId) {
              try {
                await fetch(
                  `/api/companies/${user.companyId}/providers/${configuringMeta.id}`,
                  {
                    method: 'PUT',
                    headers: {
                      Authorization: `Bearer ${token}`,
                      'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ apiKey: key }),
                  }
                )
              } catch {
                // Network error — key still saved locally
              }
            }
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
