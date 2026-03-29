import { useParams, useNavigate } from 'react-router-dom'
import CircularScore from '../components/CircularScore'
import ScoreBar from '../components/ScoreBar'
import { mockFitScores } from '../mocks/scores'
import { mockJobs } from '../mocks/jobs'

export default function FitScorePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const job = mockJobs.find((j) => j.id === id)
  const score = mockFitScores[id ?? ''] ?? mockFitScores['job-1']

  if (!job) {
    return (
      <div style={pageStyle}>
        <div style={{ textAlign: 'center', padding: '80px 24px', color: '#64748B' }}>
          <p>Job not found.</p>
          <button onClick={() => navigate('/jobs')} style={backButtonStyle}>
            ← Back to Jobs
          </button>
        </div>
      </div>
    )
  }

  const displayScore = score ?? mockFitScores['job-1']

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>

        {/* Back + header */}
        <button onClick={() => navigate('/jobs')} style={backButtonStyle}>
          ← Back to Jobs
        </button>

        <div style={{ marginBottom: 32, marginTop: 20 }}>
          <div
            style={{
              display: 'inline-block',
              padding: '4px 12px',
              borderRadius: 20,
              background: 'rgba(34,197,94,0.1)',
              border: '1px solid rgba(34,197,94,0.2)',
              fontSize: 12,
              fontWeight: 600,
              color: '#22C55E',
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
              marginBottom: 12,
            }}
          >
            Fit Analysis
          </div>
          <h1 style={{ margin: '0 0 4px', fontSize: 28, fontWeight: 800, letterSpacing: '-0.4px' }}>
            {job.title}
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: 15 }}>
            {job.company} · {job.location}
          </p>
        </div>

        {/* Main grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 24, alignItems: 'start' }}>

          {/* Left — Overall score */}
          <div>
            <div
              className="animate-fade-in"
              style={{
                ...cardStyle,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '36px 24px',
                gap: 24,
              }}
            >
              <CircularScore score={displayScore.overall} size={180} strokeWidth={14} label="Overall Fit" />

              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <ScoreBar label="Skills Match" score={displayScore.dimensions.skills} delay={200} />
                <ScoreBar label="Experience" score={displayScore.dimensions.experience} delay={350} />
                <ScoreBar label="Culture Fit" score={displayScore.dimensions.culture} delay={500} />
                <ScoreBar label="Compensation" score={displayScore.dimensions.compensation} delay={650} />
              </div>
            </div>
          </div>

          {/* Right — Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

            {/* Gap Analysis */}
            <div className="animate-fade-in" style={{ ...cardStyle, animationDelay: '100ms' }}>
              <h3 style={sectionTitleStyle}>Gap Analysis</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {displayScore.matchedSkills.map((skill) => (
                  <div key={skill} style={skillRowStyle(true)}>
                    <span style={{ color: '#22C55E', fontWeight: 700 }}>✓</span>
                    <span style={{ fontSize: 14, color: '#86EFAC' }}>{skill}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 11, color: '#22C55E', background: 'rgba(34,197,94,0.1)', padding: '2px 7px', borderRadius: 4 }}>
                      Matched
                    </span>
                  </div>
                ))}
                {displayScore.missingSkills.map((skill) => (
                  <div key={skill} style={skillRowStyle(false)}>
                    <span style={{ color: '#EF4444', fontWeight: 700 }}>✗</span>
                    <span style={{ fontSize: 14, color: '#FDA4A4' }}>{skill}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 11, color: '#EF4444', background: 'rgba(239,68,68,0.1)', padding: '2px 7px', borderRadius: 4 }}>
                      Missing
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div className="animate-fade-in" style={{ ...cardStyle, animationDelay: '200ms' }}>
              <h3 style={sectionTitleStyle}>Recommendations</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {displayScore.recommendations.map((rec, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      gap: 10,
                      padding: '10px 12px',
                      background: 'rgba(251,191,36,0.06)',
                      border: '1px solid rgba(251,191,36,0.15)',
                      borderRadius: 8,
                    }}
                  >
                    <span style={{ color: '#F59E0B', fontSize: 14, flexShrink: 0, marginTop: 1 }}>💡</span>
                    <span style={{ fontSize: 13, color: '#CBD5E1', lineHeight: 1.5 }}>{rec}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <button
              onClick={() => navigate(`/jobs/${id}/tailor`)}
              className="animate-pulse-green"
              style={{
                padding: '15px 24px',
                borderRadius: 11,
                border: 'none',
                background: 'linear-gradient(135deg, #22C55E, #16A34A)',
                color: '#fff',
                fontSize: 15,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <span>✨</span> Tailor My Resume
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const pageStyle: React.CSSProperties = {
  minHeight: 'calc(100vh - 60px)',
  background: 'radial-gradient(ellipse at 30% 0%, rgba(34,197,94,0.05) 0%, transparent 50%), #0F172A',
}
const cardStyle: React.CSSProperties = {
  background: 'rgba(30,41,59,0.5)',
  border: '1px solid rgba(148,163,184,0.1)',
  borderRadius: 14,
  padding: '20px',
}
const sectionTitleStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  color: '#475569',
  textTransform: 'uppercase',
  letterSpacing: '0.8px',
  margin: '0 0 14px',
}
const backButtonStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: '#64748B',
  fontSize: 14,
  cursor: 'pointer',
  padding: '0',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
}
const skillRowStyle = (matched: boolean): React.CSSProperties => ({
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '7px 10px',
  background: matched ? 'rgba(34,197,94,0.05)' : 'rgba(239,68,68,0.05)',
  border: `1px solid ${matched ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)'}`,
  borderRadius: 7,
})
