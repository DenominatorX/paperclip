import { useState, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProfileStore, parseResumeText } from '../store/profileStore'
import type { Profile } from '../types'
import { mockProfile } from '../mocks/profile'

type InputMode = 'upload' | 'paste'
type ParseState = 'idle' | 'parsing' | 'done'

export default function ProfilePage() {
  const navigate = useNavigate()
  const { setProfile, hasProfile, profile } = useProfileStore()

  const [mode, setMode] = useState<InputMode>('upload')
  const [pasteText, setPasteText] = useState('')
  const [parseState, setParseState] = useState<ParseState>(hasProfile ? 'done' : 'idle')
  const [parsedProfile, setParsedProfile] = useState<Profile | null>(profile)
  const [isDragging, setIsDragging] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [chatMessage, setChatMessage] = useState('')
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai'; text: string }[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleParse = useCallback(async (text: string) => {
    setParseState('parsing')
    try {
      const result = await parseResumeText(text)
      setParsedProfile(result)
      setProfile(result)
      setParseState('done')
    } catch {
      setParseState('idle')
    }
  }, [setProfile])

  const handleFile = useCallback((file: File) => {
    setFileName(file.name)
    // Simulate reading file as text
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      handleParse(text || mockProfile.resumeText || '')
    }
    reader.readAsText(file)
  }, [handleParse])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleChatSend = useCallback(() => {
    if (!chatMessage.trim()) return
    const userMsg = chatMessage.trim()
    setChatMessage('')
    setChatHistory((prev) => [
      ...prev,
      { role: 'user', text: userMsg },
      { role: 'ai', text: 'Got it — I\'ve noted that detail. Your profile has been updated to reflect this.' },
    ])
  }, [chatMessage])

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: '#F1F5F9', letterSpacing: '-0.5px' }}>
          Your Profile
        </h1>
        <p style={{ margin: '8px 0 0', fontSize: 15, color: '#64748B' }}>
          Upload your resume or paste your experience to get started
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: parseState === 'done' ? '1fr 1fr' : '1fr', gap: 24 }}>
        {/* Left: Input panel */}
        <div>
          {/* Mode tabs */}
          <div
            style={{
              display: 'flex',
              background: 'rgba(30,41,59,0.5)',
              border: '1px solid rgba(148,163,184,0.1)',
              borderRadius: 10,
              padding: 4,
              marginBottom: 20,
              width: 'fit-content',
            }}
          >
            {(['upload', 'paste'] as InputMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                style={{
                  padding: '8px 20px',
                  borderRadius: 8,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: 600,
                  transition: 'all 0.15s',
                  background: mode === m ? 'rgba(34,197,94,0.15)' : 'transparent',
                  color: mode === m ? '#22C55E' : '#64748B',
                }}
              >
                {m === 'upload' ? '⬆ Upload File' : '✏ Paste Text'}
              </button>
            ))}
          </div>

          {mode === 'upload' ? (
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${isDragging ? '#22C55E' : 'rgba(148,163,184,0.2)'}`,
                borderRadius: 14,
                padding: '48px 32px',
                textAlign: 'center',
                cursor: 'pointer',
                background: isDragging ? 'rgba(34,197,94,0.05)' : 'rgba(30,41,59,0.3)',
                transition: 'all 0.2s',
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleFile(file)
                }}
              />
              <div style={{ fontSize: 40, marginBottom: 12 }}>📄</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: '#F1F5F9', marginBottom: 6 }}>
                {fileName ?? 'Drop your resume here'}
              </div>
              <div style={{ fontSize: 13, color: '#64748B' }}>
                PDF, DOCX, or TXT — or click to browse
              </div>
              {parseState === 'parsing' && (
                <div style={{ marginTop: 20 }}>
                  <LoadingDots />
                  <div style={{ fontSize: 13, color: '#22C55E', marginTop: 8 }}>Parsing your resume…</div>
                </div>
              )}
            </div>
          ) : (
            <div>
              <textarea
                placeholder="Paste your resume text, LinkedIn summary, or describe your experience..."
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                style={{
                  width: '100%',
                  height: 200,
                  padding: '14px 16px',
                  background: 'rgba(30,41,59,0.5)',
                  border: '1px solid rgba(148,163,184,0.15)',
                  borderRadius: 12,
                  color: '#F1F5F9',
                  fontSize: 14,
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  outline: 'none',
                  lineHeight: 1.6,
                  boxSizing: 'border-box',
                }}
              />
              <button
                onClick={() => handleParse(pasteText || mockProfile.resumeText || '')}
                disabled={parseState === 'parsing'}
                style={{
                  marginTop: 12,
                  padding: '10px 24px',
                  borderRadius: 10,
                  border: 'none',
                  background: 'linear-gradient(135deg, #22C55E, #16A34A)',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: parseState === 'parsing' ? 'not-allowed' : 'pointer',
                  opacity: parseState === 'parsing' ? 0.7 : 1,
                }}
              >
                {parseState === 'parsing' ? 'Parsing…' : 'Parse Resume'}
              </button>
            </div>
          )}

          {/* Quick-load demo button */}
          {parseState === 'idle' && (
            <button
              onClick={() => {
                setParsedProfile(mockProfile)
                setProfile(mockProfile)
                setParseState('done')
              }}
              style={{
                marginTop: 16,
                width: '100%',
                padding: '10px',
                borderRadius: 10,
                border: '1px solid rgba(148,163,184,0.12)',
                background: 'transparent',
                color: '#64748B',
                fontSize: 13,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#94A3B8'
                e.currentTarget.style.borderColor = 'rgba(148,163,184,0.25)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#64748B'
                e.currentTarget.style.borderColor = 'rgba(148,163,184,0.12)'
              }}
            >
              Load demo profile →
            </button>
          )}

          {/* Chat refinement */}
          {parseState === 'done' && (
            <div style={{ marginTop: 24 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#94A3B8', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Refine with AI
              </div>
              <div
                style={{
                  background: 'rgba(30,41,59,0.4)',
                  border: '1px solid rgba(148,163,184,0.1)',
                  borderRadius: 12,
                  padding: 14,
                  minHeight: 80,
                  maxHeight: 200,
                  overflowY: 'auto',
                  marginBottom: 10,
                }}
              >
                {chatHistory.length === 0 ? (
                  <div style={{ fontSize: 13, color: '#475569', fontStyle: 'italic' }}>
                    Tell me about your experience, certifications, or anything else to add…
                  </div>
                ) : (
                  chatHistory.map((msg, i) => (
                    <div key={i} style={{ marginBottom: 8 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: msg.role === 'user' ? '#22C55E' : '#94A3B8', marginRight: 6 }}>
                        {msg.role === 'user' ? 'You' : 'AI'}
                      </span>
                      <span style={{ fontSize: 13, color: '#CBD5E1' }}>{msg.text}</span>
                    </div>
                  ))
                )}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
                  placeholder="Add detail about your experience…"
                  style={{
                    flex: 1,
                    padding: '9px 14px',
                    borderRadius: 9,
                    border: '1px solid rgba(148,163,184,0.15)',
                    background: 'rgba(30,41,59,0.5)',
                    color: '#F1F5F9',
                    fontSize: 13,
                    outline: 'none',
                  }}
                />
                <button
                  onClick={handleChatSend}
                  style={{
                    padding: '9px 16px',
                    borderRadius: 9,
                    border: 'none',
                    background: 'rgba(34,197,94,0.15)',
                    color: '#22C55E',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Send
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Profile preview */}
        {parseState === 'done' && parsedProfile && (
          <div className="animate-fade-in">
            <ProfilePreview profile={parsedProfile} />
            <button
              onClick={() => navigate('/jobs')}
              style={{
                marginTop: 20,
                width: '100%',
                padding: '14px',
                borderRadius: 12,
                border: 'none',
                background: 'linear-gradient(135deg, #22C55E, #16A34A)',
                color: '#fff',
                fontSize: 15,
                fontWeight: 700,
                cursor: 'pointer',
                letterSpacing: '-0.2px',
                boxShadow: '0 4px 20px rgba(34,197,94,0.3)',
              }}
            >
              Find Jobs →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function ProfilePreview({ profile }: { profile: Profile }) {
  return (
    <div
      style={{
        background: 'rgba(30,41,59,0.5)',
        border: '1px solid rgba(148,163,184,0.12)',
        borderRadius: 14,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '20px 24px',
          borderBottom: '1px solid rgba(148,163,184,0.08)',
          background: 'rgba(34,197,94,0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #22C55E, #16A34A)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              fontWeight: 800,
              color: '#fff',
              flexShrink: 0,
            }}
          >
            {profile.name.charAt(0)}
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#F1F5F9' }}>{profile.name}</div>
            <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 2 }}>{profile.headline}</div>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(148,163,184,0.08)' }}>
        <SectionLabel>Skills</SectionLabel>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {profile.skills.map((skill) => (
            <span
              key={skill}
              style={{
                padding: '4px 10px',
                borderRadius: 6,
                background: 'rgba(34,197,94,0.08)',
                border: '1px solid rgba(34,197,94,0.18)',
                fontSize: 12,
                color: '#22C55E',
                fontWeight: 500,
              }}
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Experience */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(148,163,184,0.08)' }}>
        <SectionLabel>Experience</SectionLabel>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {profile.experience.map((exp, i) => (
            <div key={i} style={{ display: 'flex', gap: 12 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 4 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22C55E', flexShrink: 0 }} />
                {i < profile.experience.length - 1 && (
                  <div style={{ width: 1, flex: 1, background: 'rgba(34,197,94,0.2)', marginTop: 4 }} />
                )}
              </div>
              <div style={{ paddingBottom: i < profile.experience.length - 1 ? 14 : 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#F1F5F9' }}>{exp.title}</div>
                <div style={{ fontSize: 12, color: '#22C55E', fontWeight: 500, marginTop: 1 }}>{exp.company}</div>
                <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>
                  {exp.startDate} — {exp.endDate ?? 'Present'}
                </div>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 4, lineHeight: 1.5 }}>
                  {exp.description.slice(0, 100)}{exp.description.length > 100 ? '…' : ''}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Education */}
      <div style={{ padding: '16px 24px' }}>
        <SectionLabel>Education</SectionLabel>
        {profile.education.map((edu, i) => (
          <div key={i}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#F1F5F9' }}>
              {edu.degree} {edu.field}
            </div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 2 }}>
              {edu.institution} · {edu.year}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10 }}>
      {children}
    </div>
  )
}

function LoadingDots() {
  return (
    <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: '#22C55E',
            animation: 'bounceIn 1.2s ease-in-out infinite',
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes bounceIn {
          0%, 80%, 100% { transform: scale(0.8); opacity: 0.4; }
          40% { transform: scale(1.2); opacity: 1; }
        }
      `}</style>
    </div>
  )
}
