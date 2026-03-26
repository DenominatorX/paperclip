import { useState, useCallback } from 'react'
import {
  Eye,
  EyeOff,
  Plug,
  CheckCircle2,
  XCircle,
  Download,
  Trash2,
  AlertTriangle,
  Key,
  Activity,
  Loader2,
} from 'lucide-react'
import useOmiStore from '@/stores/useOmiStore'
import { getConversations, getMemories, getActionItems } from '@/api/omi'

const OMI_CYAN = '#06b6d4'

export default function OmiSettings() {
  const { apiToken, setToken, clearToken } = useOmiStore()
  const [token, setLocalToken] = useState(apiToken || '')
  const [showToken, setShowToken] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState(apiToken ? 'connected' : 'disconnected')
  const [connectionMessage, setConnectionMessage] = useState('')
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [exporting, setExporting] = useState(false)

  const handleTestConnection = useCallback(async () => {
    setConnectionStatus('testing')
    setConnectionMessage('')
    try {
      const result = await getConversations({ limit: 1, offset: 0 })
      // If we get here without error, the connection works
      const count = Array.isArray(result) ? result.length : 0
      setConnectionStatus('connected')
      setConnectionMessage(`Connection successful${count > 0 ? ' — data accessible' : ''}`)
      // Save token to store on success
      if (token) setToken(token)
    } catch (err) {
      setConnectionStatus('disconnected')
      setConnectionMessage(err.message || 'Connection failed')
    }
  }, [token, setToken])

  const handleSaveToken = useCallback(() => {
    if (token.trim()) {
      setToken(token.trim())
      setConnectionStatus('disconnected')
      setConnectionMessage('Token saved. Click "Test Connection" to verify.')
    }
  }, [token, setToken])

  const handleClearToken = useCallback(() => {
    clearToken()
    setLocalToken('')
    setConnectionStatus('disconnected')
    setConnectionMessage('Token cleared.')
  }, [clearToken])

  const handleExport = useCallback(async () => {
    setExporting(true)
    try {
      const [convs, mems, actions] = await Promise.all([
        getConversations({ limit: 1000, offset: 0 }).catch(() => []),
        getMemories({ limit: 1000, offset: 0 }).catch(() => []),
        getActionItems({ limit: 1000, offset: 0 }).catch(() => []),
      ])
      const data = {
        exported_at: new Date().toISOString(),
        conversations: Array.isArray(convs) ? convs : [],
        memories: Array.isArray(mems) ? mems : [],
        action_items: Array.isArray(actions) ? actions : [],
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `omi-export-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      setConnectionMessage('Export failed: ' + (err.message || 'Unknown error'))
    } finally {
      setExporting(false)
    }
  }, [])

  const statusConfig = {
    connected: {
      icon: CheckCircle2,
      label: 'Connected',
      color: '#10b981',
      bg: 'bg-green-500/10',
      border: 'border-green-500/20',
    },
    disconnected: {
      icon: XCircle,
      label: 'Disconnected',
      color: '#ef4444',
      bg: 'bg-red-500/10',
      border: 'border-red-500/20',
    },
    testing: {
      icon: Loader2,
      label: 'Testing...',
      color: '#f59e0b',
      bg: 'bg-yellow-500/10',
      border: 'border-yellow-500/20',
    },
  }

  const status = statusConfig[connectionStatus]
  const StatusIcon = status.icon

  return (
    <div className="max-w-2xl space-y-6">
      {/* API Token */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${OMI_CYAN}15` }}>
            <Key size={16} style={{ color: OMI_CYAN }} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-txt">API Connection</h3>
            <p className="text-xs text-txt-muted">OMI API key is injected server-side by the Worker proxy</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="relative">
            <input
              type={showToken ? 'text' : 'password'}
              value={token}
              onChange={(e) => setLocalToken(e.target.value)}
              className="w-full bg-surface border border-surface-border rounded-lg px-4 py-2.5 pr-10 text-sm text-txt font-mono placeholder:text-txt-muted focus:outline-none focus:border-cyan-500/50"
              placeholder="Token is optional (injected by worker)..."
            />
            <button
              onClick={() => setShowToken(!showToken)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-txt-muted hover:text-txt transition-colors"
            >
              {showToken ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={handleTestConnection}
              disabled={connectionStatus === 'testing'}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{
                backgroundColor: `${OMI_CYAN}20`,
                color: OMI_CYAN,
              }}
            >
              {connectionStatus === 'testing' ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Plug size={14} />
              )}
              Test Connection
            </button>

            {/* Connection Status */}
            <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${status.bg} ${status.border}`}>
              <StatusIcon
                size={14}
                style={{ color: status.color }}
                className={connectionStatus === 'testing' ? 'animate-spin' : ''}
              />
              <span className="text-xs font-medium" style={{ color: status.color }}>
                {status.label}
              </span>
            </div>
          </div>

          {connectionMessage && (
            <p className={`text-xs ${connectionStatus === 'connected' ? 'text-green-400' : connectionStatus === 'disconnected' ? 'text-red-400' : 'text-txt-muted'}`}>
              {connectionMessage}
            </p>
          )}
        </div>
      </div>

      {/* API Usage */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${OMI_CYAN}15` }}>
            <Activity size={16} style={{ color: OMI_CYAN }} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-txt">API Info</h3>
            <p className="text-xs text-txt-muted">Worker proxy at localhost:8787</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3 pt-1">
            <div>
              <p className="text-[10px] text-txt-muted uppercase tracking-wider">Proxy</p>
              <p className="text-sm font-semibold text-txt mt-0.5">localhost:8787</p>
            </div>
            <div>
              <p className="text-[10px] text-txt-muted uppercase tracking-wider">Auth</p>
              <p className="text-sm font-semibold text-txt mt-0.5">Server-side</p>
            </div>
            <div>
              <p className="text-[10px] text-txt-muted uppercase tracking-wider">Status</p>
              <p className="text-sm font-semibold mt-0.5" style={{ color: status.color }}>
                {connectionStatus === 'connected' ? 'Active' : connectionStatus === 'testing' ? 'Checking...' : 'Unknown'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-txt mb-4">Data Management</h3>

        <div className="space-y-3">
          {/* Export */}
          <div className="flex items-center justify-between p-3 bg-surface/50 rounded-lg border border-surface-border/50">
            <div>
              <p className="text-sm text-txt font-medium">Export Data</p>
              <p className="text-xs text-txt-muted mt-0.5">Download all conversations, memories, and actions as JSON</p>
            </div>
            <button
              onClick={handleExport}
              disabled={exporting}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white/5 border border-surface-border text-txt hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              {exporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              {exporting ? 'Exporting...' : 'Export'}
            </button>
          </div>

          {/* Clear Data */}
          <div className="flex items-center justify-between p-3 bg-surface/50 rounded-lg border border-surface-border/50">
            <div>
              <p className="text-sm text-txt font-medium">Clear Local Data</p>
              <p className="text-xs text-txt-muted mt-0.5">Remove stored token and local settings</p>
            </div>
            {!showClearConfirm ? (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors"
              >
                <Trash2 size={14} />
                Clear Data
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-xs text-amber-400 mr-2">
                  <AlertTriangle size={12} />
                  Are you sure?
                </div>
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 border border-surface-border text-txt-muted hover:text-txt transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    handleClearToken()
                    setShowClearConfirm(false)
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 transition-colors"
                >
                  Confirm Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
