import { useState } from 'react'
import { ChevronDown, ChevronRight, Eye, EyeOff, Plug2 } from 'lucide-react'
import { getPlatformSetup, setPlatformSetup } from '../api/admin'

export const PLATFORMS = [
  {
    id: 'google_ads',
    name: 'Google Ads',
    fields: [
      { key: 'mcc_id', label: 'MCC Account ID', placeholder: '123-456-7890' },
      { key: 'client_email', label: 'Client Email', placeholder: 'you@example.com' },
    ],
    instructions: 'In Google Ads, go to Settings → Account Access. Share your MCC account ID (format: 123-456-7890) and the email you want to grant SpecTarget access to.',
    tip: 'Your MCC ID appears in the top right of your Google Ads dashboard.',
  },
  {
    id: 'meta',
    name: 'Meta Ads',
    fields: [
      { key: 'system_user_token', label: 'System User Token', placeholder: 'Token from Meta Business Settings' },
      { key: 'business_id', label: 'Business Manager ID', placeholder: 'Your Business Manager ID' },
    ],
    instructions: 'In Meta Business Settings → System Users, create an admin system user and generate a token with ads_management + ads_read scopes. Your Business Manager ID is in Business Settings → Business Info.',
    tip: 'Required token scopes: ads_management, ads_read',
  },
  {
    id: 'iqm',
    name: 'IQM',
    fields: [
      { key: 'api_key', label: 'API Key', placeholder: 'Your IQM API key' },
      { key: 'account_id', label: 'Account ID', placeholder: 'Your IQM account ID' },
    ],
    instructions: 'Log into app.iqm.com → Settings → API Keys → Generate new key. Your Account ID is shown in your account profile.',
    tip: 'API keys are found under Settings in the IQM portal.',
  },
  {
    id: 'hubspot',
    name: 'HubSpot',
    fields: [
      { key: 'private_app_token', label: 'Private App Token', placeholder: 'pat-na1-...' },
    ],
    instructions: 'In HubSpot: Settings → Integrations → Private Apps → Create a private app. Select scopes: crm.objects.contacts.write, forms, marketing-email, automation. Copy the token shown after creation.',
    tip: 'The token begins with "pat-" and is only shown once at creation.',
  },
  {
    id: 'callrail',
    name: 'CallRail',
    fields: [
      { key: 'api_key', label: 'API Key', placeholder: 'Your CallRail API key' },
      { key: 'account_id', label: 'Account ID', placeholder: 'Your CallRail account ID' },
    ],
    instructions: 'In CallRail: Account Settings → API Access → Create API key. Your Account ID is shown in Account Settings → Company Settings.',
    tip: 'API keys can be created under Account Settings → API Access.',
  },
  {
    id: 'ga4',
    name: 'Google Analytics 4',
    fields: [
      { key: 'measurement_id', label: 'Measurement ID', placeholder: 'G-XXXXXXXXXX' },
      { key: 'api_secret', label: 'API Secret', placeholder: 'Measurement Protocol API secret' },
    ],
    instructions: 'In Google Analytics: Admin → Data Streams → your stream. Copy the Measurement ID (G-XXXXXXXX). For the API Secret, click "Measurement Protocol API secrets" on the same page.',
    tip: 'The Measurement ID starts with "G-" and appears at the top of your data stream page.',
  },
]

export function PlatformCard({ platform, platformStatus, token, onSaved }) {
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState({})
  const [showField, setShowField] = useState({})
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)

  const isConfigured = platform.fields.every(f => platformStatus[f.key] === 'set')
  const isPartial = !isConfigured && platform.fields.some(f => platformStatus[f.key] === 'set')

  async function handleSave() {
    setSaving(true)
    setMsg(null)
    try {
      await setPlatformSetup(token, platform.id, values)
      setMsg({ ok: true, text: 'Saved successfully' })
      setValues({})
      onSaved()
      setTimeout(() => setMsg(null), 3000)
    } catch (e) {
      setMsg({ ok: false, text: e.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-left"
        onClick={() => setOpen(o => !o)}
        style={{ background: 'transparent' }}
      >
        <div className="flex items-center gap-3">
          {open
            ? <ChevronDown size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            : <ChevronRight size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          }
          <span className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{platform.name}</span>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={isConfigured
            ? { background: 'rgba(74,222,128,0.12)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.25)' }
            : isPartial
            ? { background: 'rgba(251,191,36,0.08)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.2)' }
            : { background: 'rgba(156,163,175,0.08)', color: 'var(--text-muted)', border: '1px solid var(--border)' }
          }>
          {isConfigured ? 'Configured' : isPartial ? 'Partial' : 'Pending'}
        </span>
      </button>

      {open && (
        <div className="px-4 pb-4" style={{ borderTop: '1px solid var(--border)' }}>
          <p className="text-xs mt-3 mb-1" style={{ color: 'var(--text)' }}>{platform.instructions}</p>
          <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>💡 {platform.tip}</p>

          <div className="flex flex-col gap-3">
            {platform.fields.map(field => (
              <div key={field.key}>
                <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                  {field.label}
                  {platformStatus[field.key] === 'set' && (
                    <span className="ml-2 font-normal" style={{ color: '#4ade80' }}>● already set</span>
                  )}
                </label>
                <div className="relative">
                  <input
                    type={showField[field.key] ? 'text' : 'password'}
                    value={values[field.key] || ''}
                    onChange={e => setValues(v => ({ ...v, [field.key]: e.target.value }))}
                    placeholder={platformStatus[field.key] === 'set' ? '•••••••• (already set)' : field.placeholder}
                    className="w-full px-3 py-2 rounded-lg text-xs outline-none pr-8"
                    style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text)' }}
                    onFocus={e => e.target.style.borderColor = 'var(--gold-border)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'}
                  />
                  <button type="button"
                    onClick={() => setShowField(s => ({ ...s, [field.key]: !s[field.key] }))}
                    className="absolute right-2 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }} tabIndex={-1}>
                    {showField[field.key] ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold"
              style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--gold-border)', opacity: saving ? 0.6 : 1 }}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            {msg && (
              <p className="text-xs" style={{ color: msg.ok ? '#4ade80' : 'var(--error)' }}>{msg.text}</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function PlatformSetupSection({ token }) {
  const [platformStatus, setPlatformStatus] = useState({})

  async function loadPlatformSetup() {
    try {
      const data = await getPlatformSetup(token)
      setPlatformStatus(data.platforms || {})
    } catch { /* non-blocking */ }
  }

  // Load on mount
  useState(() => { loadPlatformSetup() })

  return (
    <section>
      <h2 className="text-xs font-bold uppercase tracking-widest mb-1 flex items-center gap-2"
        style={{ color: 'var(--text-muted)' }}>
        <Plug2 size={12} /> Platform Setup
      </h2>
      <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
        Enter API credentials for each ad platform. Credentials are stored securely and never displayed after saving.
      </p>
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
  )
}
