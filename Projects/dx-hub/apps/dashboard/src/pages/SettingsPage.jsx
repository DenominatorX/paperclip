import useSettingsStore from '@/stores/useSettingsStore'
import { Settings, Thermometer, RefreshCw, Monitor } from 'lucide-react'

export default function SettingsPage() {
  const { temperatureUnit, setTemperatureUnit, autoRefreshInterval, setAutoRefreshInterval } = useSettingsStore()

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-txt flex items-center gap-2">
          <Settings size={20} /> Global Settings
        </h1>
        <p className="text-sm text-txt-muted mt-1">Configure app-wide preferences</p>
      </div>

      <div className="glass-card divide-y divide-surface-border">
        {/* Temperature Unit */}
        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Thermometer size={18} className="text-txt-muted" />
            <div>
              <div className="text-sm font-medium text-txt">Temperature Unit</div>
              <div className="text-xs text-txt-muted">Used across Oura and Govee dashboards</div>
            </div>
          </div>
          <div className="flex bg-surface rounded-lg p-0.5 border border-surface-border">
            {['F', 'C'].map((unit) => (
              <button
                key={unit}
                onClick={() => setTemperatureUnit(unit)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  temperatureUnit === unit ? 'bg-white/10 text-txt' : 'text-txt-muted hover:text-txt-secondary'
                }`}
              >
                °{unit}
              </button>
            ))}
          </div>
        </div>

        {/* Auto-refresh interval */}
        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <RefreshCw size={18} className="text-txt-muted" />
            <div>
              <div className="text-sm font-medium text-txt">Auto-refresh Interval</div>
              <div className="text-xs text-txt-muted">How often to poll for new data</div>
            </div>
          </div>
          <div className="flex bg-surface rounded-lg p-0.5 border border-surface-border">
            {[
              { label: '30s', value: 30000 },
              { label: '1m', value: 60000 },
              { label: '5m', value: 300000 },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setAutoRefreshInterval(opt.value)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  autoRefreshInterval === opt.value ? 'bg-white/10 text-txt' : 'text-txt-muted hover:text-txt-secondary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Version */}
        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Monitor size={18} className="text-txt-muted" />
            <div>
              <div className="text-sm font-medium text-txt">Version</div>
              <div className="text-xs text-txt-muted">DX Hub v0.1.0</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
