import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProfileStore, parseResumeText } from '../store/profileStore'
import { mockProfile } from '../mocks/profile'

type Step = 'input' | 'refining' | 'preview'
type InputMode = 'upload' | 'paste'

const CHAT_PROMPTS = [
  'Tell me about your most impactful project in the last 2 years.',
  'What\'s your target role and why?',
  'What\'s your preferred tech stack and why?',
  'Any specific industries or company sizes you\'re targeting?',
]

export default function ProfilePage() {
  const navigate = useNavigate()
  const { setProfile, setLoading, isLoading } = useProfileStore()

  const [step, setStep] = useState<Step>('input')
  const [inputMode, setInputMode] = useState<InputMode>('paste')
  const [resumeText, setResumeText] = useState('')
  const [chatMessages, setChatMessages] = useState<{ role: 'system' | 'user'; text: string }[]>([
    { role: 'system', text: CHAT_PROMPTS[0] },
  ])
  const [chatInput, setChatInput] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleParse = useCallback(async () => {
    if (!resumeText.trim()) return
    setLoading(true)
    setStep('refining')
    const profile = await parseResumeText(resumeText)
    setProfile(profile)
    setLoading(false)
    setStep('preview')
  }, [resumeText, setLoading, setProfile])

  const handleChatSend = () => {
    if (!chatInput.trim()) return
    const nextMessages = [...chatMessages, { role: 'user' as const, text: chatInput }]
    const idx = Math.floor(nextMessages.filter((m) => m.role === 'user').length % CHAT_PROMPTS.length)
    nextMessages.push({ role: 'system' as const, text: CHAT_PROMPTS[idx] })
    setChatMessages(nextMessages)
    setChatInput('')
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      setResumeText(`[Uploaded: ${file.name}]\n\nPaste or type your resume content here to simulate parsing.`)
    }
  }

  const handleUseDemoProfile = () => {
    setProfile(mockProfile)
    setStep('preview')
  }

  if (step === 'refining') {
    return (
      <div style={pageStyle}>
        <div style={centeredCardStyle}>
          <div style={{ textAlign: 'center', padding: '48px 32px' }}>
            <div style={spinnerStyle} />
            <h2 style={{ margin: '24px 0 8px', fontSize: 20, fontWeight: 700, color: '#F1F5F9' }}>
              Parsing your resume...
            </h2>
            <p style={{ color: '#64748B', fontSize: 14 }}>
              Extracting skills, experience, and career paths
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (step === 'preview') {
    return <ProfilePreview onContinue={() => navigate('/jobs')} />
  }

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '48px 24px' }}>
        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div style={badgeStyle}>Step 1 of 4</div>
          <h1 style={{ margin: '12px 0 8px', fontSize: 32, fontWeight: 800, letterSpacing: '-0.5px' }}>
            Build Your Profile
          </h1>
          <p style={{ color: '#64748B', fontSize: 16, margin: 0 }}>
            Upload your resume or paste it below — we'll extract everything automatically.
          </p>
        </div>

        {/* Mode toggle */}
        <div style={modeToggleStyle}>
          {(['upload', 'paste'] as InputMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setInputMode(mode)}
              style={{
                ...modeButtonStyle,
                background: inputMode === mode ? 'rgba(34,197,94,0.12)' : 'transparent',
                color: inputMode === mode ? '#22C55E' : '#64748B',
                borderColor: inputMode === mode ? 'rgba(34,197,94,0.3)' : 'transparent',
              }}
            >
              {mode === 'upload' ? '📎 Upload File' : '✏️ Paste Text'}
            </button>
          ))}
        </div>

        {/* Upload zone */}
        {inputMode === 'upload' && (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${dragOver ? '#22C55E' : 'rgba(148,163,184,0.2)'}`,
              borderRadius: 14,
              padding: '56px 32px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s',
              background: dragOver ? 'rgba(34,197,94,0.04)' : 'rgba(30,41,59,0.3)',
              marginBottom: 24,
            }}
          >
            <div style={{ fontSize: 40, marginBottom: 16 }}>📄</div>
            <p style={{ color: '#F1F5F9', fontSize: 16, fontWeight: 600, margin: '0 0 6px' }}>
              Drop your resume here
            </p>
            <p style={{ color: '#475569', fontSize: 13, margin: 0 }}>PDF or DOCX · up to 10MB</p>
            <input ref={fileInputRef} type="file" accept=".pdf,.docx" style={{ display: 'none' }} />
          </div>
        )}

        {/* Paste zone */}
        {inputMode === 'paste' && (
          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your resume here..."
            style={{
              width: '100%',
              height: 280,
              padding: '16px',
              background: 'rgba(30,41,59,0.5)',
              border: '1px solid rgba(148,163,184,0.12)',
              borderRadius: 12,
              color: '#F1F5F9',
              fontSize: 14,
              fontFamily: "'SF Mono', 'JetBrains Mono', Consolas, monospace",
              lineHeight: 1.7,
              resize: 'vertical',
              outline: 'none',
              transition: 'border-color 0.2s',
              marginBottom: 24,
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'rgba(34,197,94,0.4)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(148,163,184,0.12)' }}
          />
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={handleParse}
            disabled={!resumeText.trim() && inputMode === 'paste'}
            style={{
              flex: 1,
              padding: '14px 24px',
              borderRadius: 10,
              border: 'none',
              background: resumeText.trim() || inputMode === 'upload'
                ? 'linear-gradient(135deg, #22C55E, #16A34A)'
                : 'rgba(148,163,184,0.1)',
              color: resumeText.trim() || inputMode === 'upload' ? '#fff' : '#475569',
              fontSize: 15,
              fontWeight: 700,
              cursor: resumeText.trim() || inputMode === 'upload' ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s',
            }}
          >
            Parse Resume →
          </button>
          <button
            onClick={handleUseDemoProfile}
            style={{
              padding: '14px 20px',
              borderRadius: 10,
              border: '1px solid rgba(148,163,184,0.15)',
              background: 'transparent',
              color: '#94A3B8',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Use Demo
          </button>
        </div>

        {/* Chat refinement */}
        <div style={{ marginTop: 48 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#F1F5F9', margin: '0 0 4px' }}>
            Chat Refinement
          </h2>
          <p style={{ color: '#475569', fontSize: 13, margin: '0 0 16px' }}>
            Tell us more to improve your profile accuracy
          </p>
          <div
            style={{
              background: 'rgba(30,41,59,0.4)',
              border: '1px solid rgba(148,163,184,0.1)',
              borderRadius: 12,
              overflow: 'hidden',
            }}
          >
            {/* Messages */}
            <div style={{ padding: 16, maxHeight: 220, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  style={{
                    alignSelf: msg.role === 'system' ? 'flex-start' : 'flex-end',
                    maxWidth: '80%',
                    padding: '10px 14px',
                    borderRadius: msg.role === 'system' ? '4px 12px 12px 12px' : '12px 4px 12px 12px',
                    background: msg.role === 'system' ? 'rgba(34,197,94,0.1)' : 'rgba(148,163,184,0.1)',
                    border: `1px solid ${msg.role === 'system' ? 'rgba(34,197,94,0.2)' : 'rgba(148,163,184,0.12)'}`,
                    fontSize: 13,
                    color: msg.role === 'system' ? '#86EFAC' : '#CBD5E1',
                    lineHeight: 1.5,
                  }}
                >
                  {msg.text}
                </div>
              ))}
            </div>
            {/* Input */}
            <div style={{ display: 'flex', borderTop: '1px solid rgba(148,163,184,0.1)' }}>
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
                placeholder="Type your answer..."
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  background: 'transparent',
                  border: 'none',
                  color: '#F1F5F9',
                  fontSize: 14,
                  outline: 'none',
                }}
              />
              <button
                onClick={handleChatSend}
                style={{
                  padding: '12px 18px',
                  background: 'rgba(34,197,94,0.1)',
                  border: 'none',
                  color: '#22C55E',
                  fontSize: 16,
                  cursor: 'pointer',
                }}
              >
                ↑
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ProfilePreview({ onContinue }: { onContinue: () => void }) {
  const { profile } = useProfileStore()
  if (!profile) return null

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '48px 24px' }}>
        <div style={{ marginBottom: 32 }}>
          <div style={badgeStyle}>Profile Ready</div>
          <h1 style={{ margin: '12px 0 8px', fontSize: 32, fontWeight: 800, letterSpacing: '-0.5px' }}>
            Looking good, {profile.name.split(' ')[0]}
          </h1>
          <p style={{ color: '#64748B', fontSize: 15, margin: 0 }}>
            Review your extracted profile before searching for jobs.
          </p>
        </div>

        {/* Profile card */}
        <div style={cardStyle}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                background: 'linear-gradient(135deg, #22C55E, #16A34A)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                fontWeight: 800,
                color: '#fff',
              }}
            >
              {profile.name.charAt(0)}
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#F1F5F9' }}>{profile.name}</div>
              <div style={{ fontSize: 13, color: '#64748B' }}>{profile.headline}</div>
            </div>
          </div>

          {/* Skills */}
          <div style={{ marginBottom: 24 }}>
            <h3 style={sectionLabelStyle}>Skills ({profile.skills.length})</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {profile.skills.map((skill) => (
                <span key={skill} style={skillChipStyle}>{skill}</span>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div style={{ marginBottom: 24 }}>
            <h3 style={sectionLabelStyle}>Experience</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {profile.experience.map((exp, i) => (
                <div key={i} style={timelineItemStyle}>
                  <div style={timelineDotStyle} />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#F1F5F9' }}>{exp.title}</div>
                    <div style={{ fontSize: 13, color: '#22C55E', fontWeight: 500 }}>{exp.company}</div>
                    <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                      {exp.startDate} — {exp.endDate ?? 'Present'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Education */}
          <div>
            <h3 style={sectionLabelStyle}>Education</h3>
            {profile.education.map((edu, i) => (
              <div key={i} style={{ fontSize: 14, color: '#94A3B8' }}>
                {edu.institution} — {edu.degree} {edu.field}, {edu.year}
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onContinue}
          style={primaryButtonStyle}
        >
          Find Jobs →
        </button>
      </div>
    </div>
  )
}

// Shared styles
const pageStyle: React.CSSProperties = {
  minHeight: 'calc(100vh - 60px)',
  background: 'radial-gradient(ellipse at 50% 0%, rgba(34,197,94,0.06) 0%, transparent 60%), #0F172A',
}
const centeredCardStyle: React.CSSProperties = {
  maxWidth: 480,
  margin: '80px auto',
  background: 'rgba(30,41,59,0.6)',
  border: '1px solid rgba(148,163,184,0.1)',
  borderRadius: 16,
}
const spinnerStyle: React.CSSProperties = {
  width: 44,
  height: 44,
  border: '3px solid rgba(34,197,94,0.15)',
  borderTopColor: '#22C55E',
  borderRadius: '50%',
  animation: 'spin 0.8s linear infinite',
  margin: '0 auto',
}
const badgeStyle: React.CSSProperties = {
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
}
const modeToggleStyle: React.CSSProperties = {
  display: 'flex',
  gap: 8,
  marginBottom: 20,
  padding: 4,
  background: 'rgba(30,41,59,0.5)',
  border: '1px solid rgba(148,163,184,0.1)',
  borderRadius: 10,
  width: 'fit-content',
}
const modeButtonStyle: React.CSSProperties = {
  padding: '8px 18px',
  borderRadius: 7,
  border: '1px solid transparent',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'all 0.15s',
}
const cardStyle: React.CSSProperties = {
  background: 'rgba(30,41,59,0.5)',
  border: '1px solid rgba(148,163,184,0.1)',
  borderRadius: 14,
  padding: '24px',
  marginBottom: 24,
}
const sectionLabelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  color: '#475569',
  textTransform: 'uppercase',
  letterSpacing: '1px',
  margin: '0 0 10px',
}
const skillChipStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '4px 10px',
  borderRadius: 5,
  background: 'rgba(34,197,94,0.08)',
  border: '1px solid rgba(34,197,94,0.18)',
  fontSize: 12,
  color: '#86EFAC',
  fontWeight: 500,
}
const timelineItemStyle: React.CSSProperties = {
  display: 'flex',
  gap: 12,
  alignItems: 'flex-start',
}
const timelineDotStyle: React.CSSProperties = {
  width: 8,
  height: 8,
  borderRadius: '50%',
  background: '#22C55E',
  marginTop: 5,
  flexShrink: 0,
}
const primaryButtonStyle: React.CSSProperties = {
  width: '100%',
  padding: '14px 24px',
  borderRadius: 10,
  border: 'none',
  background: 'linear-gradient(135deg, #22C55E, #16A34A)',
  color: '#fff',
  fontSize: 15,
  fontWeight: 700,
  cursor: 'pointer',
}
