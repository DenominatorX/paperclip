import { Link } from 'react-router-dom'
import { Heart, Mic, Lightbulb, ArrowRight, Moon, Activity, Brain, MessageSquare, BookOpen, Cpu, Zap, TrendingUp } from 'lucide-react'
import useOuraStore from '@/stores/useOuraStore'
import useOmiStore from '@/stores/useOmiStore'
import useGoveeStore from '@/stores/useGoveeStore'

function ServiceCard({ title, description, icon: Icon, color, to, isConnected, stats, features }) {
  return (
    <Link
      to={to}
      className="glass-card-hover p-6 group relative overflow-hidden"
    >
      {/* Gradient background accent */}
      <div
        className="absolute top-0 right-0 w-40 h-40 rounded-full blur-3xl opacity-10 group-hover:opacity-20 transition-opacity"
        style={{ backgroundColor: color }}
      />

      <div className="relative">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${color}15` }}
          >
            <Icon size={24} style={{ color }} />
          </div>
          <div className="flex items-center gap-2">
            <span
              className="badge text-[10px]"
              style={{
                backgroundColor: isConnected ? 'rgba(74,222,128,0.15)' : 'rgba(107,117,133,0.15)',
                color: isConnected ? '#4ade80' : '#6b7585',
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              {isConnected ? 'Connected' : 'Not Connected'}
            </span>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-lg font-bold text-txt mb-1">{title}</h2>
        <p className="text-sm text-txt-muted mb-4 leading-relaxed">{description}</p>

        {/* Stats row */}
        {stats && (
          <div className="grid grid-cols-3 gap-3 mb-4">
            {stats.map((stat, i) => (
              <div key={i} className="bg-surface/50 rounded-lg p-2.5">
                <div className="text-lg font-bold text-txt">{stat.value}</div>
                <div className="text-[10px] text-txt-muted uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Feature pills */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {features.map((f, i) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded-full text-[10px] font-medium border"
              style={{
                borderColor: `${color}30`,
                color: `${color}cc`,
                backgroundColor: `${color}08`,
              }}
            >
              {f}
            </span>
          ))}
        </div>

        {/* CTA */}
        <div
          className="flex items-center gap-1.5 text-sm font-medium group-hover:gap-2.5 transition-all"
          style={{ color }}
        >
          Open Dashboard
          <ArrowRight size={14} />
        </div>
      </div>
    </Link>
  )
}

function QuickStat({ label, value, icon: Icon, color }) {
  return (
    <div className="glass-card p-4 flex items-center gap-3">
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${color}15` }}
      >
        <Icon size={18} style={{ color }} />
      </div>
      <div>
        <div className="text-lg font-bold text-txt">{value}</div>
        <div className="text-xs text-txt-muted">{label}</div>
      </div>
    </div>
  )
}

export default function HomePage() {
  const ouraConnected = useOuraStore((s) => s.isConnected)
  const omiConnected = useOmiStore((s) => s.isConnected)
  const goveeConnected = useGoveeStore((s) => s.isConnected)

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-gold to-yellow-600 flex items-center justify-center">
            <Zap size={20} className="text-black" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-txt">Welcome to DX Hub</h1>
            <p className="text-sm text-txt-muted">Your unified command center for health, AI, and smart home</p>
          </div>
        </div>
      </div>

      {/* Quick overview stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <QuickStat label="Services Connected" value={[ouraConnected, omiConnected, goveeConnected].filter(Boolean).length + '/3'} icon={Zap} color="#d4af37" />
        <QuickStat label="Health Score" value="—" icon={TrendingUp} color="#8b5cf6" />
        <QuickStat label="Conversations" value="—" icon={MessageSquare} color="#06b6d4" />
        <QuickStat label="Devices" value="—" icon={Lightbulb} color="#22c55e" />
      </div>

      {/* Service cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <ServiceCard
          title="Oura Ring"
          description="Track sleep quality, readiness, heart rate variability, stress, and body metrics from your Oura Ring."
          icon={Heart}
          color="#8b5cf6"
          to="/oura"
          isConnected={ouraConnected}
          stats={[
            { value: '—', label: 'Sleep Score' },
            { value: '—', label: 'Readiness' },
            { value: '—', label: 'HRV' },
          ]}
          features={['Sleep Stages', 'HRV Analysis', 'Readiness Score', 'SpO2', 'Stress', 'VO2 Max', 'Temperature', 'Workouts']}
        />

        <ServiceCard
          title="OMI AI"
          description="Explore AI-captured conversations, memories, and action items from your OMI wearable pendant."
          icon={Mic}
          color="#06b6d4"
          to="/omi"
          isConnected={omiConnected}
          stats={[
            { value: '—', label: 'Conversations' },
            { value: '—', label: 'Memories' },
            { value: '—', label: 'Actions' },
          ]}
          features={['Conversations', 'Transcripts', 'Memories', 'Action Items', 'Speaker ID', 'Categories', 'Analytics']}
        />

        <ServiceCard
          title="Govee Home"
          description="Control smart lights, monitor sensors, apply scenes, and manage all your Govee IoT devices."
          icon={Lightbulb}
          color="#22c55e"
          to="/govee"
          isConnected={goveeConnected}
          stats={[
            { value: '—', label: 'Devices' },
            { value: '—', label: 'Online' },
            { value: '—', label: 'Scenes' },
          ]}
          features={['RGB Control', 'Brightness', 'Scenes', 'Segments', 'Temp Sensors', 'Humidity', 'Schedules', 'Rooms']}
        />
      </div>

      {/* Getting started hint */}
      {![ouraConnected, omiConnected, goveeConnected].some(Boolean) && (
        <div className="glass-card p-6 border-l-4 border-accent-gold">
          <h3 className="text-sm font-semibold text-accent-gold mb-1">Getting Started</h3>
          <p className="text-sm text-txt-muted">
            Connect your services by navigating to each dashboard's Settings page. You'll need your API keys or OAuth credentials to get started.
          </p>
        </div>
      )}
    </div>
  )
}
