import { LayoutGrid, List, Table2 } from 'lucide-react'

const MODES = [
  { key: 'tiles', Icon: LayoutGrid, label: 'Tiles' },
  { key: 'list', Icon: List, label: 'List' },
  { key: 'column', Icon: Table2, label: 'Table' },
]

export default function ViewToggle({ value, onChange }) {
  return (
    <div className="flex items-center gap-1 rounded-lg p-0.5"
      style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
      {MODES.map(({ key, Icon, label }) => {
        const active = value === key
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            title={label}
            aria-label={label}
            aria-pressed={active}
            className="flex items-center justify-center w-7 h-7 rounded transition-colors"
            style={{
              background: active ? 'var(--gold-dim)' : 'transparent',
              color: active ? 'var(--gold)' : 'var(--text-muted)',
              border: active ? '1px solid var(--gold-border)' : '1px solid transparent',
            }}
          >
            <Icon size={14} />
          </button>
        )
      })}
    </div>
  )
}
