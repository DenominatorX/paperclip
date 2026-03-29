import { useState, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useProfileStore, parseResumeText } from '../store/profileStore'
import type { Profile } from '../types'
import { mockProfile } from '../mocks/profile'

type ParseState = 'idle' | 'parsing' | 'done'
type InputMode = 'upload' | 'paste'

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
  const chatEndRef = useRef<HTMLDivElement>(null)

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
    const reader = new FileReader()
    reader.onload = (e) => {
      handleParse(e.target?.result as string || mockProfile.resumeText || '')
    }
    reader.readAsText(file)
  }, [handleParse])

  const handleChatSend = useCallback(() => {
    if (!chatMessage.trim()) return
    const userMsg = chatMessage.trim()
    setChatMessage('')
    const responses = [
      'Got it — I\'ve updated your profile with that detail.',
      'Perfect, that helps me better understand your background.',
      'Added! Your profile now reflects this experience.',
      'Noted. This will improve your fit scores for relevant roles.',
    ]
    const aiReply = responses[chatHistory.length % responses.length]
    setChatHistory((prev) => [...prev, { role: 'user', text: userMsg }, { role: 'ai', text: aiReply }])
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
  }, [chatMessage, chatHistory.length])

  const handleExportJSON = () => {
    if (!parsedProfile) return
    const blob = new Blob([JSON.stringify(parsedProfile, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'profile.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div
      className="min-h-screen"
      style={{
        background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(34,197,94,0.06) 0%, transparent 60%), #0A1628',
      }}
    >
      <div className="max-w-screen-xl mx-auto px-6 py-10">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div
              className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest"
              style={{
                background: 'rgba(34,197,94,0.1)',
                border: '1px solid rgba(34,197,94,0.2)',
                color: '#22C55E',
                letterSpacing: '0.12em',
              }}
            >
              Step 1
            </div>
            <span className="text-slate-500 text-sm">of 3</span>
          </div>
          <h1
            className="text-slate-100 font-black mb-2"
            style={{ fontSize: 'clamp(24px, 4vw, 36px)', letterSpacing: '-0.03em' }}
          >
            Build Your Profile
          </h1>
          <p className="text-slate-500 text-sm">
            Upload your resume or paste your experience. AI parses it into a structured profile.
          </p>
        </motion.div>

        {/* 3-column layout (when profile done) or 2-column (during upload) */}
        <div
          className="grid gap-5"
          style={{
            gridTemplateColumns: parseState === 'done'
              ? 'minmax(320px, 1fr) minmax(280px, 380px) minmax(300px, 1fr)'
              : 'minmax(320px, 1fr) minmax(280px, 380px)',
          }}
        >
          {/* ── Column 1: Upload / Input zone ── */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <div className="glass rounded-2xl overflow-hidden h-full">
              {/* Mode tabs */}
              <div
                className="flex p-4 gap-2 border-b"
                style={{ borderColor: 'rgba(148,163,184,0.08)' }}
              >
                {(['upload', 'paste'] as InputMode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all"
                    style={{
                      background: mode === m ? 'rgba(34,197,94,0.12)' : 'transparent',
                      color: mode === m ? '#22C55E' : '#475569',
                      border: mode === m ? '1px solid rgba(34,197,94,0.2)' : '1px solid transparent',
                    }}
                  >
                    {m === 'upload' ? '↑ Upload File' : '✎ Paste Text'}
                  </button>
                ))}
              </div>

              <div className="p-5">
                {mode === 'upload' ? (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setIsDragging(false)
                      const file = e.dataTransfer.files[0]
                      if (file) handleFile(file)
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer transition-all"
                    style={{
                      border: `2px dashed ${isDragging ? '#22C55E' : 'rgba(148,163,184,0.15)'}`,
                      background: isDragging ? 'rgba(34,197,94,0.04)' : 'rgba(15,23,42,0.3)',
                      padding: '48px 24px',
                      minHeight: 220,
                      transition: 'all 0.2s',
                    }}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.docx,.txt"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleFile(file)
                      }}
                    />

                    {parseState === 'parsing' ? (
                      <div className="flex flex-col items-center gap-4">
                        <AIThinkingState />
                        <span className="text-accent-500 text-sm font-semibold">Parsing your resume…</span>
                      </div>
                    ) : (
                      <>
                        <div
                          className="text-4xl mb-4 animate-float"
                          style={{ filter: 'drop-shadow(0 4px 12px rgba(34,197,94,0.2))' }}
                        >
                          📄
                        </div>
                        {fileName ? (
                          <>
                            <div className="text-slate-100 font-semibold mb-1">{fileName}</div>
                            <div className="text-slate-500 text-xs">Click to change file</div>
                          </>
                        ) : (
                          <>
                            <div className="text-slate-300 font-semibold mb-1">Drop your resume here</div>
                            <div className="text-slate-600 text-xs">PDF, DOCX, or TXT · or click to browse</div>
                          </>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  <div>
                    <textarea
                      placeholder="Paste your resume, LinkedIn summary, or describe your experience..."
                      value={pasteText}
                      onChange={(e) => setPasteText(e.target.value)}
                      className="w-full rounded-xl text-slate-200 text-sm leading-relaxed resize-y input-focus"
                      style={{
                        height: 200,
                        padding: '14px 16px',
                        background: 'rgba(15,23,42,0.5)',
                        border: '1px solid rgba(148,163,184,0.12)',
                        color: '#F1F5F9',
                        fontFamily: 'var(--font-sans)',
                        outline: 'none',
                      }}
                    />
                    <button
                      onClick={() => handleParse(pasteText || mockProfile.resumeText || '')}
                      disabled={parseState === 'parsing'}
                      className="btn-primary w-full mt-3 py-3 rounded-xl text-sm"
                      style={{ opacity: parseState === 'parsing' ? 0.7 : 1 }}
                    >
                      {parseState === 'parsing' ? 'Parsing…' : 'Parse Resume →'}
                    </button>
                  </div>
                )}

                {/* Demo load button */}
                {parseState === 'idle' && (
                  <button
                    onClick={() => {
                      setParsedProfile(mockProfile)
                      setProfile(mockProfile)
                      setParseState('done')
                    }}
                    className="btn-ghost w-full mt-3 py-2.5 rounded-xl text-xs"
                  >
                    Load demo profile →
                  </button>
                )}

                {/* Profile actions when done */}
                {parseState === 'done' && (
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={handleExportJSON}
                      className="btn-ghost flex-1 py-2 rounded-xl text-xs"
                    >
                      ↓ Export JSON
                    </button>
                    <button
                      onClick={() => { setParseState('idle'); setParsedProfile(null); setFileName(null) }}
                      className="btn-ghost py-2 px-3 rounded-xl text-xs"
                      style={{ color: '#EF4444', borderColor: 'rgba(239,68,68,0.2)' }}
                    >
                      Reset
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* ── Column 2: AI Chat ── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <div className="glass rounded-2xl overflow-hidden flex flex-col h-full" style={{ minHeight: 400 }}>
              {/* Chat header */}
              <div
                className="flex items-center gap-3 px-5 py-4 border-b"
                style={{ borderColor: 'rgba(148,163,184,0.08)' }}
              >
                <div
                  className="flex items-center justify-center rounded-xl text-xs font-black"
                  style={{
                    width: 28,
                    height: 28,
                    background: 'linear-gradient(135deg, #22C55E, #16A34A)',
                    color: '#fff',
                  }}
                >
                  AI
                </div>
                <div>
                  <div className="text-slate-100 text-sm font-semibold">Profile Assistant</div>
                  <div className="text-slate-600 text-xs">Refine your profile with AI</div>
                </div>
                <div
                  className="ml-auto rounded-full"
                  style={{ width: 7, height: 7, background: '#22C55E', boxShadow: '0 0 6px #22C55E' }}
                />
              </div>

              {/* Chat messages */}
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3" style={{ minHeight: 200 }}>
                {/* Welcome message */}
                <div className="flex gap-3">
                  <div
                    className="shrink-0 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ width: 26, height: 26, background: 'linear-gradient(135deg, #22C55E, #16A34A)' }}
                  >
                    AI
                  </div>
                  <div
                    className="rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-slate-300 leading-relaxed"
                    style={{
                      background: 'rgba(34,197,94,0.06)',
                      border: '1px solid rgba(34,197,94,0.12)',
                      maxWidth: 280,
                    }}
                  >
                    {parseState === 'done'
                      ? 'Profile parsed! Tell me about any certifications, side projects, or experience you\'d like to add.'
                      : 'Upload your resume to get started, then I\'ll help you refine your profile.'}
                  </div>
                </div>

                {chatHistory.map((msg, i) => (
                  <motion.div
                    key={i}
                    className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div
                      className="shrink-0 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{
                        width: 26,
                        height: 26,
                        background: msg.role === 'user'
                          ? 'rgba(148,163,184,0.15)'
                          : 'linear-gradient(135deg, #22C55E, #16A34A)',
                        color: msg.role === 'user' ? '#94A3B8' : '#fff',
                      }}
                    >
                      {msg.role === 'user' ? 'You' : 'AI'}
                    </div>
                    <div
                      className="rounded-2xl px-4 py-3 text-sm text-slate-300 leading-relaxed"
                      style={{
                        background: msg.role === 'user'
                          ? 'rgba(148,163,184,0.08)'
                          : 'rgba(34,197,94,0.06)',
                        border: `1px solid ${msg.role === 'user' ? 'rgba(148,163,184,0.1)' : 'rgba(34,197,94,0.12)'}`,
                        borderTopRightRadius: msg.role === 'user' ? 4 : undefined,
                        borderTopLeftRadius: msg.role === 'ai' ? 4 : undefined,
                        maxWidth: 260,
                      }}
                    >
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Chat input */}
              <div
                className="p-4 border-t"
                style={{ borderColor: 'rgba(148,163,184,0.08)' }}
              >
                <div className="flex gap-2">
                  <input
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleChatSend()}
                    placeholder={parseState === 'done' ? 'Add detail about your experience…' : 'Upload resume first…'}
                    disabled={parseState !== 'done'}
                    className="flex-1 rounded-xl px-4 py-2.5 text-sm text-slate-200 input-focus"
                    style={{
                      background: 'rgba(15,23,42,0.5)',
                      border: '1px solid rgba(148,163,184,0.1)',
                      fontFamily: 'var(--font-sans)',
                      outline: 'none',
                      opacity: parseState !== 'done' ? 0.5 : 1,
                    }}
                  />
                  <button
                    onClick={handleChatSend}
                    disabled={parseState !== 'done'}
                    className="btn-primary py-2.5 px-4 rounded-xl text-sm"
                    style={{ opacity: parseState !== 'done' ? 0.5 : 1 }}
                  >
                    ↑
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── Column 3: Parsed Profile ── */}
          <AnimatePresence>
            {parseState === 'done' && parsedProfile && (
              <motion.div
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.4 }}
              >
                <ProfilePreview profile={parsedProfile} onContinue={() => navigate('/jobs')} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

function AIThinkingState() {
  return (
    <div className="flex items-center gap-2">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="rounded-full bg-accent-500"
          style={{
            width: 8,
            height: 8,
            animation: `bounceDot 1.4s ease-in-out infinite`,
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
    </div>
  )
}

function ProfilePreview({ profile, onContinue }: { profile: Profile; onContinue: () => void }) {
  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Profile card */}
      <div className="glass rounded-2xl overflow-hidden flex-1">
        {/* Header with gradient */}
        <div
          className="px-6 py-5"
          style={{
            background: 'linear-gradient(135deg, rgba(34,197,94,0.08), rgba(34,197,94,0.02))',
            borderBottom: '1px solid rgba(148,163,184,0.08)',
          }}
        >
          <div className="flex items-center gap-4">
            <div
              className="rounded-2xl flex items-center justify-center font-black text-white text-xl shrink-0"
              style={{
                width: 52,
                height: 52,
                background: 'linear-gradient(135deg, #22C55E, #16A34A)',
                boxShadow: '0 4px 16px rgba(34,197,94,0.3)',
              }}
            >
              {profile.name.charAt(0)}
            </div>
            <div>
              <div className="text-slate-100 font-bold text-lg leading-tight">{profile.name}</div>
              <div className="text-slate-400 text-sm mt-0.5">{profile.headline}</div>
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(148,163,184,0.07)' }}>
          <SectionLabel>Skills</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-1 rounded-lg text-xs font-medium"
                style={{
                  background: 'rgba(34,197,94,0.08)',
                  border: '1px solid rgba(34,197,94,0.15)',
                  color: '#4ADE80',
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Experience timeline */}
        <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(148,163,184,0.07)' }}>
          <SectionLabel>Experience</SectionLabel>
          <div className="flex flex-col gap-4 relative">
            {/* Timeline line */}
            <div
              className="absolute left-3 top-3 bottom-3 w-px"
              style={{ background: 'rgba(34,197,94,0.15)' }}
            />
            {profile.experience.map((exp, i) => (
              <div key={i} className="flex gap-4 relative">
                {/* Dot */}
                <div
                  className="shrink-0 rounded-full mt-1 z-10"
                  style={{
                    width: 7,
                    height: 7,
                    background: i === 0 ? '#22C55E' : '#334155',
                    border: i === 0 ? '2px solid rgba(34,197,94,0.3)' : '2px solid #475569',
                    boxShadow: i === 0 ? '0 0 8px rgba(34,197,94,0.4)' : 'none',
                  }}
                />
                <div className="flex-1 pb-1">
                  <div className="text-slate-200 font-semibold text-sm">{exp.title}</div>
                  <div className="text-accent-500 text-xs font-semibold mt-0.5">{exp.company}</div>
                  <div className="text-slate-600 text-xs mt-0.5">
                    {exp.startDate} — {exp.endDate ?? 'Present'}
                  </div>
                  <div className="text-slate-500 text-xs mt-1.5 leading-relaxed">
                    {exp.description.slice(0, 90)}{exp.description.length > 90 ? '…' : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Education */}
        <div className="px-6 py-4">
          <SectionLabel>Education</SectionLabel>
          {profile.education.map((edu, i) => (
            <div key={i} className="flex items-start gap-3">
              <div
                className="shrink-0 rounded-lg flex items-center justify-center text-xs font-bold text-slate-500"
                style={{
                  width: 28,
                  height: 28,
                  background: 'rgba(148,163,184,0.08)',
                  border: '1px solid rgba(148,163,184,0.1)',
                }}
              >
                🎓
              </div>
              <div>
                <div className="text-slate-200 text-sm font-semibold">
                  {edu.degree} {edu.field}
                </div>
                <div className="text-slate-500 text-xs mt-0.5">
                  {edu.institution} · {edu.year}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={onContinue}
        className="btn-primary w-full py-4 rounded-2xl text-sm font-bold animate-pulse-glow"
      >
        Find Matching Jobs →
      </button>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="uppercase font-bold mb-3 text-slate-600"
      style={{ fontSize: 10, letterSpacing: '0.12em' }}
    >
      {children}
    </div>
  )
}
