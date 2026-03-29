import { useState, useEffect } from 'react'
import { useJobStore } from '../store/jobStore'
import JobCard from '../components/JobCard'
import type { SortOption } from '../types'

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'fitScore',  label: 'Fit Score' },
  { value: 'recency',   label: 'Most Recent' },
]

export default function JobsPage() {
  const { filters, setFilters, isLoading, search, filteredJobs } = useJobStore()
  const [searchInput, setSearchInput] = useState(filters.query)
  const [page, setPage] = useState(1)
  const PER_PAGE = 4

  const allJobs = filteredJobs()
  const totalPages = Math.ceil(allJobs.length / PER_PAGE)
  const pagedJobs = allJobs.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  useEffect(() => { setPage(1) }, [filters])

  const handleSearch = () => {
    search(searchInput)
  }

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 60px)',
        background: 'radial-gradient(ellipse at 50% 0%, rgba(34,197,94,0.04) 0%, transparent 50%), #0F172A',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 28, alignItems: 'start' }}>

          {/* Sidebar — Filters */}
          <aside
            style={{
              background: 'rgba(30,41,59,0.5)',
              border: '1px solid rgba(148,163,184,0.1)',
              borderRadius: 14,
              padding: 20,
              position: 'sticky',
              top: 80,
            }}
          >
            <h2 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 700, color: '#F1F5F9' }}>
              Filters
            </h2>

            {/* Remote toggle */}
            <div style={filterGroupStyle}>
              <label style={filterLabelStyle}>Work Type</label>
              <div style={{ display: 'flex', gap: 6 }}>
                {[
                  { label: 'All',    value: null },
                  { label: 'Remote', value: true },
                  { label: 'On-site', value: false },
                ].map(({ label, value }) => (
                  <button
                    key={label}
                    onClick={() => setFilters({ remote: value })}
                    style={{
                      flex: 1,
                      padding: '7px 0',
                      borderRadius: 7,
                      border: '1px solid',
                      borderColor: filters.remote === value ? 'rgba(34,197,94,0.4)' : 'rgba(148,163,184,0.12)',
                      background: filters.remote === value ? 'rgba(34,197,94,0.1)' : 'transparent',
                      color: filters.remote === value ? '#22C55E' : '#64748B',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Salary range */}
            <div style={filterGroupStyle}>
              <label style={filterLabelStyle}>
                Min Salary: {formatSalary(filters.salaryMin)}
              </label>
              <input
                type="range"
                min={0}
                max={300000}
                step={10000}
                value={filters.salaryMin}
                onChange={(e) => setFilters({ salaryMin: Number(e.target.value) })}
                style={{ width: '100%', accentColor: '#22C55E' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#475569' }}>
                <span>$0</span><span>$300k</span>
              </div>
            </div>

            {/* Sort */}
            <div style={filterGroupStyle}>
              <label style={filterLabelStyle}>Sort By</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setFilters({ sort: opt.value })}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 7,
                      border: '1px solid',
                      borderColor: filters.sort === opt.value ? 'rgba(34,197,94,0.3)' : 'rgba(148,163,184,0.1)',
                      background: filters.sort === opt.value ? 'rgba(34,197,94,0.08)' : 'transparent',
                      color: filters.sort === opt.value ? '#22C55E' : '#64748B',
                      fontSize: 13,
                      fontWeight: 500,
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s',
                    }}
                  >
                    {filters.sort === opt.value && '✓ '}{opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Reset */}
            <button
              onClick={() => { setFilters({ remote: null, salaryMin: 0, sort: 'relevance' }); setSearchInput('') }}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: 7,
                border: '1px solid rgba(148,163,184,0.1)',
                background: 'transparent',
                color: '#475569',
                fontSize: 12,
                cursor: 'pointer',
                marginTop: 4,
              }}
            >
              Reset filters
            </button>
          </aside>

          {/* Main content */}
          <main>
            {/* Search bar */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16, color: '#475569' }}>
                  🔍
                </span>
                <input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Search roles, companies, locations..."
                  style={{
                    width: '100%',
                    padding: '13px 16px 13px 44px',
                    background: 'rgba(30,41,59,0.6)',
                    border: '1px solid rgba(148,163,184,0.12)',
                    borderRadius: 11,
                    color: '#F1F5F9',
                    fontSize: 15,
                    outline: 'none',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = 'rgba(34,197,94,0.4)' }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(148,163,184,0.12)' }}
                />
              </div>
              <button
                onClick={handleSearch}
                style={{
                  padding: '13px 22px',
                  borderRadius: 11,
                  border: 'none',
                  background: 'linear-gradient(135deg, #22C55E, #16A34A)',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Search
              </button>
            </div>

            {/* Results header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontSize: 14, color: '#64748B' }}>
                {isLoading ? 'Searching...' : `${allJobs.length} jobs found`}
              </span>
              <span style={{ fontSize: 13, color: '#475569' }}>
                Page {page} of {totalPages || 1}
              </span>
            </div>

            {/* Job list */}
            {isLoading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    style={{
                      height: 140,
                      background: 'rgba(30,41,59,0.4)',
                      borderRadius: 14,
                      animation: 'pulse 1.5s ease-in-out infinite',
                    }}
                  />
                ))}
              </div>
            ) : pagedJobs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 32px', color: '#475569' }}>
                <div style={{ fontSize: 40, marginBottom: 16 }}>🔍</div>
                <p style={{ fontSize: 16, fontWeight: 600, color: '#64748B' }}>No jobs match your filters</p>
                <p style={{ fontSize: 13, marginTop: 4 }}>Try adjusting your search or filters</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {pagedJobs.map((job, i) => (
                  <JobCard key={job.id} job={job} index={i} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 28 }}>
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  style={paginationButtonStyle(page === 1)}
                >
                  ← Prev
                </button>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    style={{
                      ...paginationButtonStyle(false),
                      background: page === i + 1 ? 'rgba(34,197,94,0.15)' : 'transparent',
                      borderColor: page === i + 1 ? 'rgba(34,197,94,0.4)' : 'rgba(148,163,184,0.1)',
                      color: page === i + 1 ? '#22C55E' : '#64748B',
                    }}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  style={paginationButtonStyle(page === totalPages)}
                >
                  Next →
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

function formatSalary(n: number): string {
  return n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`
}

const filterGroupStyle: React.CSSProperties = {
  marginBottom: 20,
}
const filterLabelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 11,
  fontWeight: 700,
  color: '#475569',
  textTransform: 'uppercase',
  letterSpacing: '0.8px',
  marginBottom: 8,
}
const paginationButtonStyle = (disabled: boolean): React.CSSProperties => ({
  padding: '7px 14px',
  borderRadius: 8,
  border: '1px solid rgba(148,163,184,0.12)',
  background: 'transparent',
  color: disabled ? '#334155' : '#64748B',
  fontSize: 13,
  cursor: disabled ? 'not-allowed' : 'pointer',
  opacity: disabled ? 0.4 : 1,
})
