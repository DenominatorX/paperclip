import { useState, useEffect } from 'react'
import { ArrowLeft, Target, CheckCircle, Clock, AlertCircle, Plug2 } from 'lucide-react'
import { getDecisions, saveDecision } from '../api/leadgen'
import { PlatformCard, PLATFORMS } from './PlatformSetup'
import { getPlatformSetup } from '../api/admin'

// ─── Decision card definitions ───────────────────────────────────────────────

const DECISIONS = [
  {
    key: 'political_go_no_go',
    title: 'Political Advertising Vertical — Go / No-Go',
    why: 'SpecTarget is the only Ohio agency with IQM DSP access in a $400M Ohio 2026 political cycle. The primary window closes April 14. No regional competitor has IQM access. Approving activates the Ohio GOP Dinner campaign ($1,500–$3,000, April 7–12) as brand awareness to land political clients.',
    ifApproved: 'Ohio GOP Dinner campaign activates April 4–12. IQM geo-fence goes live targeting GOP donors and PAC directors at Nazareth Hall.',
    ifDeclined: 'SpecTarget misses the 2026 political cycle entirely. No reentry until 2028.',
    deadline: 'March 30, 2026',
    type: 'yes_no',
  },
  {
    key: 'fec_entity',
    title: 'Legal Entity Name + Address (FEC Disclaimers)',
    why: 'Federal law requires all political ads to include a "Paid for by" disclaimer with legal entity name and mailing address. Canvas has 4 banner ads ready but cannot be finalized without this information. Needed by March 30.',
    ifApproved: 'Canvas finalizes 4 banner ads. Political campaign launches on schedule.',
    ifDeclined: 'No political ads can legally run — FEC violation risk.',
    deadline: 'March 30, 2026',
    type: 'fec_fields',
  },
  {
    key: 'budget_ohio_gop',
    title: 'Budget Authorization — Ohio GOP Dinner ($1,500–$3,000)',
    why: 'Geo-fence campaign targeting GOP donors and PAC directors at Nazareth Hall April 9. This is brand awareness to position SpecTarget as the political agency of record in Ohio. Hard activation deadline is April 4. Missing it loses the Ohio GOP Dinner opportunity permanently.',
    ifApproved: 'Campaign goes live April 4–12. SpecTarget gains visibility with Ohio political decision-makers.',
    ifDeclined: 'Ohio GOP Dinner opportunity is lost permanently.',
    deadline: 'April 4, 2026',
    type: 'approve_decline',
  },
  {
    key: 'hipaa_baa_platforms',
    title: 'HIPAA BAAs — IQM, HC-1 Client, CallRail',
    why: 'Federal law requires signed Business Associate Agreements before any healthcare campaign data flows through IQM, CallRail, or the HC-1 client relationship. Without BAAs, all 7 HC-1 campaigns (Google, IQM, Meta) remain blocked regardless of credentials.',
    ifApproved: 'HC-1 healthcare campaigns unblock. All 7 campaigns (Google, IQM, Meta) can proceed.',
    ifDeclined: 'All healthcare campaigns blocked. Zero HC-1 revenue until resolved.',
    deadline: 'Before healthcare campaign launch',
    type: 'baa_checkboxes',
    baas: [
      { key: 'hipaa_baa_iqm', label: 'IQM' },
      { key: 'hipaa_baa_client', label: 'HC-1 Client' },
      { key: 'hipaa_baa_callrail', label: 'CallRail' },
    ],
  },
  {
    key: 'hipaa_baa_hubspot',
    title: 'HubSpot HIPAA BAA',
    why: 'HubSpot forms will collect healthcare contact data from the /healthcare-advertising-ohio landing page. Without a BAA, the audit CTA form and HIPAA checklist download cannot go live — no leads are captured from the April healthcare launch.',
    ifApproved: 'Healthcare landing page goes live with working lead capture. Leads flow into HubSpot.',
    ifDeclined: 'No leads captured from /healthcare-advertising-ohio at April launch.',
    deadline: 'Before April healthcare launch',
    type: 'status_select',
    options: ['not-started', 'in-progress', 'signed'],
  },
]

// ─── Status badge ─────────────────────────────────────────────────────────────

function DecisionStatus({ value, type }) {
  if (!value || value === 'null') {
    return (
      <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
        style={{ background: 'rgba(251,191,36,0.1)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.25)' }}>
        <Clock size={10} /> Pending
      </span>
    )
  }
  if (type === 'yes_no') {
    const approved = value === 'yes' || value?.go === 'yes'
    return (
      <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
        style={approved
          ? { background: 'rgba(74,222,128,0.12)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.25)' }
          : { background: 'rgba(248,113,113,0.12)', color: '#f87171', border: '1px solid rgba(248,113,113,0.25)' }}>
        {approved ? <CheckCircle size={10} /> : <AlertCircle size={10} />}
        {approved ? 'Go' : 'No-Go'}
      </span>
    )
  }
  if (type === 'approve_decline') {
    const approved = value === 'approved' || value?.decision === 'approved'
    return (
      <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
        style={approved
          ? { background: 'rgba(74,222,128,0.12)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.25)' }
          : { background: 'rgba(248,113,113,0.12)', color: '#f87171', border: '1px solid rgba(248,113,113,0.25)' }}>
        {approved ? <CheckCircle size={10} /> : <AlertCircle size={10} />}
        {approved ? 'Approved' : 'Declined'}
      </span>
    )
  }
  return (
    <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
      style={{ background: 'rgba(74,222,128,0.12)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.25)' }}>
      <CheckCircle size={10} /> Saved
    </span>
  )
}

// ─── Individual decision card ─────────────────────────────────────────────────

function DecisionCard({ decision, value, token, onSaved }) {
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)
  const [localValue, setLocalValue] = useState(null)

  // Parse stored value
  let parsed = null
  try { parsed = value ? JSON.parse(value) : null } catch { parsed = value }

  // Initialize local state from parsed
  useEffect(() => {
    if (parsed !== null && localValue === null) {
      setLocalValue(parsed)
    }
  }, [value])

  const current = localValue !== null ? localValue : parsed

  async function save(val) {
    setSaving(true)
    setMsg(null)
    try {
      await saveDecision(token, decision.key, JSON.stringify(val))
      setLocalValue(val)
      onSaved()
      setMsg({ ok: true, text: 'Saved' })
      setTimeout(() => setMsg(null), 2500)
    } catch (e) {
      setMsg({ ok: false, text: e.message })
    } finally {
      setSaving(false)
    }
  }

  function renderInput() {
    if (decision.type === 'yes_no') {
      const go = current?.go ?? current
      const note = current?.note ?? ''
      return (
        <div className="flex flex-col gap-3 mt-4">
          <div className="flex gap-2">
            <button
              onClick={() => save({ go: 'yes', note: current?.note ?? '' })}
              disabled={saving}
              className="px-4 py-2 rounded-lg text-xs font-semibold transition-all"
              style={{
                background: go === 'yes' ? 'rgba(74,222,128,0.2)' : 'var(--bg-elevated)',
                border: go === 'yes' ? '1px solid rgba(74,222,128,0.4)' : '1px solid var(--border)',
                color: go === 'yes' ? '#4ade80' : 'var(--text-muted)',
              }}>
              ✓ Go
            </button>
            <button
              onClick={() => save({ go: 'no', note: current?.note ?? '' })}
              disabled={saving}
              className="px-4 py-2 rounded-lg text-xs font-semibold transition-all"
              style={{
                background: go === 'no' ? 'rgba(248,113,113,0.15)' : 'var(--bg-elevated)',
                border: go === 'no' ? '1px solid rgba(248,113,113,0.35)' : '1px solid var(--border)',
                color: go === 'no' ? '#f87171' : 'var(--text-muted)',
              }}>
              ✗ No-Go
            </button>
          </div>
          <input
            type="text"
            value={current?.note ?? ''}
            onChange={e => setLocalValue({ go: go ?? null, note: e.target.value })}
            onBlur={e => current?.go && save({ go: current.go, note: e.target.value })}
            placeholder="Optional note…"
            className="w-full px-3 py-2 rounded-lg text-xs outline-none"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text)' }}
            onFocus={e => e.target.style.borderColor = 'var(--gold-border)'}
          />
        </div>
      )
    }

    if (decision.type === 'fec_fields') {
      const name = current?.name ?? ''
      const address = current?.address ?? ''
      return (
        <div className="flex flex-col gap-3 mt-4">
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Legal Entity Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setLocalValue({ name: e.target.value, address: current?.address ?? '' })}
              onBlur={e => (name || address) && save({ name: e.target.value, address: current?.address ?? '' })}
              placeholder="e.g. SpecTarget LLC"
              className="w-full px-3 py-2 rounded-lg text-xs outline-none"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text)' }}
              onFocus={e => e.target.style.borderColor = 'var(--gold-border)'}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>Mailing Address</label>
            <input
              type="text"
              value={address}
              onChange={e => setLocalValue({ name: current?.name ?? '', address: e.target.value })}
              onBlur={e => (name || address) && save({ name: current?.name ?? '', address: e.target.value })}
              placeholder="e.g. 123 Main St, Columbus, OH 43215"
              className="w-full px-3 py-2 rounded-lg text-xs outline-none"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text)' }}
              onFocus={e => e.target.style.borderColor = 'var(--gold-border)'}
            />
          </div>
          <button
            onClick={() => save({ name, address })}
            disabled={saving || (!name && !address)}
            className="self-start px-3 py-1.5 rounded-lg text-xs font-semibold"
            style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--gold-border)', opacity: saving ? 0.6 : 1 }}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      )
    }

    if (decision.type === 'approve_decline') {
      const dec = current?.decision ?? current
      const note = current?.note ?? ''
      return (
        <div className="flex flex-col gap-3 mt-4">
          <div className="flex gap-2">
            <button
              onClick={() => save({ decision: 'approved', note: current?.note ?? '' })}
              disabled={saving}
              className="px-4 py-2 rounded-lg text-xs font-semibold transition-all"
              style={{
                background: dec === 'approved' ? 'rgba(74,222,128,0.2)' : 'var(--bg-elevated)',
                border: dec === 'approved' ? '1px solid rgba(74,222,128,0.4)' : '1px solid var(--border)',
                color: dec === 'approved' ? '#4ade80' : 'var(--text-muted)',
              }}>
              ✓ Approve
            </button>
            <button
              onClick={() => save({ decision: 'declined', note: current?.note ?? '' })}
              disabled={saving}
              className="px-4 py-2 rounded-lg text-xs font-semibold transition-all"
              style={{
                background: dec === 'declined' ? 'rgba(248,113,113,0.15)' : 'var(--bg-elevated)',
                border: dec === 'declined' ? '1px solid rgba(248,113,113,0.35)' : '1px solid var(--border)',
                color: dec === 'declined' ? '#f87171' : 'var(--text-muted)',
              }}>
              ✗ Decline
            </button>
          </div>
          <input
            type="text"
            value={current?.note ?? ''}
            onChange={e => setLocalValue({ decision: dec ?? null, note: e.target.value })}
            onBlur={e => current?.decision && save({ decision: current.decision, note: e.target.value })}
            placeholder="Optional note…"
            className="w-full px-3 py-2 rounded-lg text-xs outline-none"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text)' }}
            onFocus={e => e.target.style.borderColor = 'var(--gold-border)'}
          />
        </div>
      )
    }

    if (decision.type === 'baa_checkboxes') {
      const statuses = current ?? {}
      const BAA_OPTIONS = ['not-started', 'in-progress', 'signed']
      return (
        <div className="flex flex-col gap-3 mt-4">
          {decision.baas.map(baa => (
            <div key={baa.key}>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>{baa.label}</label>
              <div className="flex gap-2">
                {BAA_OPTIONS.map(opt => (
                  <button
                    key={opt}
                    onClick={() => {
                      const next = { ...statuses, [baa.key]: opt }
                      setLocalValue(next)
                      save(next)
                    }}
                    disabled={saving}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
                    style={{
                      background: statuses[baa.key] === opt
                        ? opt === 'signed' ? 'rgba(74,222,128,0.15)' : opt === 'in-progress' ? 'rgba(251,191,36,0.1)' : 'var(--bg-elevated)'
                        : 'var(--bg-elevated)',
                      border: statuses[baa.key] === opt
                        ? opt === 'signed' ? '1px solid rgba(74,222,128,0.3)' : opt === 'in-progress' ? '1px solid rgba(251,191,36,0.3)' : '1px solid var(--border)'
                        : '1px solid var(--border)',
                      color: statuses[baa.key] === opt
                        ? opt === 'signed' ? '#4ade80' : opt === 'in-progress' ? '#fbbf24' : 'var(--text-muted)'
                        : 'var(--text-muted)',
                    }}>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )
    }

    if (decision.type === 'status_select') {
      return (
        <div className="flex gap-2 mt-4">
          {decision.options.map(opt => (
            <button
              key={opt}
              onClick={() => save(opt)}
              disabled={saving}
              className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
              style={{
                background: current === opt
                  ? opt === 'signed' ? 'rgba(74,222,128,0.15)' : opt === 'in-progress' ? 'rgba(251,191,36,0.1)' : 'var(--bg-elevated)'
                  : 'var(--bg-elevated)',
                border: current === opt
                  ? opt === 'signed' ? '1px solid rgba(74,222,128,0.3)' : opt === 'in-progress' ? '1px solid rgba(251,191,36,0.3)' : '1px solid var(--border)'
                  : '1px solid var(--border)',
                color: current === opt
                  ? opt === 'signed' ? '#4ade80' : opt === 'in-progress' ? '#fbbf24' : 'var(--text-muted)'
                  : 'var(--text-muted)',
              }}>
              {opt}
            </button>
          ))}
        </div>
      )
    }

    return null
  }

  return (
    <div className="rounded-2xl p-5"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="font-bold text-sm" style={{ color: 'var(--text)' }}>{decision.title}</h3>
        <DecisionStatus value={value} type={decision.type} />
      </div>

      <p className="text-xs mb-3 leading-relaxed" style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
        {decision.why}
      </p>

      <div className="grid grid-cols-2 gap-3 mb-2">
        <div className="rounded-lg px-3 py-2"
          style={{ background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.15)' }}>
          <p className="text-xs font-semibold mb-0.5" style={{ color: '#4ade80' }}>If approved</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{decision.ifApproved}</p>
        </div>
        <div className="rounded-lg px-3 py-2"
          style={{ background: 'rgba(248,113,113,0.05)', border: '1px solid rgba(248,113,113,0.15)' }}>
          <p className="text-xs font-semibold mb-0.5" style={{ color: '#f87171' }}>If declined</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{decision.ifDeclined}</p>
        </div>
      </div>

      <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
        <span className="font-semibold">Deadline:</span> {decision.deadline}
      </p>

      {renderInput()}

      {msg && (
        <p className="text-xs mt-2" style={{ color: msg.ok ? '#4ade80' : 'var(--error)' }}>{msg.text}</p>
      )}
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function SpectargetLeadGen({ token, onBack }) {
  const [decisions, setDecisions] = useState({})
  const [platformStatus, setPlatformStatus] = useState({})
  const [loadingDecisions, setLoadingDecisions] = useState(true)

  async function loadDecisions() {
    try {
      const data = await getDecisions(token)
      setDecisions(data.decisions || {})
    } catch { /* non-blocking */ } finally {
      setLoadingDecisions(false)
    }
  }

  async function loadPlatformSetup() {
    try {
      const data = await getPlatformSetup(token)
      setPlatformStatus(data.platforms || {})
    } catch { /* non-blocking */ }
  }

  useEffect(() => {
    loadDecisions()
    loadPlatformSetup()
  }, [])

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header className="sticky top-0 z-50 flex items-center gap-3 px-4 py-3 sm:px-6"
        style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)' }}>
        <button onClick={onBack} className="flex items-center gap-1.5 text-xs"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
          <ArrowLeft size={13} /> Dashboard
        </button>
        <div className="flex items-center gap-2 ml-auto">
          <Target size={14} style={{ color: '#f59e0b' }} />
          <span className="font-bold text-sm" style={{ color: '#f59e0b', fontFamily: 'Georgia, serif' }}>
            SpecTarget LeadGen
          </span>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 sm:px-6 max-w-3xl mx-auto w-full">
        {/* Decision Hub */}
        <section className="mb-10">
          <div className="mb-5">
            <h2 className="text-xs font-bold uppercase tracking-widest mb-1"
              style={{ color: 'var(--text-muted)' }}>
              Decision Hub
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Review each item and record your decision. These gate campaign activation and compliance.
            </p>
          </div>

          {loadingDecisions ? (
            <div className="flex justify-center py-8">
              <div className="w-5 h-5 rounded-full border-2 animate-spin"
                style={{ borderColor: 'var(--gold-border)', borderTopColor: 'var(--gold)' }} />
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {DECISIONS.map(d => (
                <DecisionCard
                  key={d.key}
                  decision={d}
                  value={decisions[d.key] ?? null}
                  token={token}
                  onSaved={loadDecisions}
                />
              ))}
            </div>
          )}
        </section>

        {/* Platform Setup */}
        <section>
          <div className="mb-4">
            <h2 className="text-xs font-bold uppercase tracking-widest mb-1 flex items-center gap-2"
              style={{ color: 'var(--text-muted)' }}>
              <Plug2 size={12} /> Platform Setup
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Enter API credentials for each ad platform. Credentials are stored securely and never displayed after saving.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            {PLATFORMS.map(platform => (
              <PlatformCard
                key={platform.id}
                platform={platform}
                platformStatus={platformStatus[platform.id] || {}}
                token={token}
                onSaved={loadPlatformSetup}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
