import { useState, useEffect, useCallback } from 'react'
import {
  Link2, CheckCircle2, Settings2, User, Download,
  Wifi, WifiOff, ChevronRight, Loader2,
} from 'lucide-react'
import Badge from '@/components/shared/Badge'
import useOuraStore from '@/stores/useOuraStore'
import useOuraData from '@/hooks/useOuraData'
import { getAuthorizeUrl, getPersonalInfo, getRingConfiguration } from '@/api/oura'

export default function OuraSettings() {
  const isConnected = useOuraStore((s) => s.isConnected)
  const accessToken = useOuraStore((s) => s.accessToken)
  const setTokens = useOuraStore((s) => s.setTokens)
  const clearTokens = useOuraStore((s) => s.clearTokens)
  const personalInfo = useOuraStore((s) => s.personalInfo)
  const ringConfig = useOuraStore((s) => s.ringConfig)
  const setPersonalInfo = useOuraStore((s) => s.setPersonalInfo)
  const setRingConfig = useOuraStore((s) => s.setRingConfig)

  const [syncing, setSyncing] = useState(false)
  const [lastSynced, setLastSynced] = useState(null)

  // ── OAuth callback listener ────────────────────────────────────────
  // The authorize endpoint redirects back with tokens in the URL hash:
  // /oura/callback#access_token=...&refresh_token=...&expires_in=...
  // We listen for messages from the popup window.
  const handleOAuthMessage = useCallback((event) => {
    // Accept messages from same origin
    if (event.origin !== window.location.origin) return
    const { type, access_token, refresh_token, expires_in } = event.data || {}
    if (type === 'oura-oauth-callback' && access_token) {
      setTokens(access_token, refresh_token, expires_in || 86400)
    }
  }, [setTokens])

  useEffect(() => {
    window.addEventListener('message', handleOAuthMessage)
    return () => window.removeEventListener('message', handleOAuthMessage)
  }, [handleOAuthMessage])

  // Also check URL hash on mount for direct callback redirect
  useEffect(() => {
    const hash = window.location.hash
    if (hash && hash.includes('access_token')) {
      const params = new URLSearchParams(hash.substring(1))
      const accessTkn = params.get('access_token')
      const refreshTkn = params.get('refresh_token')
      const expiresIn = parseInt(params.get('expires_in') || '86400', 10)
      if (accessTkn) {
        setTokens(accessTkn, refreshTkn, expiresIn)
        // Clean up hash
        window.history.replaceState(null, '', window.location.pathname + window.location.search)
      }
    }
  }, [setTokens])

  // ── Fetch personal info and ring config when connected ─────────────
  useEffect(() => {
    if (!isConnected || !accessToken) return
    if (personalInfo && ringConfig) return // Already fetched

    const fetchMeta = async () => {
      try {
        const [info, config] = await Promise.all([
          getPersonalInfo(accessToken),
          getRingConfiguration(accessToken),
        ])
        if (info) setPersonalInfo(info)
        if (config?.data?.[0]) setRingConfig(config.data[0])
        else if (config && !config.data) setRingConfig(config)
      } catch {
        // Non-critical, silently fail
      }
    }
    fetchMeta()
  }, [isConnected, accessToken, personalInfo, ringConfig, setPersonalInfo, setRingConfig])

  // ── Handlers ───────────────────────────────────────────────────────

  const handleConnect = () => {
    const popup = window.open(getAuthorizeUrl(), 'oura-oauth', 'width=600,height=700')
    // Poll for popup close in case it redirects back with tokens
    const pollTimer = setInterval(() => {
      if (!popup || popup.closed) {
        clearInterval(pollTimer)
      }
    }, 500)
  }

  const handleDisconnect = () => {
    clearTokens()
  }

  const handleResync = async () => {
    if (!accessToken) return
    setSyncing(true)
    try {
      const [info, config] = await Promise.all([
        getPersonalInfo(accessToken),
        getRingConfiguration(accessToken),
      ])
      if (info) setPersonalInfo(info)
      if (config?.data?.[0]) setRingConfig(config.data[0])
      else if (config && !config.data) setRingConfig(config)
      setLastSynced(new Date())
    } catch {
      // fail silently
    } finally {
      setSyncing(false)
    }
  }

  // ── Derived display values ─────────────────────────────────────────

  const ringInfo = ringConfig || {}
  const ringItems = [
    { label: 'Model', value: ringInfo.hardware_type || ringInfo.model || 'Oura Ring Gen 3' },
    { label: 'Color', value: ringInfo.color || 'Silver' },
    { label: 'Size', value: ringInfo.size != null ? String(ringInfo.size) : '9' },
    { label: 'Firmware', value: ringInfo.firmware_version || 'v2.8.14' },
    { label: 'Battery', value: ringInfo.battery_level != null ? `${ringInfo.battery_level}%` : '72%' },
    { label: 'Serial', value: ringInfo.serial_number || 'OUR-3-XXXXXX42' },
  ]

  const pInfo = personalInfo || {}
  const personalItems = [
    { label: 'Age', value: pInfo.age != null ? String(pInfo.age) : '35' },
    { label: 'Weight', value: pInfo.weight != null ? `${Math.round(pInfo.weight * 2.205)} lbs` : '175 lbs' },
    { label: 'Height', value: pInfo.height != null ? `${Math.round(pInfo.height / 2.54)}"` : '5\'11"' },
    { label: 'Biological Sex', value: pInfo.biological_sex || 'Male' },
    { label: 'Email', value: pInfo.email || '—' },
  ]

  const syncLabel = lastSynced
    ? `Last synced: ${lastSynced.toLocaleTimeString()}`
    : isConnected
      ? 'Last synced: recently'
      : ''

  return (
    <div className="space-y-6 max-w-3xl">
      {/* OAuth Connection Panel */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-oura-dim flex items-center justify-center">
            <Link2 size={18} className="text-oura-light" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-txt">Oura Ring Connection</h3>
            <p className="text-xs text-txt-muted">OAuth 2.0 integration with Oura Cloud API</p>
          </div>
        </div>

        {isConnected ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-positive/10 border border-positive/20">
              <CheckCircle2 size={18} className="text-positive" />
              <div className="flex-1">
                <div className="text-sm font-medium text-positive">Connected</div>
                <div className="text-xs text-txt-muted">{syncLabel}</div>
              </div>
              <Badge variant="success" dot>Active</Badge>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleDisconnect}
                className="px-4 py-2 rounded-lg border border-negative/30 text-negative text-sm font-medium hover:bg-negative/10 transition-colors"
              >
                Disconnect
              </button>
              <button
                onClick={handleResync}
                disabled={syncing}
                className="px-4 py-2 rounded-lg border border-surface-border text-txt-secondary text-sm font-medium hover:bg-surface-elevated transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {syncing && <Loader2 size={14} className="animate-spin" />}
                Re-sync Now
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-white/5 border border-surface-border">
              <WifiOff size={18} className="text-txt-muted" />
              <div className="flex-1">
                <div className="text-sm font-medium text-txt-secondary">Not Connected</div>
                <div className="text-xs text-txt-muted">Connect your Oura Ring to sync data</div>
              </div>
            </div>
            <button
              onClick={handleConnect}
              className="px-6 py-2.5 rounded-lg bg-oura text-white text-sm font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              <Wifi size={16} />
              Connect Oura Ring
            </button>
          </div>
        )}
      </div>

      {/* Ring Configuration */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
            <Settings2 size={18} className="text-txt-muted" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-txt">Ring Configuration</h3>
            <p className="text-xs text-txt-muted">Hardware details</p>
          </div>
        </div>

        <div className="space-y-0 divide-y divide-surface-border">
          {ringItems.map((item) => (
            <div key={item.label} className="flex items-center justify-between py-3">
              <span className="text-sm text-txt-muted">{item.label}</span>
              <span className="text-sm text-txt font-medium">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Personal Info */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
            <User size={18} className="text-txt-muted" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-txt">Personal Information</h3>
            <p className="text-xs text-txt-muted">Used for health calculations</p>
          </div>
        </div>

        <div className="space-y-0 divide-y divide-surface-border">
          {personalItems.map((item) => (
            <div key={item.label} className="flex items-center justify-between py-3">
              <span className="text-sm text-txt-muted">{item.label}</span>
              <span className="text-sm text-txt font-medium">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Data Export */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
            <Download size={18} className="text-txt-muted" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-txt">Data Export</h3>
            <p className="text-xs text-txt-muted">Download your Oura data</p>
          </div>
        </div>

        <div className="space-y-3">
          {[
            { label: 'Export All Data', desc: 'Complete history as JSON', size: '~12 MB' },
            { label: 'Export Sleep Data', desc: 'Sleep records and stages', size: '~4 MB' },
            { label: 'Export Activity Data', desc: 'Steps, calories, workouts', size: '~3 MB' },
            { label: 'Export Heart Rate', desc: 'HR and HRV measurements', size: '~8 MB' },
          ].map((item) => (
            <button
              key={item.label}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-surface-border hover:bg-surface-elevated transition-colors group"
            >
              <div className="text-left">
                <div className="text-sm text-txt font-medium">{item.label}</div>
                <div className="text-xs text-txt-muted">{item.desc} ({item.size})</div>
              </div>
              <div className="flex items-center gap-2 text-txt-muted group-hover:text-txt transition-colors">
                <Download size={14} />
                <ChevronRight size={14} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
