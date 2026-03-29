import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useEmployerStore } from '../../store/employerStore'

const FEATURES = [
  {
    icon: '✦',
    title: 'AI-Written Job Descriptions',
    desc: 'Answer 5 quick questions. Our AI drafts a polished, ATS-optimized JD in seconds.',
  },
  {
    icon: '◐',
    title: 'Smart Candidate Matching',
    desc: 'Every applicant is scored against your role requirements — no more manual resume sifting.',
  },
  {
    icon: '⊞',
    title: 'Fit Score for Candidates',
    desc: 'Instantly see who has the right skills, experience, and culture match for your team.',
  },
  {
    icon: '◎',
    title: 'One-Click Outreach',
    desc: 'Generate personalized outreach messages for top candidates with a single click.',
  },
]

export default function EmployerLanding() {
  const navigate = useNavigate()
  const { postedJobs } = useEmployerStore()
  const activeJobs = postedJobs.filter((j) => j.status === 'active')

  return (
    <div className="min-h-screen" style={{ background: '#0A1628' }}>
      {/* Hero */}
      <section className="relative overflow-hidden pt-20 pb-24 px-6">
        {/* Background orbs */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            style={{
              position: 'absolute',
              top: '15%',
              left: '20%',
              width: 480,
              height: 480,
              background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)',
              borderRadius: '50%',
              filter: 'blur(40px)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '40%',
              right: '15%',
              width: 320,
              height: 320,
              background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)',
              borderRadius: '50%',
              filter: 'blur(30px)',
            }}
          />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          {/* Badge */}
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8"
            style={{
              background: 'rgba(59,130,246,0.1)',
              border: '1px solid rgba(59,130,246,0.2)',
            }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <span style={{ fontSize: 11, color: '#3B82F6', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              For Employers
            </span>
          </motion.div>

          <motion.h1
            className="font-black text-slate-50 leading-none mb-6"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', letterSpacing: '-0.03em' }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
          >
            Hire smarter with{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #3B82F6, #6366F1)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              AI-powered
            </span>
            <br />candidate intelligence
          </motion.h1>

          <motion.p
            className="text-slate-400 mb-10 max-w-xl mx-auto"
            style={{ fontSize: 18, lineHeight: 1.7 }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
          >
            Post a job in minutes. Let AI write the JD, rank every applicant by fit score,
            and surface the best matches — so you spend less time screening and more time hiring.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <button
              onClick={() => navigate('/employer/post')}
              className="flex items-center gap-2.5 font-semibold px-8 py-4 rounded-xl transition-all"
              style={{
                background: 'linear-gradient(135deg, #3B82F6, #2563EB)',
                color: '#fff',
                fontSize: 15,
                boxShadow: '0 4px 24px rgba(59,130,246,0.35)',
                border: 'none',
                cursor: 'pointer',
                minWidth: 200,
              }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.boxShadow =
                  '0 6px 32px rgba(59,130,246,0.5)'
                ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.boxShadow =
                  '0 4px 24px rgba(59,130,246,0.35)'
                ;(e.currentTarget as HTMLButtonElement).style.transform = 'none'
              }}
            >
              <span style={{ fontSize: 16 }}>✦</span>
              Post a Job with AI
            </button>

            {activeJobs.length > 0 && (
              <button
                onClick={() => navigate('/employer/dashboard')}
                className="flex items-center gap-2 font-semibold px-8 py-4 rounded-xl transition-all"
                style={{
                  background: 'rgba(59,130,246,0.08)',
                  border: '1px solid rgba(59,130,246,0.2)',
                  color: '#3B82F6',
                  fontSize: 15,
                  cursor: 'pointer',
                  minWidth: 200,
                }}
                onMouseEnter={(e) => {
                  ;(e.currentTarget as HTMLButtonElement).style.background =
                    'rgba(59,130,246,0.14)'
                }}
                onMouseLeave={(e) => {
                  ;(e.currentTarget as HTMLButtonElement).style.background =
                    'rgba(59,130,246,0.08)'
                }}
              >
                <span style={{ fontSize: 16 }}>⊞</span>
                View Dashboard
                <span
                  className="rounded-full font-bold"
                  style={{
                    background: '#3B82F6',
                    color: '#fff',
                    fontSize: 11,
                    padding: '1px 7px',
                    marginLeft: 2,
                  }}
                >
                  {activeJobs.length}
                </span>
              </button>
            )}
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-6 pb-16">
        <div className="max-w-screen-lg mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { value: '2 min', label: 'Average JD draft time' },
              { value: '94%', label: 'Fit score accuracy' },
              { value: '3×', label: 'Faster to first hire' },
              { value: '10K+', label: 'Candidates in network' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                className="glass rounded-2xl p-6 text-center"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + i * 0.07 }}
              >
                <div
                  className="font-black mb-1"
                  style={{
                    fontSize: 28,
                    background: 'linear-gradient(135deg, #3B82F6, #6366F1)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {stat.value}
                </div>
                <div className="text-slate-500" style={{ fontSize: 12, lineHeight: 1.4 }}>
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 pb-24">
        <div className="max-w-screen-lg mx-auto">
          <motion.h2
            className="text-center font-bold text-slate-100 mb-12"
            style={{ fontSize: 28, letterSpacing: '-0.02em' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Everything you need to hire well
          </motion.h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                className="glass rounded-2xl p-6"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.55 + i * 0.08 }}
              >
                <div
                  className="flex items-center justify-center rounded-xl mb-4"
                  style={{
                    width: 40,
                    height: 40,
                    background: 'rgba(59,130,246,0.1)',
                    border: '1px solid rgba(59,130,246,0.2)',
                    fontSize: 17,
                    color: '#3B82F6',
                  }}
                >
                  {f.icon}
                </div>
                <h3
                  className="font-semibold text-slate-100 mb-2"
                  style={{ fontSize: 15 }}
                >
                  {f.title}
                </h3>
                <p className="text-slate-500" style={{ fontSize: 13.5, lineHeight: 1.6 }}>
                  {f.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-6 pb-24">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div
            className="glass rounded-3xl p-10"
            style={{ border: '1px solid rgba(59,130,246,0.15)' }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <h2
              className="font-bold text-slate-100 mb-3"
              style={{ fontSize: 24, letterSpacing: '-0.02em' }}
            >
              Ready to find your next hire?
            </h2>
            <p className="text-slate-500 mb-7" style={{ fontSize: 14 }}>
              Post your first job in under 2 minutes. No credit card required.
            </p>
            <button
              onClick={() => navigate('/employer/post')}
              className="font-semibold px-10 py-3.5 rounded-xl"
              style={{
                background: 'linear-gradient(135deg, #3B82F6, #2563EB)',
                color: '#fff',
                fontSize: 15,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 20px rgba(59,130,246,0.3)',
              }}
            >
              Get Started →
            </button>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
