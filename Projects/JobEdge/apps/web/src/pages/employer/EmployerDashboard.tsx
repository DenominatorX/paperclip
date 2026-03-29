import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useEmployerStore } from '../../store/employerStore'
import type { PostedJob } from '../../mocks/employer'
import type { Candidate } from '../../mocks/employer'

// ─── Fit Score Ring (SVG) ────────────────────────────────────────────────────

function FitRing({ score, size = 52 }: { score: number; size?: number }) {
  const r = (size - 8) / 2
  const circ = 2 * Math.PI * r
  const fill = (score / 100) * circ
  const color =
    score >= 90
      ? '#22C55E'
      : score >= 80
      ? '#3B82F6'
      : score >= 70
      ? '#F59E0B'
      : '#EF4444'

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(148,163,184,0.1)" strokeWidth={5} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeDasharray={`${fill} ${circ - fill}`}
        strokeDashoffset={circ / 4}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.6s ease' }}
      />
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dy="0.35em"
        fill={color}
        fontSize={size * 0.24}
        fontWeight={700}
        fontFamily="Inter, sans-serif"
      >
        {score}
      </text>
    </svg>
  )
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: PostedJob['status'] }) {
  const config = {
    active: { bg: 'rgba(59,130,246,0.1)', border: 'rgba(59,130,246,0.2)', color: '#3B82F6', label: 'Active' },
    closed: { bg: 'rgba(148,163,184,0.08)', border: 'rgba(148,163,184,0.15)', color: '#64748B', label: 'Closed' },
    draft: { bg: 'rgba(251,191,36,0.1)', border: 'rgba(251,191,36,0.2)', color: '#F59E0B', label: 'Draft' },
  }[status]

  return (
    <span
      className="rounded-full font-semibold px-2.5 py-0.5"
      style={{
        fontSize: 11,
        background: config.bg,
        border: `1px solid ${config.border}`,
        color: config.color,
      }}
    >
      {config.label}
    </span>
  )
}

// ─── Candidate Modal ──────────────────────────────────────────────────────────

function CandidateModal({ candidate, onClose }: { candidate: Candidate; onClose: () => void }) {
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center px-4"
        style={{ background: 'rgba(5,10,20,0.8)', backdropFilter: 'blur(8px)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="glass-strong rounded-2xl w-full overflow-y-auto"
          style={{
            maxWidth: 520,
            maxHeight: '85vh',
            border: '1px solid rgba(59,130,246,0.15)',
          }}
          initial={{ scale: 0.95, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 12 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal header */}
          <div
            className="p-6 flex items-start justify-between"
            style={{ borderBottom: '1px solid rgba(148,163,184,0.06)' }}
          >
            <div className="flex items-center gap-4">
              <div
                className="rounded-xl flex items-center justify-center font-black text-white"
                style={{
                  width: 48,
                  height: 48,
                  background: 'linear-gradient(135deg, #3B82F6, #6366F1)',
                  fontSize: 18,
                }}
              >
                {candidate.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-slate-100" style={{ fontSize: 16 }}>
                  {candidate.name}
                </h3>
                <p className="text-slate-500" style={{ fontSize: 13 }}>
                  {candidate.title}
                </p>
                <p className="text-slate-600" style={{ fontSize: 12 }}>
                  {candidate.location}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-600 hover:text-slate-400 transition-colors"
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, lineHeight: 1 }}
            >
              ×
            </button>
          </div>

          <div className="p-6 flex flex-col gap-5">
            {/* Fit score */}
            <div className="flex items-center gap-4">
              <FitRing score={candidate.fitScore} size={64} />
              <div>
                <p className="text-slate-500" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
                  Fit Score
                </p>
                <p className="text-slate-300" style={{ fontSize: 13 }}>
                  {candidate.fitScore >= 90 ? 'Exceptional match' : candidate.fitScore >= 80 ? 'Strong match' : candidate.fitScore >= 70 ? 'Good match' : 'Partial match'}
                </p>
              </div>
            </div>

            {/* Summary */}
            <div>
              <p className="text-slate-500 uppercase tracking-wider mb-2" style={{ fontSize: 11, fontWeight: 600 }}>
                Summary
              </p>
              <p className="text-slate-400" style={{ fontSize: 13.5, lineHeight: 1.7 }}>
                {candidate.summary}
              </p>
            </div>

            {/* Experience + Education */}
            <div className="grid grid-cols-1 gap-3">
              <div className="rounded-xl p-3" style={{ background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(148,163,184,0.06)' }}>
                <p className="text-slate-500 mb-1" style={{ fontSize: 11, fontWeight: 600 }}>Experience</p>
                <p className="text-slate-300" style={{ fontSize: 13 }}>{candidate.experience}</p>
              </div>
              <div className="rounded-xl p-3" style={{ background: 'rgba(30,41,59,0.5)', border: '1px solid rgba(148,163,184,0.06)' }}>
                <p className="text-slate-500 mb-1" style={{ fontSize: 11, fontWeight: 600 }}>Education</p>
                <p className="text-slate-300" style={{ fontSize: 13 }}>{candidate.education}</p>
              </div>
            </div>

            {/* Skills */}
            <div>
              <p className="text-slate-500 uppercase tracking-wider mb-2" style={{ fontSize: 11, fontWeight: 600 }}>
                Skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {candidate.allSkills.map((skill) => {
                  const isTop = candidate.topSkills.includes(skill)
                  return (
                    <span
                      key={skill}
                      className="rounded-lg px-2.5 py-1 font-medium"
                      style={{
                        fontSize: 12,
                        background: isTop ? 'rgba(59,130,246,0.12)' : 'rgba(30,41,59,0.6)',
                        border: isTop ? '1px solid rgba(59,130,246,0.25)' : '1px solid rgba(148,163,184,0.08)',
                        color: isTop ? '#3B82F6' : '#64748B',
                      }}
                    >
                      {isTop && <span style={{ marginRight: 4 }}>✓</span>}
                      {skill}
                    </span>
                  )
                })}
              </div>
            </div>

            {/* CTA */}
            <div className="flex gap-3 pt-2">
              <button
                className="flex-1 rounded-xl font-semibold py-3 text-center"
                style={{
                  background: 'linear-gradient(135deg, #3B82F6, #2563EB)',
                  color: '#fff',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 14,
                  boxShadow: '0 4px 16px rgba(59,130,246,0.25)',
                }}
              >
                Contact Candidate
              </button>
              <button
                className="rounded-xl font-semibold py-3 px-5"
                style={{
                  background: 'rgba(59,130,246,0.08)',
                  border: '1px solid rgba(59,130,246,0.2)',
                  color: '#3B82F6',
                  cursor: 'pointer',
                  fontSize: 14,
                }}
              >
                Save
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

// ─── Candidate Card ───────────────────────────────────────────────────────────

function CandidateCard({ candidate, onViewProfile }: { candidate: Candidate; onViewProfile: () => void }) {
  return (
    <motion.div
      className="rounded-xl p-4 flex items-center gap-4"
      style={{
        background: 'rgba(15,23,42,0.6)',
        border: '1px solid rgba(148,163,184,0.06)',
      }}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      whileHover={{ borderColor: 'rgba(59,130,246,0.2)' }}
    >
      {/* Avatar */}
      <div
        className="rounded-xl font-bold text-white flex items-center justify-center shrink-0"
        style={{
          width: 40,
          height: 40,
          background: 'linear-gradient(135deg, #3B82F6, #6366F1)',
          fontSize: 16,
        }}
      >
        {candidate.name.charAt(0)}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-slate-200 truncate" style={{ fontSize: 14 }}>
          {candidate.name}
        </p>
        <p className="text-slate-500 truncate" style={{ fontSize: 12 }}>
          {candidate.title}
        </p>
        <div className="flex flex-wrap gap-1 mt-1.5">
          {candidate.topSkills.map((skill) => (
            <span
              key={skill}
              className="rounded px-1.5 py-0.5 font-medium"
              style={{
                fontSize: 10,
                background: 'rgba(59,130,246,0.1)',
                border: '1px solid rgba(59,130,246,0.2)',
                color: '#3B82F6',
              }}
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Score + actions */}
      <div className="flex items-center gap-3 shrink-0">
        <FitRing score={candidate.fitScore} size={44} />
        <div className="flex flex-col gap-1.5">
          <button
            onClick={onViewProfile}
            className="rounded-lg font-semibold px-3 py-1.5 transition-all"
            style={{
              background: 'rgba(59,130,246,0.1)',
              border: '1px solid rgba(59,130,246,0.2)',
              color: '#3B82F6',
              cursor: 'pointer',
              fontSize: 11,
              whiteSpace: 'nowrap',
            }}
          >
            View Profile
          </button>
          <button
            className="rounded-lg font-semibold px-3 py-1.5 transition-all"
            style={{
              background: 'rgba(30,41,59,0.6)',
              border: '1px solid rgba(148,163,184,0.08)',
              color: '#64748B',
              cursor: 'pointer',
              fontSize: 11,
            }}
          >
            Contact
          </button>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Job Row ──────────────────────────────────────────────────────────────────

function JobRow({ job }: { job: PostedJob }) {
  const [expanded, setExpanded] = useState(false)
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null)

  const postedDate = new Date(job.postedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })

  return (
    <>
      {selectedCandidate && (
        <CandidateModal
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
        />
      )}

      <motion.div
        className="glass rounded-2xl overflow-hidden"
        style={{ border: expanded ? '1px solid rgba(59,130,246,0.18)' : '1px solid rgba(148,163,184,0.06)' }}
        layout
        transition={{ duration: 0.25 }}
      >
        {/* Job header row */}
        <button
          onClick={() => setExpanded((e) => !e)}
          className="w-full text-left p-5"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap mb-1">
                <h3 className="font-semibold text-slate-100" style={{ fontSize: 15 }}>
                  {job.title}
                </h3>
                <StatusBadge status={job.status} />
              </div>
              <p className="text-slate-500" style={{ fontSize: 12 }}>
                {job.location} {job.remote ? '· Remote' : ''} · Posted {postedDate}
              </p>
            </div>

            {/* Stats */}
            <div className="hidden sm:flex items-center gap-5 shrink-0">
              <div className="text-center">
                <p className="font-bold text-slate-200" style={{ fontSize: 20 }}>
                  {job.applicantCount}
                </p>
                <p className="text-slate-600" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Applicants
                </p>
              </div>
              <div className="text-center">
                <p className="font-bold" style={{ fontSize: 20, color: '#3B82F6' }}>
                  {job.matchCount}
                </p>
                <p className="text-slate-600" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Matches
                </p>
              </div>
            </div>

            {/* Expand icon */}
            <div
              className="flex items-center justify-center rounded-lg transition-transform shrink-0"
              style={{
                width: 28,
                height: 28,
                background: 'rgba(148,163,184,0.06)',
                fontSize: 12,
                color: '#475569',
                transform: expanded ? 'rotate(180deg)' : 'none',
                transition: 'transform 0.2s',
              }}
            >
              ▾
            </div>
          </div>

          {/* Fit score distribution (mini chart) */}
          {job.fitScoreDistribution.length > 0 && !expanded && (
            <div className="mt-4 h-12">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={job.fitScoreDistribution} barSize={14} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                  <Bar dataKey="count" fill="rgba(59,130,246,0.5)" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </button>

        {/* Expanded: candidates + full chart */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ overflow: 'hidden' }}
            >
              <div
                className="px-5 pb-5"
                style={{ borderTop: '1px solid rgba(148,163,184,0.06)' }}
              >
                {/* Full distribution chart */}
                {job.fitScoreDistribution.length > 0 && (
                  <div className="mt-5 mb-6">
                    <p className="text-slate-500 mb-3" style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Applicant Fit Score Distribution
                    </p>
                    <div style={{ height: 100 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={job.fitScoreDistribution} barSize={24} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                          <XAxis dataKey="range" tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <Tooltip
                            contentStyle={{
                              background: 'rgba(15,23,42,0.95)',
                              border: '1px solid rgba(59,130,246,0.2)',
                              borderRadius: 8,
                              fontSize: 12,
                              color: '#CBD5E1',
                            }}
                            cursor={{ fill: 'rgba(59,130,246,0.05)' }}
                          />
                          <Bar dataKey="count" fill="#3B82F6" radius={[3, 3, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Candidates */}
                {job.candidates.length > 0 ? (
                  <div>
                    <p className="text-slate-500 mb-3" style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Top Matches ({job.candidates.length})
                    </p>
                    <div className="flex flex-col gap-2.5">
                      {job.candidates.map((c) => (
                        <CandidateCard
                          key={c.id}
                          candidate={c}
                          onViewProfile={() => setSelectedCandidate(c)}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="py-6 text-center">
                    <p className="text-slate-600" style={{ fontSize: 13 }}>
                      {job.status === 'draft'
                        ? 'Publish this job to start receiving applicants.'
                        : 'Candidate matching in progress — check back soon.'}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  )
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export default function EmployerDashboard() {
  const navigate = useNavigate()
  const { postedJobs } = useEmployerStore()
  const [filter, setFilter] = useState<'all' | 'active' | 'draft' | 'closed'>('all')

  const filtered =
    filter === 'all' ? postedJobs : postedJobs.filter((j) => j.status === filter)

  const totalApplicants = postedJobs.reduce((sum, j) => sum + j.applicantCount, 0)
  const totalMatches = postedJobs.reduce((sum, j) => sum + j.matchCount, 0)
  const activeCount = postedJobs.filter((j) => j.status === 'active').length

  return (
    <div className="min-h-screen px-4 py-10" style={{ background: '#0A1628' }}>
      <div className="max-w-screen-lg mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-8">
          <div>
            <h1
              className="font-black text-slate-100 mb-1"
              style={{ fontSize: 26, letterSpacing: '-0.02em' }}
            >
              Employer Dashboard
            </h1>
            <p className="text-slate-500" style={{ fontSize: 14 }}>
              {postedJobs.length} job{postedJobs.length !== 1 ? 's' : ''} posted · {totalApplicants} total applicants
            </p>
          </div>
          <button
            onClick={() => navigate('/employer/post')}
            className="flex items-center gap-2 rounded-xl font-semibold px-5 py-3 shrink-0"
            style={{
              background: 'linear-gradient(135deg, #3B82F6, #2563EB)',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
              fontSize: 13,
              boxShadow: '0 4px 16px rgba(59,130,246,0.3)',
            }}
          >
            <span>+</span> Post a Job
          </button>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Active Jobs', value: activeCount, color: '#3B82F6' },
            { label: 'Total Applicants', value: totalApplicants, color: '#6366F1' },
            { label: 'AI Matches', value: totalMatches, color: '#22C55E' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              className="glass rounded-2xl p-5 text-center"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <p
                className="font-black mb-1"
                style={{ fontSize: 28, color: stat.color }}
              >
                {stat.value}
              </p>
              <p className="text-slate-500" style={{ fontSize: 12 }}>
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-2 mb-6">
          {(['all', 'active', 'draft', 'closed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="rounded-lg px-4 py-2 font-medium capitalize transition-all"
              style={{
                fontSize: 13,
                background:
                  filter === f ? 'rgba(59,130,246,0.12)' : 'rgba(30,41,59,0.4)',
                border:
                  filter === f
                    ? '1px solid rgba(59,130,246,0.25)'
                    : '1px solid rgba(148,163,184,0.06)',
                color: filter === f ? '#3B82F6' : '#475569',
                cursor: 'pointer',
              }}
            >
              {f} {f === 'all' && `(${postedJobs.length})`}
              {f !== 'all' && `(${postedJobs.filter((j) => j.status === f).length})`}
            </button>
          ))}
        </div>

        {/* Job list */}
        {filtered.length > 0 ? (
          <div className="flex flex-col gap-4">
            {filtered.map((job, i) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <JobRow job={job} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="glass rounded-2xl p-16 text-center">
            <p className="text-slate-600 mb-4" style={{ fontSize: 14 }}>
              No {filter !== 'all' ? filter : ''} jobs found.
            </p>
            <button
              onClick={() => navigate('/employer/post')}
              className="rounded-xl font-semibold px-6 py-2.5"
              style={{
                background: 'rgba(59,130,246,0.1)',
                border: '1px solid rgba(59,130,246,0.2)',
                color: '#3B82F6',
                cursor: 'pointer',
                fontSize: 13,
              }}
            >
              Post your first job
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
