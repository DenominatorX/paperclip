'use client';

import type { Listing } from './types';
import { fmtPrice, priceColor } from './ListingCard';
import { computeWifeScore, scoreColor } from './wifeScoreCalc';

interface Props {
  listings: Listing[];
  onClose: () => void;
  onRemove: (id: string) => void;
}

function pct(n: number | null) {
  if (n == null) return '—';
  return `${(n * 100).toFixed(1)}%`;
}

function fmt$(n: number | null, suffix = '') {
  if (n == null) return '—';
  return `$${n.toLocaleString()}${suffix}`;
}

function fmtNum(n: number | null, suffix = '') {
  if (n == null) return '—';
  return `${n}${suffix}`;
}

/** Find the "winner" index for a numeric field (higher or lower depending on direction) */
function winnerIdx(vals: (number | null)[], higherIsBetter: boolean): number | null {
  const valid = vals.map((v, i) => ({ v, i })).filter(x => x.v != null) as { v: number; i: number }[];
  if (valid.length < 2) return null;
  return higherIsBetter
    ? valid.reduce((a, b) => (b.v > a.v ? b : a)).i
    : valid.reduce((a, b) => (b.v < a.v ? b : a)).i;
}

function winnerColor(idx: number, winIdx: number | null): string {
  if (winIdx == null) return 'var(--text-primary)';
  if (idx === winIdx) return '#16a34a';
  return 'var(--text-primary)';
}

interface RowProps {
  label: string;
  values: (string | null)[];
  winnerIndex?: number | null;
  numericValues?: (number | null)[];
  higherIsBetter?: boolean;
}

function CompareRow({ label, values, numericValues, higherIsBetter = true }: RowProps) {
  const win = numericValues ? winnerIdx(numericValues, higherIsBetter) : null;
  return (
    <tr>
      <td style={{ padding: '6px 10px', fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', borderBottom: '1px solid var(--border-light)', background: 'var(--bg-elevated)' }}>
        {label}
      </td>
      {values.map((v, i) => (
        <td
          key={i}
          style={{
            padding: '6px 10px',
            fontSize: '0.75rem',
            fontWeight: 600,
            textAlign: 'center',
            borderBottom: '1px solid var(--border-light)',
            color: win != null ? winnerColor(i, win) : 'var(--text-primary)',
            background: win === i ? 'color-mix(in srgb, #16a34a 8%, var(--bg-card))' : 'var(--bg-card)',
          }}
        >
          {v ?? '—'}
        </td>
      ))}
    </tr>
  );
}

export default function CompareModal({ listings, onClose, onRemove }: Props) {
  if (listings.length < 2) return null;

  const scores = listings.map(l => computeWifeScore(l));

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100 }}>
      {/* Backdrop */}
      <div
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        style={{
          position: 'absolute',
          inset: '5vh 5vw',
          background: 'var(--bg-card)',
          borderRadius: 16,
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-panel)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', margin: 0 }}>
              Compare Listings
            </h2>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0, marginTop: 2 }}>
              {listings.length} homes selected — green highlights the winner in each category
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ padding: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 34, minHeight: 34 }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M3.646 3.646a.5.5 0 0 1 .708 0L8 7.293l3.646-3.647a.5.5 0 0 1 .708.708L8.707 8l3.647 3.646a.5.5 0 0 1-.708.708L8 8.707l-3.646 3.647a.5.5 0 0 1-.708-.708L7.293 8 3.646 4.354a.5.5 0 0 1 0-.708z" />
            </svg>
          </button>
        </div>

        {/* Table */}
        <div style={{ overflowY: 'auto', flex: 1 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <colgroup>
              <col style={{ width: 160 }} />
              {listings.map((_, i) => <col key={i} />)}
            </colgroup>

            {/* Listing headers */}
            <thead>
              <tr style={{ position: 'sticky', top: 0, zIndex: 10 }}>
                <th style={{ background: 'var(--bg-elevated)', borderBottom: '2px solid var(--border)', padding: '10px' }} />
                {listings.map((l, i) => (
                  <th
                    key={l.id}
                    style={{ background: 'var(--bg-elevated)', borderBottom: '2px solid var(--border)', padding: '10px 14px', textAlign: 'center', minWidth: 160 }}
                  >
                    <div style={{ position: 'relative' }}>
                      {/* Remove button */}
                      <button
                        onClick={() => onRemove(l.id)}
                        style={{ position: 'absolute', top: -4, right: -4, width: 18, height: 18, borderRadius: '50%', background: 'var(--bg-card)', border: '1px solid var(--border)', cursor: 'pointer', fontSize: '0.55rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >✕</button>

                      {/* Wife Score */}
                      <div style={{
                        width: 44, height: 44, borderRadius: '50%', margin: '0 auto 6px',
                        background: `conic-gradient(${scoreColor(scores[i])} ${scores[i]}%, var(--border) 0)`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.75rem', color: scoreColor(scores[i]) }}>
                          {scores[i]}
                        </div>
                      </div>

                      <div style={{ fontSize: '0.8rem', fontWeight: 700, color: priceColor(l.price), fontFamily: 'var(--font-display)' }}>{fmtPrice(l.price)}</div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 160 }}>{l.address}</div>
                      <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{l.city}, {l.state}</div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {/* Basic */}
              <tr><td colSpan={listings.length + 1} style={{ padding: '6px 10px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}>🏠 Basic</td></tr>
              <CompareRow label="Wife Score" values={scores.map(String)} numericValues={scores} higherIsBetter />
              <CompareRow label="Price" values={listings.map(l => fmtPrice(l.price))} numericValues={listings.map(l => l.price)} higherIsBetter={false} />
              <CompareRow label="Beds" values={listings.map(l => `${l.beds} bd`)} numericValues={listings.map(l => l.beds)} higherIsBetter />
              <CompareRow label="Baths" values={listings.map(l => `${l.baths} ba`)} numericValues={listings.map(l => l.baths)} higherIsBetter />
              <CompareRow label="Sqft" values={listings.map(l => l.sqft ? l.sqft.toLocaleString() : '—')} numericValues={listings.map(l => l.sqft)} higherIsBetter />
              <CompareRow label="Lot Size (ac)" values={listings.map(l => l.lotSizeSqft ? (l.lotSizeSqft / 43560).toFixed(2) : '—')} numericValues={listings.map(l => l.lotSizeSqft)} higherIsBetter />
              <CompareRow label="Year Built" values={listings.map(l => l.yearBuilt ? String(l.yearBuilt) : '—')} numericValues={listings.map(l => l.yearBuilt)} higherIsBetter />

              {/* Location */}
              <tr><td colSpan={listings.length + 1} style={{ padding: '6px 10px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}>📍 Location & Proximity</td></tr>
              <CompareRow label="Beach Distance (mi)" values={listings.map(l => l.beachDistanceMiles < 999 ? l.beachDistanceMiles.toFixed(1) : '—')} numericValues={listings.map(l => l.beachDistanceMiles < 999 ? l.beachDistanceMiles : null)} higherIsBetter={false} />
              <CompareRow label="Nearest Beach" values={listings.map(l => l.nearestBeach ?? '—')} />
              <CompareRow label="Elem. School Rating" values={listings.map(l => l.schoolRatingElementary ? `${l.schoolRatingElementary}/10` : '—')} numericValues={listings.map(l => l.schoolRatingElementary)} higherIsBetter />
              <CompareRow label="Hospital (mi)" values={listings.map(l => fmtNum(l.distHospitalMiles, ' mi'))} numericValues={listings.map(l => l.distHospitalMiles)} higherIsBetter={false} />
              <CompareRow label="Grocery (mi)" values={listings.map(l => fmtNum(l.distGroceryMiles, ' mi'))} numericValues={listings.map(l => l.distGroceryMiles)} higherIsBetter={false} />
              <CompareRow label="Restaurants (1mi)" values={listings.map(l => fmtNum(l.restaurantCountWithin1Mile))} numericValues={listings.map(l => l.restaurantCountWithin1Mile)} higherIsBetter />

              {/* HOA */}
              <tr><td colSpan={listings.length + 1} style={{ padding: '6px 10px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}>🏘️ Community & HOA</td></tr>
              <CompareRow label="HOA Fee/mo" values={listings.map(l => l.hoaMonthlyFee != null ? (l.hoaMonthlyFee === 0 ? 'None' : fmt$(l.hoaMonthlyFee)) : '—')} numericValues={listings.map(l => l.hoaMonthlyFee)} higherIsBetter={false} />
              <CompareRow label="HOA Sentiment" values={listings.map(l => l.hoaSentimentScore != null ? `${l.hoaSentimentScore}/10` : '—')} numericValues={listings.map(l => l.hoaSentimentScore)} higherIsBetter />
              <CompareRow label="Gated" values={listings.map(l => l.isGated ? '✅ Yes' : 'No')} />
              <CompareRow label="Allows Rentals" values={listings.map(l => l.hoaAllowsRentals == null ? '—' : l.hoaAllowsRentals ? '✅' : '❌')} />
              <CompareRow label="Allows Pets" values={listings.map(l => l.hoaAllowsPets == null ? '—' : l.hoaAllowsPets ? '✅' : '❌')} />

              {/* Financial */}
              <tr><td colSpan={listings.length + 1} style={{ padding: '6px 10px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}>💰 Financial Intelligence</td></tr>
              <CompareRow label="Price / Sqft" values={listings.map(l => fmt$(l.pricePerSqft))} numericValues={listings.map(l => l.pricePerSqft)} higherIsBetter={false} />
              <CompareRow label="Property Tax/yr" values={listings.map(l => fmt$(l.propertyTaxAnnual))} numericValues={listings.map(l => l.propertyTaxAnnual)} higherIsBetter={false} />
              <CompareRow label="5yr Appreciation" values={listings.map(l => pct(l.appreciationRate5yr))} numericValues={listings.map(l => l.appreciationRate5yr)} higherIsBetter />
              <CompareRow label="Rental Potential/mo" values={listings.map(l => fmt$(l.rentalIncomePotential))} numericValues={listings.map(l => l.rentalIncomePotential)} higherIsBetter />
              <CompareRow label="Days on Market" values={listings.map(l => l.daysOnMarket != null ? `${l.daysOnMarket}d` : '—')} numericValues={listings.map(l => l.daysOnMarket)} higherIsBetter={false} />
              <CompareRow label="Est. Monthly Payment" values={listings.map(l => fmt$(l.estMonthlyPayment, '/mo'))} numericValues={listings.map(l => l.estMonthlyPayment)} higherIsBetter={false} />

              {/* Safety */}
              <tr><td colSpan={listings.length + 1} style={{ padding: '6px 10px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}>🛡️ Safety & Hazards</td></tr>
              <CompareRow label="FEMA Flood Zone" values={listings.map(l => l.femaFloodZone ?? '—')} />
              <CompareRow label="Crime Index" values={listings.map(l => l.crimeIndexOverall != null ? `${l.crimeIndexOverall}/100` : '—')} numericValues={listings.map(l => l.crimeIndexOverall)} higherIsBetter={false} />
              <CompareRow label="Wildfire Risk" values={listings.map(l => l.wildfireRisk ?? '—')} />
              <CompareRow label="Flood Insurance" values={listings.map(l => l.floodInsuranceRequired == null ? '—' : l.floodInsuranceRequired ? 'Required' : 'Not Required')} />

              {/* Environmental */}
              <tr><td colSpan={listings.length + 1} style={{ padding: '6px 10px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}>🌿 Environmental</td></tr>
              <CompareRow label="Walk Score" values={listings.map(l => l.walkScore != null ? `${l.walkScore}/100` : '—')} numericValues={listings.map(l => l.walkScore)} higherIsBetter />
              <CompareRow label="Bike Score" values={listings.map(l => l.bikeScore != null ? `${l.bikeScore}/100` : '—')} numericValues={listings.map(l => l.bikeScore)} higherIsBetter />
              <CompareRow label="Avg AQI" values={listings.map(l => l.aqiAvg != null ? String(l.aqiAvg) : '—')} numericValues={listings.map(l => l.aqiAvg)} higherIsBetter={false} />
              <CompareRow label="Elevation (ft)" values={listings.map(l => l.elevationFt != null ? `${l.elevationFt} ft` : '—')} numericValues={listings.map(l => l.elevationFt)} higherIsBetter />

              {/* Utilities */}
              <tr><td colSpan={listings.length + 1} style={{ padding: '6px 10px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}>⚡ Utilities</td></tr>
              <CompareRow label="Internet Tier" values={listings.map(l => l.internetTier ?? '—')} />
              <CompareRow label="Water Source" values={listings.map(l => l.waterSource ?? '—')} />
              <CompareRow label="Sewer / Septic" values={listings.map(l => l.sewerOrSeptic ?? '—')} />

              {/* Property Features */}
              <tr><td colSpan={listings.length + 1} style={{ padding: '6px 10px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', background: 'var(--bg-elevated)' }}>🔧 Property Features</td></tr>
              <CompareRow label="Pool" values={listings.map(l => l.hasPool ? `✅ ${l.poolType ?? 'Pool'}` : l.poolReady ? '⭕ Pool-Ready' : '❌ No')} />
              <CompareRow label="Garage" values={listings.map(l => l.garageCapacity ? `✅ ${l.garageCapacity}-car` : '—')} numericValues={listings.map(l => l.garageCapacity)} higherIsBetter />
              <CompareRow label="EV Charger" values={listings.map(l => l.evCharger == null ? '—' : l.evCharger ? '✅' : '❌')} />
              <CompareRow label="Solar Panels" values={listings.map(l => l.solarPanels == null ? '—' : l.solarPanels ? '✅' : '❌')} />
              <CompareRow label="Smart Home" values={listings.map(l => l.smartHome == null ? '—' : l.smartHome ? '✅' : '❌')} />
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
