'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { Theme, Listing, ApiStats, Filters } from './types';
import { DEFAULT_FILTERS } from './types';
import Header from './Header';
import StatsBar from './StatsBar';
import FilterPanel from './FilterPanel';
import ListingCard from './ListingCard';
import DetailPanel from './DetailPanel';
import SortDropdown from './SortDropdown';
import SearchBar from './SearchBar';
import CompareModal from './CompareModal';
import AiSearchBar from './AiSearchBar';
import SavedSearches from './SavedSearches';
import dynamic from 'next/dynamic';

const MapView = dynamic(() => import('./MapView'), { ssr: false, loading: () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: 400, background: 'var(--bg-elevated)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
    Loading map…
  </div>
) });

interface ApiResponse {
  listings: Listing[];
  stats: ApiStats;
  meta: { dataFresh: boolean; refreshTriggered: boolean };
  pagination: { page: number; limit: number; total: number; pages: number };
}

/* ── Mobile bottom sheet ──────────────────────────────────────────────────── */
function MobileSheet({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0"
        style={{ background: 'rgba(0,0,0,0.5)' }}
        onClick={onClose}
      />
      <div
        className="absolute bottom-0 left-0 right-0 slide-up"
        style={{
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderBottom: 'none',
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Drag handle */}
        <div
          style={{
            flexShrink: 0,
            padding: '12px 16px 4px',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ width: 36, height: 4, borderRadius: 2, background: 'var(--border)' }} />
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              right: 16,
              top: 12,
              padding: 6,
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 32,
              minHeight: 32,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
              <path d="M3.646 3.646a.5.5 0 0 1 .708 0L8 7.293l3.646-3.647a.5.5 0 0 1 .708.708L8.707 8l3.647 3.646a.5.5 0 0 1-.708.708L8 8.707l-3.646 3.647a.5.5 0 0 1-.708-.708L7.293 8 3.646 4.354a.5.5 0 0 1 0-.708z" />
            </svg>
          </button>
        </div>
        <div style={{ overflowY: 'auto', flex: 1, paddingBottom: 'env(safe-area-inset-bottom, 16px)' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

/* ── Skeleton grid ────────────────────────────────────────────────────────── */
function SkeletonGrid() {
  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl shimmer" style={{ height: 340, border: '1px solid var(--border)' }} />
      ))}
    </div>
  );
}

/* ── Empty / Error states ─────────────────────────────────────────────────── */
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div style={{ fontSize: 52, marginBottom: 12 }}>🏖️</div>
      <h2 className="text-xl font-semibold mb-2" style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
        No homes found
      </h2>
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
        Try adjusting your filters or expanding the price range.
      </p>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
      <div style={{ fontSize: 40 }}>⚠️</div>
      <p className="text-sm max-w-xs" style={{ color: 'var(--text-muted)' }}>{message}</p>
      <button
        onClick={onRetry}
        className="px-4 py-2 rounded-lg text-sm font-semibold"
        style={{ background: 'var(--accent)', color: 'var(--accent-text)' }}
      >
        Retry
      </button>
    </div>
  );
}

/* ── Compare floating bar ─────────────────────────────────────────────────── */
function CompareBar({ count, onCompare, onClear }: { count: number; onCompare: () => void; onClear: () => void }) {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 60,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 16px',
        background: 'var(--bg-card)',
        border: '1.5px solid var(--accent)',
        borderRadius: 999,
        boxShadow: 'var(--shadow-panel)',
      }}
    >
      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>
        {count} home{count > 1 ? 's' : ''} selected
      </span>
      {count >= 2 && (
        <button
          onClick={onCompare}
          style={{ padding: '5px 14px', background: 'var(--accent)', color: 'var(--accent-text)', border: 'none', borderRadius: 999, fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
        >
          Compare →
        </button>
      )}
      <button
        onClick={onClear}
        style={{ padding: '5px 10px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 999, fontSize: '0.72rem', color: 'var(--text-muted)', cursor: 'pointer' }}
      >
        Clear
      </button>
    </div>
  );
}

/* ── Main component ───────────────────────────────────────────────────────── */
export default function HomeQuest() {
  const [theme, setTheme] = useState<Theme>('pearl');
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [listings, setListings] = useState<Listing[]>([]);
  const [stats, setStats] = useState<ApiStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [dataFresh, setDataFresh] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // SearchBar state
  const [searchLabel, setSearchLabel] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  // AI search state
  const [aiInterpretation, setAiInterpretation] = useState<string | null>(null);

  // Map view state
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  // Compare mode state
  const [compareIds, setCompareIds] = useState<Set<string>>(new Set());
  const [showCompare, setShowCompare] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  /* ── Fetch ── */
  const fetchListings = useCallback(async (f: Filters, signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        maxPrice:         String(f.maxPrice),
        minBeds:          String(f.minBeds),
        minBaths:         String(f.minBaths),
        maxBeachDistance: String(f.maxBeachDistance),
        sortBy:           f.sortBy,
        limit:            '48',
      });
      if (f.region)                 params.set('region',            f.region);
      if (f.hasPool)                params.set('hasPool',           'true');
      if (f.hasParking)             params.set('hasParking',        'true');
      if (f.hasGarage)              params.set('hasGarage',         'true');
      if (f.evCharger)              params.set('evCharger',         'true');
      if (f.solarPanels)            params.set('solarPanels',       'true');
      if (f.isGated)                params.set('isGated',           'true');
      if (f.hoaAllowsRentals)       params.set('hoaAllowsRentals',  'true');
      if (f.hoaAllowsPets)          params.set('hoaAllowsPets',     'true');
      if (f.floodInsuranceRequired) params.set('floodInsuranceRequired', 'false');
      if (f.minLotSize > 0)         params.set('minLotSqft',        String(f.minLotSize));
      if (f.maxHoaFee > 0)          params.set('maxHoaFee',         String(f.maxHoaFee));
      if (f.maxPricePerSqft > 0)    params.set('maxPricePerSqft',   String(f.maxPricePerSqft));
      if (f.maxDaysOnMarket > 0)    params.set('maxDaysOnMarket',   String(f.maxDaysOnMarket));
      if (f.maxCrimeIndex > 0)      params.set('maxCrimeIndex',     String(f.maxCrimeIndex));
      if (f.minWalkScore > 0)       params.set('minWalkScore',      String(f.minWalkScore));
      if (f.maxAqi > 0)             params.set('maxAqi',            String(f.maxAqi));
      if (f.minSqft > 0)            params.set('minSqft',           String(f.minSqft));
      if (f.minBeds > 1)            params.set('minBeds',           String(f.minBeds));
      if (f.maxYearBuilt > 0)       params.set('maxYearBuilt',      String(f.maxYearBuilt));
      if (f.internetTier)           params.set('internetTier',      f.internetTier);
      if (f.waterSource)            params.set('waterSource',       f.waterSource);
      if (f.sewerOrSeptic)          params.set('sewerOrSeptic',     f.sewerOrSeptic);

      const res = await fetch(`/api/listings?${params}`, { signal });
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const data: ApiResponse = await res.json();
      setListings(data.listings);
      setStats(data.stats);
      setDataFresh(data.meta.dataFresh);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Failed to load listings');
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  /* ── Re-fetch on filter change ── */
  useEffect(() => {
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    fetchListings(filters, abortRef.current.signal);
  }, [filters, fetchListings]);

  /* ── Refresh ── */
  async function handleRefresh() {
    setRefreshing(true);
    try {
      await fetch('/api/refresh', { method: 'POST' });
      await fetchListings(filters);
    } finally {
      setRefreshing(false);
    }
  }

  /* ── Search complete: refetch listings ── */
  function handleSearchComplete(label: string) {
    setSearchLabel(label);
    setSearching(false);
    fetchListings(filters);
  }

  /* ── Filter helpers ── */
  function updateFilters(partial: Partial<Filters>) {
    setFilters(prev => ({ ...prev, ...partial }));
    setSelectedListing(null);
  }

  /* ── AI search: apply parsed filters ── */
  function handleAiFilters(parsed: Partial<Filters>, interpretation: string) {
    setAiInterpretation(interpretation);
    setFilters(prev => ({ ...prev, ...parsed }));
    setSelectedListing(null);
  }

  /* ── Saved search: load ── */
  function handleLoadSavedSearch(savedFilters: Partial<Filters>, location: string | null) {
    setFilters(prev => ({ ...prev, ...savedFilters }));
    if (location) setSearchLabel(location);
    setSelectedListing(null);
    setAiInterpretation(null);
  }

  /* ── Print / PDF shortlist ── */
  function printShortlist() {
    const top = listings.slice(0, 20);
    if (top.length === 0) return;
    const rows = top.map((l, i) => `
      <tr style="page-break-inside: avoid;">
        <td>${i + 1}</td>
        <td><strong>${l.address}</strong><br>${l.city}, ${l.state} ${l.zip}</td>
        <td>$${l.price.toLocaleString()}</td>
        <td>${l.beds}bd / ${l.baths}ba${l.sqft ? ` / ${l.sqft.toLocaleString()} sqft` : ''}</td>
        <td>${l.beachDistanceMiles < 99 ? `${l.beachDistanceMiles} mi` : '—'}</td>
        <td>${l.hoaMonthlyFee != null ? `$${l.hoaMonthlyFee}/mo` : '—'}</td>
        <td>${l.femaFloodZone ?? '—'}</td>
        <td>${l.walkScore ?? '—'}</td>
        <td><a href="${l.sourceUrl}" target="_blank">${l.source}</a></td>
      </tr>`).join('');

    const html = `<!DOCTYPE html><html><head><title>HomeQuest Shortlist</title>
      <style>
        body { font-family: Georgia, serif; padding: 24px; color: #1a1410; }
        h1 { font-size: 22px; margin-bottom: 4px; }
        p { color: #666; font-size: 12px; margin-bottom: 16px; }
        table { width: 100%; border-collapse: collapse; font-size: 11px; }
        th { background: #f5f3ef; padding: 6px 8px; text-align: left; border-bottom: 2px solid #e8e0d0; }
        td { padding: 6px 8px; border-bottom: 1px solid #e8e0d0; vertical-align: top; }
        a { color: #b8860b; }
        @media print { @page { margin: 16mm; } }
      </style></head><body>
      <h1>HomeQuest Shortlist</h1>
      <p>Generated ${new Date().toLocaleDateString()} · ${top.length} properties${searchLabel ? ` · ${searchLabel}` : ''}</p>
      <table><thead><tr>
        <th>#</th><th>Address</th><th>Price</th><th>Details</th>
        <th>Beach</th><th>HOA</th><th>Flood</th><th>Walk</th><th>Source</th>
      </tr></thead><tbody>${rows}</tbody></table>
      </body></html>`;

    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 400);
  }

  /* ── CSV export ── */
  function exportCsv() {
    if (listings.length === 0) return;
    const cols: (keyof Listing)[] = [
      'address', 'city', 'state', 'zip', 'price', 'beds', 'baths', 'sqft',
      'yearBuilt', 'source', 'beachDistanceMiles', 'walkScore', 'crimeIndexOverall',
      'hoaMonthlyFee', 'femaFloodZone', 'schoolRatingElementary', 'pricePerSqft',
      'estMonthlyPayment', 'hasPool', 'isGated', 'sourceUrl',
    ];
    const header = cols.join(',');
    const rows = listings.map(l =>
      cols.map(c => {
        const v = l[c];
        if (v == null) return '';
        const s = String(v);
        return s.includes(',') || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
      }).join(',')
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `homequest-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /* ── Compare helpers ── */
  function toggleCompare(listing: Listing) {
    setCompareIds(prev => {
      const next = new Set(prev);
      if (next.has(listing.id)) {
        next.delete(listing.id);
      } else if (next.size < 3) {
        next.add(listing.id);
      }
      return next;
    });
  }

  const compareListings = listings.filter(l => compareIds.has(l.id));
  const hasDetailPanel = !!selectedListing;

  return (
    <div
      data-theme={theme}
      style={{
        minHeight: '100vh',
        background: 'var(--bg)',
        color: 'var(--text-primary)',
        fontFamily: 'var(--font-body)',
      }}
    >
      {/* ── Header ── */}
      <Header
        theme={theme}
        onThemeChange={setTheme}
        onRefresh={handleRefresh}
        refreshing={refreshing}
      />

      {/* ── Search bar ── */}
      <SearchBar
        activeLabel={searchLabel}
        onSearchStart={label => { setSearchLabel(label); setSearching(true); }}
        onSearchComplete={handleSearchComplete}
      />

      {/* ── AI search bar ── */}
      <AiSearchBar onFiltersApplied={handleAiFilters} />

      {/* ── AI interpretation pill ── */}
      {aiInterpretation && (
        <div
          style={{
            padding: '6px 16px',
            background: 'color-mix(in srgb, var(--accent) 10%, var(--bg-elevated))',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span style={{ fontSize: '0.65rem', color: 'var(--accent)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>AI</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', flex: 1 }}>{aiInterpretation}</span>
          <button
            onClick={() => { setAiInterpretation(null); setFilters(DEFAULT_FILTERS); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.7rem', color: 'var(--text-muted)', padding: '2px 6px' }}
          >
            ✕ Clear
          </button>
        </div>
      )}

      {/* ── Stats bar ── */}
      {stats && <StatsBar stats={stats} dataFresh={dataFresh && !searching} />}

      {/* ── Body ── */}
      <div className="flex">

        {/* Desktop sidebar */}
        <aside
          className="hidden lg:block shrink-0"
          style={{
            width: 300,
            position: 'sticky',
            top: 52,
            height: 'calc(100vh - 52px)',
            overflowY: 'auto',
            background: 'var(--bg-card)',
            borderRight: '1px solid var(--border)',
          }}
        >
          <FilterPanel
            filters={filters}
            onChange={updateFilters}
            onClose={() => {}}
          />
        </aside>

        {/* Main column */}
        <main className="flex-1 min-w-0">
          {/* Toolbar */}
          <div
            className="flex items-center justify-between px-4 py-2.5"
            style={{
              borderBottom: '1px solid var(--border)',
              background: 'var(--bg-card)',
              position: 'sticky',
              top: 52,
              zIndex: 30,
            }}
          >
            <div className="flex items-center gap-2">
              {/* Mobile filter toggle */}
              <button
                className="lg:hidden flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border"
                onClick={() => setShowFilterSheet(true)}
                style={{
                  background: 'var(--bg-elevated)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-secondary)',
                  minHeight: 32,
                }}
              >
                <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M1.5 3h13a.5.5 0 0 1 0 1h-13a.5.5 0 0 1 0-1zm2 4h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1 0-1zm2 4h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1 0-1z" />
                </svg>
                Filters
              </button>

              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {loading ? 'Loading…' : `${stats?.total ?? 0} homes`}
              </span>

              {/* Compare mode toggle */}
              {compareIds.size > 0 && (
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: 'color-mix(in srgb, var(--accent) 15%, transparent)', color: 'var(--accent)' }}
                >
                  {compareIds.size} selected
                </span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {/* Grid / Map toggle */}
              <div style={{ display: 'flex', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
                {(['grid', 'map'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    style={{
                      padding: '4px 10px',
                      background: viewMode === mode ? 'var(--accent)' : 'var(--bg-elevated)',
                      color: viewMode === mode ? 'var(--accent-text)' : 'var(--text-muted)',
                      border: 'none',
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      minHeight: 28,
                    }}
                  >
                    {mode === 'grid' ? '⊞ Grid' : '🗺 Map'}
                  </button>
                ))}
              </div>
              <SavedSearches
                currentFilters={filters}
                currentLocation={searchLabel}
                onLoad={handleLoadSavedSearch}
              />
              {listings.length > 0 && (
                <>
                  <button
                    onClick={exportCsv}
                    title="Export to CSV"
                    style={{
                      padding: '4px 10px',
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border)',
                      borderRadius: 6,
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      minHeight: 28,
                    }}
                  >
                    ↓ CSV
                  </button>
                  <button
                    onClick={printShortlist}
                    title="Print / Save as PDF"
                    style={{
                      padding: '4px 10px',
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border)',
                      borderRadius: 6,
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      minHeight: 28,
                    }}
                  >
                    🖨 PDF
                  </button>
                </>
              )}
              <SortDropdown
                value={filters.sortBy}
                onChange={v => updateFilters({ sortBy: v })}
              />
            </div>
          </div>

          {/* Grid + detail panel side by side */}
          <div className="flex" style={{ alignItems: 'flex-start' }}>
            {/* Listings grid OR Map view */}
            <div
              className="flex-1 min-w-0 fade-in"
              style={{ transition: 'max-width 0.25s ease', padding: viewMode === 'map' ? 0 : 16 }}
            >
              {viewMode === 'map' ? (
                <div style={{ height: 'calc(100vh - 200px)', minHeight: 400 }}>
                  {listings.length > 0 ? (
                    <MapView
                      listings={listings}
                      onSelect={setSelectedListing}
                      selectedId={selectedListing?.id ?? null}
                    />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {loading ? 'Loading listings…' : 'No listings with GPS coordinates to map.'}
                    </div>
                  )}
                </div>
              ) : error ? (
                <ErrorState message={error} onRetry={() => fetchListings(filters)} />
              ) : loading ? (
                <SkeletonGrid />
              ) : listings.length === 0 ? (
                <EmptyState />
              ) : (
                <div
                  className="grid gap-4"
                  style={{
                    gridTemplateColumns: hasDetailPanel
                      ? 'repeat(auto-fill, minmax(260px, 1fr))'
                      : 'repeat(auto-fill, minmax(280px, 1fr))',
                  }}
                >
                  {listings.map(l => (
                    <ListingCard
                      key={l.id}
                      listing={l}
                      isSelected={selectedListing?.id === l.id}
                      onClick={setSelectedListing}
                      onCompareToggle={toggleCompare}
                      isCompared={compareIds.has(l.id)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Desktop detail panel */}
            {selectedListing && (
              <div
                className="hidden lg:block shrink-0"
                style={{
                  width: 480,
                  position: 'sticky',
                  top: 98,
                  height: 'calc(100vh - 98px)',
                  overflowY: 'auto',
                  borderLeft: '1px solid var(--border)',
                }}
              >
                <DetailPanel
                  listing={selectedListing}
                  onClose={() => setSelectedListing(null)}
                />
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ── Mobile: filter sheet ── */}
      {showFilterSheet && (
        <MobileSheet onClose={() => setShowFilterSheet(false)}>
          <FilterPanel
            filters={filters}
            onChange={updateFilters}
            onClose={() => setShowFilterSheet(false)}
          />
        </MobileSheet>
      )}

      {/* ── Mobile: detail sheet ── */}
      {selectedListing && (
        <div className="lg:hidden">
          <MobileSheet onClose={() => setSelectedListing(null)}>
            <DetailPanel
              listing={selectedListing}
              onClose={() => setSelectedListing(null)}
            />
          </MobileSheet>
        </div>
      )}

      {/* ── Compare floating bar ── */}
      {compareIds.size > 0 && (
        <CompareBar
          count={compareIds.size}
          onCompare={() => setShowCompare(true)}
          onClear={() => setCompareIds(new Set())}
        />
      )}

      {/* ── Compare modal ── */}
      {showCompare && compareListings.length >= 2 && (
        <CompareModal
          listings={compareListings}
          onClose={() => setShowCompare(false)}
          onRemove={id => {
            setCompareIds(prev => {
              const next = new Set(prev);
              next.delete(id);
              if (next.size < 2) setShowCompare(false);
              return next;
            });
          }}
        />
      )}
    </div>
  );
}
