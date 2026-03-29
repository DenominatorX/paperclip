import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useJobStore } from '../store/jobStore'
import JobCard from '../components/JobCard'
import type { SortOption } from '../types'

const SORT_OPTIONS: { value: SortOption; label: string; icon: string }[] = [
  { value: 'relevance', label: 'Relevance', icon: '✦' },
  { value: 'fitScore',  label: 'Fit Score',  icon: '◐' },
  { value: 'recency',   label: 'Recent',     icon: '⏱' },
]

const WORK_TYPE = [
  { label: 'All',     value: null,  icon: '⊞' },
  { label: 'Remote',  value: true,  icon: '🌐' },
  { label: 'On-site', value: false, icon: '🏢' },
]

const SALARY_PRESETS = [
  { label: 'Any',    value: 0 },
  { label: '$80k+',  value: 80000 },
  { label: '$120k+', value: 120000 },
  { label: '$150k+', value: 150000 },
  { label: '$200k+', value: 200000 },
]

const LOAD_MORE_STEP = 6

export default function JobsPage() {
  const { filters, setFilters, isLoading, search, filteredJobs } = useJobStore()
  const [searchInput, setSearchInput] = useState(filters.query)
  const [displayCount, setDisplayCount] = useState(LOAD_MORE_STEP)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  const allJobs = filteredJobs()
  const visibleJobs = allJobs.slice(0, displayCount)
  const hasMore = displayCount < allJobs.length

  // Reset display count when filters change
  useEffect(() => {
    setDisplayCount(LOAD_MORE_STEP)
  }, [filters])

  // Cmd+K focus search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const handleSearch = useCallback(() => {
    search(searchInput)
  }, [search, searchInput])

  const handleLoadMore = () => {
    setIsLoadingMore(true)
    setTimeout(() => {
      setDisplayCount((c) => c + LOAD_MORE_STEP)
      setIsLoadingMore(false)
    }, 400)
  }

  return (
    <div
      className="min-h-screen"
      style={{
        background: 'radial-gradient(ellipse 80% 40% at 50% -5%, rgba(34,197,94,0.04) 0%, transparent 60%), #0A1628',
      }}
    >
      <div className="max-w-screen-xl mx-auto px-6 py-10">

        {/* Page header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1
            className="text-slate-100 font-black mb-1"
            style={{ fontSize: 'clamp(22px, 4vw, 32px)', letterSpacing: '-0.03em' }}
          >
            Job Command Center
          </h1>
          <p className="text-slate-500 text-sm">
            {allJobs.length.toLocaleString()} jobs matched · Sorted by {SORT_OPTIONS.find(s => s.value === filters.sort)?.label}
          </p>
        </motion.div>

        {/* AI Search bar — full width */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div
            className="flex gap-3 rounded-2xl p-2"
            style={{
              background: 'rgba(30,41,59,0.5)',
              border: '1px solid rgba(148,163,184,0.1)',
              boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
            }}
          >
            <div className="relative flex-1">
              <span
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                style={{ fontSize: 15 }}
              >
                ⌕
              </span>
              <input
                ref={searchRef}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder='Find remote React roles over $150k… (⌘K)'
                className="w-full py-3 pl-10 pr-4 bg-transparent text-slate-100 text-sm outline-none"
                style={{ fontFamily: 'var(--font-sans)' }}
              />
            </div>
            <button
              onClick={handleSearch}
              className="btn-primary py-3 px-6 rounded-xl text-sm font-bold shrink-0"
            >
              Search
            </button>
          </div>
        </motion.div>

        {/* Filter chips row */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <div
            className="flex gap-2 overflow-x-auto pb-2"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {/* Work type chips */}
            <div className="flex gap-2 shrink-0">
              {WORK_TYPE.map(({ label, value, icon }) => (
                <button
                  key={label}
                  onClick={() => setFilters({ remote: value })}
                  className={`chip shrink-0 ${filters.remote === value ? 'active' : ''}`}
                >
                  <span>{icon}</span> {label}
                </button>
              ))}
            </div>

            {/* Divider */}
            <div className="shrink-0 w-px mx-1" style={{ background: 'rgba(148,163,184,0.1)', alignSelf: 'stretch' }} />

            {/* Salary chips */}
            <div className="flex gap-2 shrink-0">
              {SALARY_PRESETS.map(({ label, value }) => (
                <button
                  key={label}
                  onClick={() => setFilters({ salaryMin: value })}
                  className={`chip shrink-0 ${filters.salaryMin === value ? 'active' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Divider */}
            <div className="shrink-0 w-px mx-1" style={{ background: 'rgba(148,163,184,0.1)', alignSelf: 'stretch' }} />

            {/* Sort chips */}
            <div className="flex gap-2 shrink-0">
              {SORT_OPTIONS.map(({ value, label, icon }) => (
                <button
                  key={value}
                  onClick={() => setFilters({ sort: value })}
                  className={`chip shrink-0 ${filters.sort === value ? 'active' : ''}`}
                >
                  <span style={{ fontSize: 10 }}>{icon}</span> {label}
                </button>
              ))}
            </div>

            {/* Reset */}
            {(filters.remote !== null || filters.salaryMin > 0 || filters.sort !== 'relevance') && (
              <button
                onClick={() => { setFilters({ remote: null, salaryMin: 0, sort: 'relevance' }); setSearchInput('') }}
                className="chip shrink-0"
                style={{ color: '#EF4444', borderColor: 'rgba(239,68,68,0.2)' }}
              >
                ✕ Clear
              </button>
            )}
          </div>
        </motion.div>

        {/* Jobs grid */}
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton rounded-2xl" style={{ height: 200 }} />
            ))}
          </div>
        ) : visibleJobs.length === 0 ? (
          <motion.div
            className="text-center py-24"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="text-5xl mb-5">🔍</div>
            <p className="text-slate-400 font-semibold text-lg mb-2">No jobs match your filters</p>
            <p className="text-slate-600 text-sm">Try adjusting your search or clearing filters</p>
          </motion.div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {visibleJobs.map((job, i) => (
                  <motion.div
                    key={job.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: i < LOAD_MORE_STEP ? i * 0.05 : 0 }}
                  >
                    <JobCard job={job} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Load more */}
            {hasMore && (
              <div className="flex flex-col items-center mt-10 gap-3">
                <p className="text-slate-600 text-sm">
                  Showing {visibleJobs.length} of {allJobs.length} jobs
                </p>
                <button
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className="btn-ghost px-8 py-3 rounded-2xl text-sm font-semibold"
                  style={{ minWidth: 180 }}
                >
                  {isLoadingMore ? (
                    <span className="flex items-center gap-2">
                      <span className="inline-block rounded-full border-2 border-slate-600 border-t-slate-400 animate-spin" style={{ width: 14, height: 14 }} />
                      Loading…
                    </span>
                  ) : `Load More (${Math.min(LOAD_MORE_STEP, allJobs.length - displayCount)} more)`}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
