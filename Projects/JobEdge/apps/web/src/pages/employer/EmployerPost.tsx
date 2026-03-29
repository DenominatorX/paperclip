import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useEmployerStore } from '../../store/employerStore'
import { AI_QUESTIONS } from '../../mocks/employer'

// ─── Chat Step ──────────────────────────────────────────────────────────────

function ChatStep() {
  const { chatAnswers, setChatAnswer, generateJD, isGenerating } = useEmployerStore()
  const [currentQ, setCurrentQ] = useState(0)
  const [inputVal, setInputVal] = useState('')
  const [submitted, setSubmitted] = useState<Record<number, boolean>>({})
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [currentQ])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [currentQ, submitted])

  const handleSubmit = () => {
    const trimmed = inputVal.trim()
    if (!trimmed) return
    const q = AI_QUESTIONS[currentQ]
    setChatAnswer(q.id, trimmed)
    setSubmitted((prev) => ({ ...prev, [currentQ]: true }))
    setInputVal('')
    if (currentQ < AI_QUESTIONS.length - 1) {
      setTimeout(() => setCurrentQ((c) => c + 1), 350)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const allAnswered = Object.keys(chatAnswers).length === AI_QUESTIONS.length

  return (
    <div className="flex flex-col h-full">
      {/* Chat history */}
      <div
        className="flex-1 overflow-y-auto px-4 py-6"
        style={{ maxHeight: 420 }}
      >
        <AnimatePresence>
          {AI_QUESTIONS.slice(0, currentQ + (submitted[currentQ] ? 2 : 1)).map((q, i) => (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="mb-5"
            >
              {/* AI question bubble */}
              <div className="flex items-start gap-3 mb-3">
                <div
                  className="rounded-xl flex items-center justify-center shrink-0 font-bold text-white"
                  style={{
                    width: 30,
                    height: 30,
                    background: 'linear-gradient(135deg, #3B82F6, #2563EB)',
                    fontSize: 12,
                    marginTop: 2,
                  }}
                >
                  AI
                </div>
                <div
                  className="rounded-2xl rounded-tl-sm px-4 py-3 text-slate-200"
                  style={{
                    background: 'rgba(59,130,246,0.1)',
                    border: '1px solid rgba(59,130,246,0.15)',
                    fontSize: 14,
                    lineHeight: 1.6,
                    maxWidth: '85%',
                  }}
                >
                  {q.question}
                </div>
              </div>

              {/* User answer */}
              {chatAnswers[q.id] && (
                <motion.div
                  className="flex justify-end"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <div
                    className="rounded-2xl rounded-tr-sm px-4 py-3 text-slate-100"
                    style={{
                      background: 'rgba(30,41,59,0.8)',
                      border: '1px solid rgba(148,163,184,0.1)',
                      fontSize: 14,
                      lineHeight: 1.6,
                      maxWidth: '85%',
                    }}
                  >
                    {chatAnswers[q.id]}
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* All answered — ready indicator */}
        {allAnswered && !isGenerating && (
          <motion.div
            className="flex items-start gap-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div
              className="rounded-xl flex items-center justify-center shrink-0 font-bold text-white"
              style={{
                width: 30,
                height: 30,
                background: 'linear-gradient(135deg, #3B82F6, #2563EB)',
                fontSize: 12,
                marginTop: 2,
              }}
            >
              AI
            </div>
            <div
              className="rounded-2xl rounded-tl-sm px-4 py-3 text-slate-200"
              style={{
                background: 'rgba(59,130,246,0.1)',
                border: '1px solid rgba(59,130,246,0.15)',
                fontSize: 14,
                lineHeight: 1.6,
              }}
            >
              Great — I have everything I need. Ready to draft your job description?
            </div>
          </motion.div>
        )}

        {isGenerating && (
          <motion.div
            className="flex items-center gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div
              className="rounded-xl flex items-center justify-center font-bold text-white shrink-0"
              style={{
                width: 30,
                height: 30,
                background: 'linear-gradient(135deg, #3B82F6, #2563EB)',
                fontSize: 12,
              }}
            >
              AI
            </div>
            <div
              className="rounded-2xl rounded-tl-sm px-4 py-3"
              style={{
                background: 'rgba(59,130,246,0.1)',
                border: '1px solid rgba(59,130,246,0.15)',
              }}
            >
              <div className="flex gap-1.5 items-center">
                {[0, 1, 2].map((d) => (
                  <div
                    key={d}
                    className="rounded-full"
                    style={{
                      width: 6,
                      height: 6,
                      background: '#3B82F6',
                      animation: `pulse-glow 1.2s ease-in-out ${d * 0.2}s infinite`,
                    }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      {!allAnswered && (
        <div
          className="px-4 py-4"
          style={{ borderTop: '1px solid rgba(148,163,184,0.08)' }}
        >
          <div className="relative flex items-end gap-3">
            <textarea
              ref={inputRef}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={AI_QUESTIONS[currentQ]?.placeholder}
              rows={2}
              className="flex-1 resize-none rounded-xl px-4 py-3 text-slate-200 outline-none placeholder-slate-600"
              style={{
                background: 'rgba(30,41,59,0.6)',
                border: '1px solid rgba(148,163,184,0.12)',
                fontSize: 14,
                lineHeight: 1.5,
                transition: 'border-color 0.15s',
              }}
              onFocus={(e) => (e.target.style.borderColor = 'rgba(59,130,246,0.4)')}
              onBlur={(e) => (e.target.style.borderColor = 'rgba(148,163,184,0.12)')}
            />
            <button
              onClick={handleSubmit}
              disabled={!inputVal.trim()}
              className="rounded-xl font-semibold flex items-center gap-1.5 transition-all shrink-0"
              style={{
                background: inputVal.trim()
                  ? 'linear-gradient(135deg, #3B82F6, #2563EB)'
                  : 'rgba(59,130,246,0.15)',
                color: inputVal.trim() ? '#fff' : '#3B82F6',
                border: 'none',
                cursor: inputVal.trim() ? 'pointer' : 'default',
                padding: '10px 18px',
                fontSize: 13,
                height: 44,
              }}
            >
              Send →
            </button>
          </div>
          <p className="text-slate-700 mt-2" style={{ fontSize: 11 }}>
            Press Enter to submit · Shift+Enter for new line
          </p>
        </div>
      )}

      {/* Generate CTA */}
      {allAnswered && !isGenerating && (
        <div
          className="px-4 py-4"
          style={{ borderTop: '1px solid rgba(148,163,184,0.08)' }}
        >
          <button
            onClick={generateJD}
            className="w-full rounded-xl font-semibold py-3.5 flex items-center justify-center gap-2 transition-all"
            style={{
              background: 'linear-gradient(135deg, #3B82F6, #2563EB)',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
              fontSize: 14,
              boxShadow: '0 4px 20px rgba(59,130,246,0.3)',
            }}
          >
            <span>✦</span> Generate Job Description
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Preview Step ─────────────────────────────────────────────────────────────

function PreviewStep() {
  const { generatedJD, updateJD, publishJob } = useEmployerStore()
  const navigate = useNavigate()
  const [isPublishing, setIsPublishing] = useState(false)

  if (!generatedJD) return null

  const handlePublish = () => {
    setIsPublishing(true)
    setTimeout(() => {
      publishJob()
    }, 1200)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div>
        <label className="text-slate-500 uppercase tracking-wider mb-1.5 block" style={{ fontSize: 11, fontWeight: 600 }}>
          Job Title
        </label>
        <input
          value={generatedJD.title}
          onChange={(e) => updateJD({ title: e.target.value })}
          className="w-full rounded-xl px-4 py-3 text-slate-100 outline-none font-semibold"
          style={{
            background: 'rgba(30,41,59,0.6)',
            border: '1px solid rgba(148,163,184,0.12)',
            fontSize: 16,
          }}
          onFocus={(e) => (e.target.style.borderColor = 'rgba(59,130,246,0.4)')}
          onBlur={(e) => (e.target.style.borderColor = 'rgba(148,163,184,0.12)')}
        />
      </div>

      {/* About */}
      <div>
        <label className="text-slate-500 uppercase tracking-wider mb-1.5 block" style={{ fontSize: 11, fontWeight: 600 }}>
          About the Role
        </label>
        <textarea
          value={generatedJD.about}
          onChange={(e) => updateJD({ about: e.target.value })}
          rows={5}
          className="w-full resize-none rounded-xl px-4 py-3 text-slate-300 outline-none"
          style={{
            background: 'rgba(30,41,59,0.6)',
            border: '1px solid rgba(148,163,184,0.12)',
            fontSize: 14,
            lineHeight: 1.6,
          }}
          onFocus={(e) => (e.target.style.borderColor = 'rgba(59,130,246,0.4)')}
          onBlur={(e) => (e.target.style.borderColor = 'rgba(148,163,184,0.12)')}
        />
      </div>

      {/* Requirements */}
      <div>
        <label className="text-slate-500 uppercase tracking-wider mb-2 block" style={{ fontSize: 11, fontWeight: 600 }}>
          Requirements
        </label>
        <div className="flex flex-wrap gap-2">
          {generatedJD.requirements.map((req, i) => (
            <div
              key={i}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5"
              style={{
                background: 'rgba(59,130,246,0.08)',
                border: '1px solid rgba(59,130,246,0.18)',
              }}
            >
              <span className="text-slate-300" style={{ fontSize: 13 }}>{req}</span>
              <button
                onClick={() => updateJD({ requirements: generatedJD.requirements.filter((_, j) => j !== i) })}
                className="text-slate-600 hover:text-red-400 transition-colors"
                style={{ fontSize: 12, lineHeight: 1, background: 'none', border: 'none', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Salary */}
      <div>
        <label className="text-slate-500 uppercase tracking-wider mb-1.5 block" style={{ fontSize: 11, fontWeight: 600 }}>
          Compensation
        </label>
        <input
          value={generatedJD.salary}
          onChange={(e) => updateJD({ salary: e.target.value })}
          className="w-full rounded-xl px-4 py-3 text-slate-300 outline-none"
          style={{
            background: 'rgba(30,41,59,0.6)',
            border: '1px solid rgba(148,163,184,0.12)',
            fontSize: 14,
          }}
          onFocus={(e) => (e.target.style.borderColor = 'rgba(59,130,246,0.4)')}
          onBlur={(e) => (e.target.style.borderColor = 'rgba(148,163,184,0.12)')}
        />
      </div>

      {/* Benefits */}
      <div>
        <label className="text-slate-500 uppercase tracking-wider mb-2 block" style={{ fontSize: 11, fontWeight: 600 }}>
          Benefits
        </label>
        <div className="flex flex-col gap-1.5">
          {generatedJD.benefits.map((b, i) => (
            <div key={i} className="flex items-center gap-2 text-slate-400" style={{ fontSize: 13 }}>
              <span style={{ color: '#3B82F6' }}>✓</span>
              {b}
            </div>
          ))}
        </div>
      </div>

      {/* Publish */}
      <button
        onClick={handlePublish}
        disabled={isPublishing}
        className="w-full rounded-xl font-semibold py-4 flex items-center justify-center gap-2 transition-all mt-2"
        style={{
          background: isPublishing ? 'rgba(59,130,246,0.3)' : 'linear-gradient(135deg, #3B82F6, #2563EB)',
          color: '#fff',
          border: 'none',
          cursor: isPublishing ? 'default' : 'pointer',
          fontSize: 15,
          boxShadow: isPublishing ? 'none' : '0 4px 20px rgba(59,130,246,0.3)',
        }}
      >
        {isPublishing ? (
          <>
            <div
              className="rounded-full"
              style={{
                width: 16,
                height: 16,
                border: '2px solid rgba(255,255,255,0.3)',
                borderTop: '2px solid #fff',
                animation: 'spin 0.8s linear infinite',
              }}
            />
            Publishing…
          </>
        ) : (
          <>Publish Job →</>
        )}
      </button>
    </div>
  )
}

// ─── Published Step ───────────────────────────────────────────────────────────

function PublishedStep() {
  const navigate = useNavigate()
  const { generatedJD, resetPost } = useEmployerStore()
  const shareUrl = `https://jobedge.app/jobs/new-${Date.now()}`

  return (
    <motion.div
      className="flex flex-col items-center text-center py-8"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Success icon */}
      <motion.div
        className="flex items-center justify-center rounded-full mb-6"
        style={{
          width: 72,
          height: 72,
          background: 'rgba(59,130,246,0.1)',
          border: '2px solid rgba(59,130,246,0.3)',
        }}
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
      >
        <span style={{ fontSize: 32 }}>✓</span>
      </motion.div>

      <h2 className="font-bold text-slate-100 mb-2" style={{ fontSize: 22 }}>
        Job published!
      </h2>
      <p className="text-slate-500 mb-8" style={{ fontSize: 14 }}>
        <strong className="text-slate-300">{generatedJD?.title}</strong> is now live.
        Candidates are being matched in the background.
      </p>

      {/* Share link */}
      <div
        className="flex items-center gap-3 rounded-xl px-4 py-3 mb-8 w-full"
        style={{
          background: 'rgba(30,41,59,0.6)',
          border: '1px solid rgba(148,163,184,0.1)',
          maxWidth: 400,
        }}
      >
        <span className="text-slate-500 truncate flex-1" style={{ fontSize: 12, fontFamily: 'monospace' }}>
          {shareUrl}
        </span>
        <button
          onClick={() => navigator.clipboard?.writeText(shareUrl)}
          className="text-blue-400 font-semibold shrink-0"
          style={{ fontSize: 12, background: 'none', border: 'none', cursor: 'pointer' }}
        >
          Copy
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full" style={{ maxWidth: 400 }}>
        <button
          onClick={() => navigate('/employer/dashboard')}
          className="flex-1 rounded-xl font-semibold py-3"
          style={{
            background: 'linear-gradient(135deg, #3B82F6, #2563EB)',
            color: '#fff',
            border: 'none',
            cursor: 'pointer',
            fontSize: 14,
          }}
        >
          View Dashboard →
        </button>
        <button
          onClick={() => {
            resetPost()
          }}
          className="flex-1 rounded-xl font-semibold py-3"
          style={{
            background: 'rgba(59,130,246,0.08)',
            border: '1px solid rgba(59,130,246,0.2)',
            color: '#3B82F6',
            cursor: 'pointer',
            fontSize: 14,
          }}
        >
          Post Another
        </button>
      </div>
    </motion.div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const STEPS = [
  { id: 'chat', label: 'AI Interview' },
  { id: 'preview', label: 'Preview & Edit' },
  { id: 'published', label: 'Published' },
]

export default function EmployerPost() {
  const navigate = useNavigate()
  const { postStep } = useEmployerStore()

  const stepIdx = STEPS.findIndex((s) => s.id === postStep)

  return (
    <div className="min-h-screen px-4 py-10" style={{ background: '#0A1628' }}>
      <div className="max-w-2xl mx-auto">
        {/* Back */}
        <button
          onClick={() => navigate('/employer')}
          className="flex items-center gap-1.5 mb-8 transition-colors"
          style={{
            background: 'none',
            border: 'none',
            color: '#475569',
            fontSize: 13,
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.color = '#3B82F6')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.color = '#475569')}
        >
          ← Back to Employer Hub
        </button>

        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-8">
          {STEPS.map((step, i) => (
            <div key={step.id} className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div
                  className="rounded-full flex items-center justify-center font-bold"
                  style={{
                    width: 26,
                    height: 26,
                    fontSize: 11,
                    background:
                      i < stepIdx
                        ? '#3B82F6'
                        : i === stepIdx
                        ? 'linear-gradient(135deg, #3B82F6, #2563EB)'
                        : 'rgba(30,41,59,0.8)',
                    border:
                      i === stepIdx
                        ? 'none'
                        : i < stepIdx
                        ? 'none'
                        : '1px solid rgba(148,163,184,0.12)',
                    color: i <= stepIdx ? '#fff' : '#475569',
                  }}
                >
                  {i < stepIdx ? '✓' : i + 1}
                </div>
                <span
                  className="font-medium"
                  style={{
                    fontSize: 12,
                    color: i === stepIdx ? '#3B82F6' : i < stepIdx ? '#64748B' : '#334155',
                  }}
                >
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  style={{
                    width: 24,
                    height: 1,
                    background: i < stepIdx ? '#3B82F6' : 'rgba(148,163,184,0.1)',
                  }}
                />
              )}
            </div>
          ))}
        </div>

        {/* Card */}
        <motion.div
          className="glass-strong rounded-2xl overflow-hidden"
          style={{ border: '1px solid rgba(59,130,246,0.12)' }}
          layout
        >
          {/* Card header */}
          {postStep !== 'published' && (
            <div
              className="px-6 py-4 flex items-center gap-3"
              style={{ borderBottom: '1px solid rgba(148,163,184,0.06)' }}
            >
              <div
                className="rounded-lg flex items-center justify-center font-bold text-white"
                style={{
                  width: 32,
                  height: 32,
                  background: 'linear-gradient(135deg, #3B82F6, #2563EB)',
                  fontSize: 12,
                }}
              >
                {postStep === 'chat' ? 'AI' : '✎'}
              </div>
              <div>
                <p className="font-semibold text-slate-200" style={{ fontSize: 14 }}>
                  {postStep === 'chat' ? 'AI Job Intake' : 'Review Your Job Description'}
                </p>
                <p className="text-slate-500" style={{ fontSize: 12 }}>
                  {postStep === 'chat'
                    ? `Question ${Math.min(Object.keys(useEmployerStore.getState().chatAnswers).length + 1, AI_QUESTIONS.length)} of ${AI_QUESTIONS.length}`
                    : 'Edit any field before publishing'}
                </p>
              </div>
            </div>
          )}

          {/* Card body */}
          <div className="p-6">
            <AnimatePresence mode="wait">
              {postStep === 'chat' && (
                <motion.div
                  key="chat"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChatStep />
                </motion.div>
              )}
              {postStep === 'preview' && (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  <PreviewStep />
                </motion.div>
              )}
              {postStep === 'published' && (
                <motion.div
                  key="published"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <PublishedStep />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
