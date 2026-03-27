import { useState, useRef, useEffect } from 'react'
import { Columns } from 'lucide-react'

export const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'category', label: 'Category' },
  { key: 'description', label: 'Description' },
  { key: 'access', label: 'Access' },
  { key: 'project_id', label: 'Project / Issue' },
  { key: 'requestor_info', label: 'Requestor' },
  { key: 'created_at', label: 'Date Created' },
  { key: 'updated_at', label: 'Last Modified' },
]

export default function ColumnVisibilityMenu({ visibility, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function handle(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  function toggle(key) {
    onChange({ ...visibility, [key]: !visibility[key] })
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        aria-label="Toggle column visibility"
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
        style={{
          background: open ? 'var(--gold-dim)' : 'var(--bg-elevated)',
          color: open ? 'var(--gold)' : 'var(--text-muted)',
          border: `1px solid ${open ? 'var(--gold-border)' : 'var(--border)'}`,
        }}
      >
        <Columns size={13} />
        Columns
      </button>

      {open && (
        <div
          className="absolute right-0 mt-1 rounded-xl py-2 z-30"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            minWidth: '170px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          }}
        >
          {COLUMNS.map(({ key, label }) => (
            <label
              key={key}
              className="flex items-center gap-2.5 px-4 py-2 cursor-pointer text-xs select-none"
              style={{ color: visibility[key] ? 'var(--text)' : 'var(--text-muted)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <input
                type="checkbox"
                checked={!!visibility[key]}
                onChange={() => toggle(key)}
                style={{ accentColor: 'var(--gold)', cursor: 'pointer' }}
              />
              {label}
            </label>
          ))}
        </div>
      )}
    </div>
  )
}
