import { useState, useEffect } from 'react'
import { CheckCircle, XCircle, ArrowLeft, Shield, RefreshCw, ToggleLeft, ToggleRight } from 'lucide-react'
import { listUsers, approveUser, rejectUser, updateUserTools } from '../api/admin'

const ALL_TOOLS = [
  { id: 'lumina', label: 'Lumina' },
  { id: 'nexus', label: 'LuminaNexus' },
  { id: 'beach', label: 'EchoHome' },
  { id: 'dx-chat', label: 'DX Chat' },
  { id: 'cortex', label: 'Central Cortex' },
  { id: 'spectarget', label: 'SpecTarget' },
  { id: 'maxtarget', label: 'MaxTarget' },
  { id: 'legal', label: 'Case Review' },
  { id: 'health', label: 'Health Research' },
  { id: 'dx-hub', label: 'DX Hub' },
  { id: 'plans', label: 'Plans & Docs' },
]

function StatusBadge({ status }) {
  const styles = {
    active:  { background: 'rgba(74,222,128,0.12)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.25)' },
    pending: { background: 'rgba(251,191,36,0.12)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.25)' },
    rejected:{ background: 'rgba(248,113,113,0.12)', color: '#f87171', border: '1px solid rgba(248,113,113,0.25)' },
  }
  return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full capitalize"
      style={styles[status] || styles.pending}>
      {status}
    </span>
  )
}

function ToolToggle({ toolId, label, checked, onChange }) {
  return (
    <button
      onClick={() => onChange(toolId, !checked)}
      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
      style={{
        background: checked ? 'rgba(212,175,55,0.15)' : 'var(--bg)',
        border: checked ? '1px solid rgba(212,175,55,0.3)' : '1px solid var(--border)',
        color: checked ? 'var(--gold)' : 'var(--text-muted)',
      }}
    >
      {checked ? <ToggleRight size={13} /> : <ToggleLeft size={13} />}
      {label}
    </button>
  )
}

export default function AdminPanel({ token, onBack }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [approveTools, setApproveTools] = useState({}) // userId → Set of toolIds
  const [working, setWorking] = useState({}) // userId → bool

  async function load() {
    setLoading(true)
    setError('')
    try {
      const data = await listUsers(token)
      setUsers(data.users)
      // Initialize tool selections for pending users
      const init = {}
      for (const u of data.users) {
        if (u.status === 'pending') init[u.id] = new Set()
        else if (u.status === 'active' && !u.is_admin && u.tools) init[u.id] = new Set(u.tools)
      }
      setApproveTools(init)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  function toggleTool(userId, toolId, checked) {
    setApproveTools(prev => {
      const next = new Set(prev[userId] || [])
      if (checked) next.add(toolId)
      else next.delete(toolId)
      return { ...prev, [userId]: next }
    })
  }

  async function handleApprove(userId) {
    setWorking(w => ({ ...w, [userId]: true }))
    try {
      const tools = [...(approveTools[userId] || [])]
      await approveUser(token, userId, tools)
      await load()
    } catch (e) { setError(e.message) }
    finally { setWorking(w => ({ ...w, [userId]: false })) }
  }

  async function handleReject(userId) {
    setWorking(w => ({ ...w, [userId]: true }))
    try {
      await rejectUser(token, userId)
      await load()
    } catch (e) { setError(e.message) }
    finally { setWorking(w => ({ ...w, [userId]: false })) }
  }

  async function handleSaveTools(userId) {
    setWorking(w => ({ ...w, [userId]: true }))
    try {
      const tools = [...(approveTools[userId] || [])]
      await updateUserTools(token, userId, tools)
      await load()
    } catch (e) { setError(e.message) }
    finally { setWorking(w => ({ ...w, [userId]: false })) }
  }

  const pending = users.filter(u => u.status === 'pending')
  const active  = users.filter(u => u.status === 'active' && !u.is_admin)
  const others  = users.filter(u => u.status === 'rejected')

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
          <Shield size={14} style={{ color: 'var(--gold)' }} />
          <span className="font-bold text-sm" style={{ color: 'var(--gold)', fontFamily: 'Georgia, serif' }}>Admin Panel</span>
        </div>
        <button onClick={load} className="ml-2 p-1.5 rounded-lg" style={{ color: 'var(--text-muted)' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <RefreshCw size={14} />
        </button>
      </header>

      <main className="flex-1 px-4 py-6 sm:px-6 max-w-3xl mx-auto w-full">
        {error && (
          <div className="rounded-lg px-4 py-3 mb-4 text-sm"
            style={{ background: 'var(--error-dim)', color: 'var(--error)', border: '1px solid rgba(232,85,85,0.2)' }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 rounded-full border-2 animate-spin"
              style={{ borderColor: 'var(--gold-border)', borderTopColor: 'var(--gold)' }} />
          </div>
        ) : (
          <>
            {/* Pending section */}
            {pending.length > 0 && (
              <section className="mb-8">
                <h2 className="text-xs font-bold uppercase tracking-widest mb-4"
                  style={{ color: '#fbbf24' }}>
                  Pending Approval ({pending.length})
                </h2>
                <div className="flex flex-col gap-4">
                  {pending.map(u => (
                    <div key={u.id} className="rounded-2xl p-4"
                      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{u.email}</p>
                          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                            Registered {new Date(u.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <StatusBadge status={u.status} />
                      </div>

                      <p className="text-xs mb-2 font-semibold" style={{ color: 'var(--text-muted)' }}>
                        Grant access to:
                      </p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {ALL_TOOLS.map(t => (
                          <ToolToggle
                            key={t.id}
                            toolId={t.id}
                            label={t.label}
                            checked={(approveTools[u.id] || new Set()).has(t.id)}
                            onChange={(toolId, checked) => toggleTool(u.id, toolId, checked)}
                          />
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(u.id)}
                          disabled={working[u.id]}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-opacity"
                          style={{ background: 'rgba(74,222,128,0.15)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.3)', opacity: working[u.id] ? 0.6 : 1 }}>
                          <CheckCircle size={12} /> Approve
                        </button>
                        <button
                          onClick={() => handleReject(u.id)}
                          disabled={working[u.id]}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-opacity"
                          style={{ background: 'rgba(248,113,113,0.12)', color: '#f87171', border: '1px solid rgba(248,113,113,0.25)', opacity: working[u.id] ? 0.6 : 1 }}>
                          <XCircle size={12} /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Active users */}
            {active.length > 0 && (
              <section className="mb-8">
                <h2 className="text-xs font-bold uppercase tracking-widest mb-4"
                  style={{ color: 'var(--text-muted)' }}>
                  Active Users ({active.length})
                </h2>
                <div className="flex flex-col gap-4">
                  {active.map(u => (
                    <div key={u.id} className="rounded-2xl p-4"
                      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{u.email}</p>
                          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                            Joined {new Date(u.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <StatusBadge status={u.status} />
                      </div>

                      <p className="text-xs mb-2 font-semibold" style={{ color: 'var(--text-muted)' }}>
                        Tool access:
                      </p>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {ALL_TOOLS.map(t => (
                          <ToolToggle
                            key={t.id}
                            toolId={t.id}
                            label={t.label}
                            checked={(approveTools[u.id] || new Set()).has(t.id)}
                            onChange={(toolId, checked) => toggleTool(u.id, toolId, checked)}
                          />
                        ))}
                      </div>
                      <button
                        onClick={() => handleSaveTools(u.id)}
                        disabled={working[u.id]}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-opacity"
                        style={{ background: 'var(--gold-dim)', color: 'var(--gold)', border: '1px solid var(--gold-border)', opacity: working[u.id] ? 0.6 : 1 }}>
                        {working[u.id] ? 'Saving…' : 'Save Access'}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Rejected */}
            {others.length > 0 && (
              <section>
                <h2 className="text-xs font-bold uppercase tracking-widest mb-4"
                  style={{ color: 'var(--text-muted)' }}>
                  Rejected ({others.length})
                </h2>
                <div className="flex flex-col gap-2">
                  {others.map(u => (
                    <div key={u.id} className="rounded-xl px-4 py-3 flex items-center justify-between"
                      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{u.email}</p>
                      <StatusBadge status={u.status} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {pending.length === 0 && active.length === 0 && (
              <div className="text-center py-16">
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No users yet.</p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
