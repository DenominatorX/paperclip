'use client';

import { useState } from 'react';
import type { Listing } from './types';
import { priceColor, fmtPrice, buildDeepLinks } from './ListingCard';
import ScoreCard from './ScoreCard';

interface Props {
  listing: Listing;
  onClose: () => void;
}

// ── Collapsible Section ──────────────────────────────────────────────────────

function Section({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      style={{
        marginBottom: 10,
        border: '1px solid var(--border)',
        borderRadius: 12,
        overflow: 'hidden',
        background: 'var(--bg-elevated)',
      }}
    >
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 14px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--text-primary)',
          fontSize: '0.78rem',
          fontWeight: 700,
          textAlign: 'left',
          letterSpacing: '0.03em',
          textTransform: 'uppercase',
        }}
      >
        {title}
        <svg
          width="12"
          height="12"
          viewBox="0 0 16 16"
          fill="currentColor"
          style={{
            flexShrink: 0,
            transition: 'transform 0.2s',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            color: 'var(--text-muted)',
          }}
        >
          <path d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z" />
        </svg>
      </button>
      {open && (
        <div style={{ padding: '0 14px 14px' }}>
          {children}
        </div>
      )}
    </div>
  );
}

// ── Row renderers ────────────────────────────────────────────────────────────

function DataRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '5px 0',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', flexShrink: 0, paddingRight: 8 }}>
        {label}
      </span>
      <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)', textAlign: 'right' }}>
        {value}
      </span>
    </div>
  );
}

function BoolBadge({ value }: { value: boolean | null }) {
  if (value === null || value === undefined) return <span style={{ color: 'var(--text-muted)' }}>—</span>;
  return (
    <span
      style={{
        padding: '2px 8px',
        borderRadius: 99,
        fontSize: '0.7rem',
        fontWeight: 700,
        background: value ? '#16a34a22' : '#dc262622',
        color: value ? '#16a34a' : '#dc2626',
      }}
    >
      {value ? 'Yes' : 'No'}
    </span>
  );
}

// Returns green/yellow/red for low=good values (e.g. crime, flood risk)
function riskColor(value: number, low: number, high: number): string {
  if (value <= low) return '#16a34a';
  if (value <= high) return '#d97706';
  return '#dc2626';
}

// Returns green/yellow/red for high=good values (e.g. school rating, walk score)
function scoreColor(value: number, good: number, ok: number): string {
  if (value >= good) return '#16a34a';
  if (value >= ok) return '#d97706';
  return '#dc2626';
}

function ColorBadge({ value, color }: { value: string | number; color: string }) {
  return (
    <span
      style={{
        padding: '2px 8px',
        borderRadius: 99,
        fontSize: '0.7rem',
        fontWeight: 700,
        background: `${color}22`,
        color,
      }}
    >
      {value}
    </span>
  );
}

function RatingBar({ rating }: { rating: number }) {
  const color = scoreColor(rating, 8, 5);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div
        style={{
          height: 6,
          width: 80,
          background: 'var(--border)',
          borderRadius: 99,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${(rating / 10) * 100}%`,
            background: color,
            borderRadius: 99,
          }}
        />
      </div>
      <span style={{ fontSize: '0.78rem', fontWeight: 700, color }}>{rating}/10</span>
    </div>
  );
}

// ── InfoCard (kept from original) ───────────────────────────────────────────

function InfoCard({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        padding: '10px 12px',
        background: 'var(--bg-elevated)',
        borderRadius: 10,
        border: '1px solid var(--border)',
        marginBottom: 8,
      }}
    >
      <span style={{ fontSize: 22, flexShrink: 0 }}>{icon}</span>
      <div>
        <div
          style={{
            fontSize: '0.6rem',
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            marginBottom: 2,
          }}
        >
          {title}
        </div>
        {children}
      </div>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────

export default function DetailPanel({ listing: l, onClose }: Props) {
  const links = buildDeepLinks(l);

  const viewLinks = [
    { href: links.zillow,  label: 'Zillow',   color: '#006aff' },
    { href: links.realtor, label: 'Realtor',  color: '#d92228' },
    { href: links.redfin,  label: 'Redfin',   color: '#cc0000' },
    { href: links.google,  label: 'Google',   color: '#4285f4' },
  ];

  const statCells = [
    { label: 'Beds',        value: `${l.beds} bed` },
    { label: 'Baths',       value: `${l.baths} ba` },
    { label: 'Sqft',        value: l.sqft ? l.sqft.toLocaleString() : '—' },
    { label: 'Year Built',  value: l.yearBuilt ? String(l.yearBuilt) : '—' },
    { label: 'Lot',         value: l.lotSizeSqft ? `${(l.lotSizeSqft / 43560).toFixed(2)} ac` : '—' },
    { label: 'Region',      value: l.region || '—' },
  ];

  // flood zone color
  const floodZoneColor = (zone: string | null) => {
    if (!zone) return 'var(--text-primary)';
    const z = zone.toUpperCase();
    if (z.startsWith('X') || z === 'C') return '#16a34a';
    if (z.startsWith('A') || z.startsWith('V')) return '#dc2626';
    return '#d97706';
  };

  // wildfire risk color
  const wildfireColor = (risk: string | null) => {
    if (!risk) return 'var(--text-primary)';
    const r = risk.toLowerCase();
    if (r === 'low' || r === 'minimal' || r === 'none') return '#16a34a';
    if (r === 'moderate' || r === 'medium') return '#d97706';
    return '#dc2626';
  };

  return (
    <div
      style={{
        background: 'var(--bg-card)',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'var(--font-body)',
      }}
    >
      {/* ── Header ── */}
      <div
        style={{
          padding: '16px 16px 14px',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}>
          <div>
            <div
              style={{
                fontSize: '1.7rem',
                fontWeight: 700,
                color: priceColor(l.price),
                fontFamily: 'var(--font-display)',
                lineHeight: 1.05,
                letterSpacing: '-0.02em',
              }}
            >
              {fmtPrice(l.price)}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 3 }}>
              {l.address}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {l.city}, {l.state} {l.zip}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              padding: 8,
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              cursor: 'pointer',
              color: 'var(--text-muted)',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 32,
              minHeight: 32,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M3.646 3.646a.5.5 0 0 1 .708 0L8 7.293l3.646-3.647a.5.5 0 0 1 .708.708L8.707 8l3.647 3.646a.5.5 0 0 1-.708.708L8 8.707l-3.646 3.647a.5.5 0 0 1-.708-.708L7.293 8 3.646 4.354a.5.5 0 0 1 0-.708z" />
            </svg>
          </button>
        </div>

        {/* ── Deep links ── */}
        <div style={{ display: 'flex', gap: 6 }}>
          {viewLinks.map(({ href, label, color }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                flex: 1,
                display: 'block',
                textAlign: 'center',
                padding: '7px 4px',
                borderRadius: 9,
                fontSize: '0.62rem',
                fontWeight: 700,
                color: '#fff',
                background: color,
                textDecoration: 'none',
                letterSpacing: '0.02em',
              }}
            >
              View on {label}
            </a>
          ))}
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div
        style={{
          overflowY: 'auto',
          flex: 1,
          padding: '16px',
          paddingBottom: 'calc(16px + env(safe-area-inset-bottom, 0px))',
        }}
      >
        {/* ScoreCard */}
        <div style={{ marginBottom: 14 }}>
          <ScoreCard listingId={l.id} address={l.address} />
        </div>

        {/* Images */}
        {l.images?.length > 0 && (
          <div
            style={{
              display: 'flex',
              gap: 4,
              overflowX: 'auto',
              marginBottom: 16,
              borderRadius: 10,
              overflow: 'hidden',
              scrollbarWidth: 'none',
            }}
          >
            {l.images.slice(0, 5).map((img, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={img}
                alt=""
                style={{
                  height: 130,
                  width: 200,
                  objectFit: 'cover',
                  flexShrink: 0,
                  borderRadius:
                    i === 0 ? '8px 0 0 8px' :
                    i === l.images.length - 1 ? '0 8px 8px 0' : 0,
                }}
                loading="lazy"
              />
            ))}
          </div>
        )}

        {/* 6-cell stats grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
            marginBottom: 14,
          }}
        >
          {statCells.map(({ label, value }) => (
            <div
              key={label}
              style={{
                padding: '10px 12px',
                background: 'var(--bg-elevated)',
                borderRadius: 10,
                border: '1px solid var(--border)',
              }}
            >
              <div
                style={{
                  fontSize: '0.6rem',
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  marginBottom: 3,
                }}
              >
                {label}
              </div>
              <div
                style={{
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                }}
              >
                {value}
              </div>
            </div>
          ))}
        </div>

        {/* ── Section 1: Location & Distance ── */}
        {(
          l.nearestBeach != null ||
          l.beachDistanceMiles != null ||
          l.beachProximity != null ||
          l.distBeachMiles != null ||
          l.distHospitalMiles != null ||
          l.distGroceryMiles != null ||
          l.distAirportMiles != null ||
          l.distSchoolElementaryMiles != null ||
          l.distSchoolMiddleMiles != null ||
          l.distSchoolHighMiles != null ||
          l.restaurantCountWithin1Mile != null
        ) && (
          <Section title="Location & Distance">
            {l.nearestBeach != null && (
              <DataRow label="Nearest Beach" value={l.nearestBeach} />
            )}
            {l.beachDistanceMiles != null && (
              <DataRow label="Beach Distance" value={`${l.beachDistanceMiles.toFixed(1)} mi`} />
            )}
            {l.beachProximity != null && (
              <DataRow label="Beach Proximity" value={l.beachProximity} />
            )}
            {l.distBeachMiles != null && l.beachDistanceMiles == null && (
              <DataRow label="Beach Distance" value={`${l.distBeachMiles.toFixed(1)} mi`} />
            )}
            {l.distHospitalMiles != null && (
              <DataRow label="Hospital" value={`${l.distHospitalMiles.toFixed(1)} mi`} />
            )}
            {l.distGroceryMiles != null && (
              <DataRow label="Grocery" value={`${l.distGroceryMiles.toFixed(1)} mi`} />
            )}
            {l.distAirportMiles != null && (
              <DataRow label="Airport" value={`${l.distAirportMiles.toFixed(1)} mi`} />
            )}
            {l.distSchoolElementaryMiles != null && (
              <DataRow label="Elementary School" value={`${l.distSchoolElementaryMiles.toFixed(1)} mi`} />
            )}
            {l.distSchoolMiddleMiles != null && (
              <DataRow label="Middle School" value={`${l.distSchoolMiddleMiles.toFixed(1)} mi`} />
            )}
            {l.distSchoolHighMiles != null && (
              <DataRow label="High School" value={`${l.distSchoolHighMiles.toFixed(1)} mi`} />
            )}
            {l.restaurantCountWithin1Mile != null && (
              <DataRow label="Restaurants within 1 mi" value={l.restaurantCountWithin1Mile} />
            )}
          </Section>
        )}

        {/* ── Section 2: Schools ── */}
        {(
          l.schoolRatingElementary != null ||
          l.schoolRatingMiddle != null ||
          l.schoolRatingHigh != null ||
          l.schoolDistrict != null
        ) && (
          <Section title="Schools">
            {l.schoolDistrict != null && (
              <DataRow label="District" value={l.schoolDistrict} />
            )}
            {l.schoolRatingElementary != null && (
              <DataRow label="Elementary Rating" value={<RatingBar rating={l.schoolRatingElementary} />} />
            )}
            {l.schoolRatingMiddle != null && (
              <DataRow label="Middle School Rating" value={<RatingBar rating={l.schoolRatingMiddle} />} />
            )}
            {l.schoolRatingHigh != null && (
              <DataRow label="High School Rating" value={<RatingBar rating={l.schoolRatingHigh} />} />
            )}
          </Section>
        )}

        {/* ── Section 3: Safety & Hazards ── */}
        {(
          l.femaFloodZone != null ||
          l.floodInsuranceRequired != null ||
          l.wildfireRisk != null ||
          l.crimeIndexOverall != null ||
          l.violentCrimeRate != null ||
          l.propertyCrimeRate != null
        ) && (
          <Section title="Safety & Hazards">
            {l.femaFloodZone != null && (
              <DataRow
                label="FEMA Flood Zone"
                value={
                  <ColorBadge
                    value={l.femaFloodZone}
                    color={floodZoneColor(l.femaFloodZone)}
                  />
                }
              />
            )}
            {l.floodInsuranceRequired != null && (
              <DataRow label="Flood Insurance Required" value={<BoolBadge value={l.floodInsuranceRequired} />} />
            )}
            {l.wildfireRisk != null && (
              <DataRow
                label="Wildfire Risk"
                value={
                  <ColorBadge
                    value={l.wildfireRisk}
                    color={wildfireColor(l.wildfireRisk)}
                  />
                }
              />
            )}
            {l.crimeIndexOverall != null && (
              <DataRow
                label="Crime Index"
                value={
                  <ColorBadge
                    value={l.crimeIndexOverall.toFixed(0)}
                    color={riskColor(l.crimeIndexOverall, 30, 60)}
                  />
                }
              />
            )}
            {l.violentCrimeRate != null && (
              <DataRow
                label="Violent Crime Rate"
                value={
                  <ColorBadge
                    value={l.violentCrimeRate.toFixed(1)}
                    color={riskColor(l.violentCrimeRate, 2, 5)}
                  />
                }
              />
            )}
            {l.propertyCrimeRate != null && (
              <DataRow
                label="Property Crime Rate"
                value={
                  <ColorBadge
                    value={l.propertyCrimeRate.toFixed(1)}
                    color={riskColor(l.propertyCrimeRate, 15, 35)}
                  />
                }
              />
            )}
          </Section>
        )}

        {/* ── Section 4: HOA & Community ── */}
        {(
          l.hoaMonthlyFee != null ||
          l.hoaSentimentScore != null ||
          l.hoaAllowsRentals != null ||
          l.hoaAllowsPets != null ||
          l.hoaAllowsRv != null ||
          l.cddFee != null ||
          l.cddActive != null ||
          l.isGated ||
          l.isAgeRestricted
        ) && (
          <Section title="HOA & Community">
            {l.hoaMonthlyFee != null && (
              <DataRow label="HOA Monthly Fee" value={`$${l.hoaMonthlyFee.toLocaleString()}/mo`} />
            )}
            {l.hoaSentimentScore != null && (
              <DataRow
                label="HOA Sentiment"
                value={
                  <ColorBadge
                    value={`${l.hoaSentimentScore.toFixed(1)}/10`}
                    color={scoreColor(l.hoaSentimentScore, 7, 4)}
                  />
                }
              />
            )}
            {l.hoaAllowsRentals != null && (
              <DataRow label="Rentals Allowed" value={<BoolBadge value={l.hoaAllowsRentals} />} />
            )}
            {l.hoaAllowsPets != null && (
              <DataRow label="Pets Allowed" value={<BoolBadge value={l.hoaAllowsPets} />} />
            )}
            {l.hoaAllowsRv != null && (
              <DataRow label="RV Allowed" value={<BoolBadge value={l.hoaAllowsRv} />} />
            )}
            {l.cddFee != null && (
              <DataRow label="CDD Fee" value={`$${l.cddFee.toLocaleString()}/yr`} />
            )}
            {l.cddActive != null && (
              <DataRow label="CDD Active" value={<BoolBadge value={l.cddActive} />} />
            )}
            <DataRow label="Gated" value={<BoolBadge value={l.isGated} />} />
            <DataRow label="Age Restricted" value={<BoolBadge value={l.isAgeRestricted} />} />
          </Section>
        )}

        {/* ── Section 5: Financials ── */}
        {(
          l.pricePerSqft != null ||
          l.propertyTaxAnnual != null ||
          l.estMonthlyPayment != null ||
          l.appreciationRate5yr != null ||
          l.rentalIncomePotential != null ||
          l.daysOnMarket != null
        ) && (
          <Section title="Financials">
            {l.pricePerSqft != null && (
              <DataRow label="Price per Sqft" value={`$${l.pricePerSqft.toFixed(0)}/sqft`} />
            )}
            {l.propertyTaxAnnual != null && (
              <DataRow label="Property Tax (Annual)" value={`$${l.propertyTaxAnnual.toLocaleString()}`} />
            )}
            {l.estMonthlyPayment != null && (
              <DataRow label="Est. Monthly Payment" value={`$${l.estMonthlyPayment.toLocaleString()}/mo`} />
            )}
            {l.appreciationRate5yr != null && (
              <DataRow
                label="5-yr Appreciation Rate"
                value={
                  <ColorBadge
                    value={`${(l.appreciationRate5yr * 100).toFixed(1)}%`}
                    color={scoreColor(l.appreciationRate5yr * 100, 15, 5)}
                  />
                }
              />
            )}
            {l.rentalIncomePotential != null && (
              <DataRow label="Rental Income Potential" value={`$${l.rentalIncomePotential.toLocaleString()}/mo`} />
            )}
            {l.daysOnMarket != null && (
              <DataRow
                label="Days on Market"
                value={
                  <ColorBadge
                    value={`${l.daysOnMarket}d`}
                    color={riskColor(l.daysOnMarket, 14, 45)}
                  />
                }
              />
            )}
          </Section>
        )}

        {/* ── Section 6: Environment ── */}
        {(
          l.walkScore != null ||
          l.bikeScore != null ||
          l.aqiAvg != null ||
          l.elevationFt != null ||
          l.noiseLevelScore != null
        ) && (
          <Section title="Environment">
            {l.walkScore != null && (
              <DataRow
                label="Walk Score"
                value={
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: 99,
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        background: `${scoreColor(l.walkScore, 70, 50)}22`,
                        color: scoreColor(l.walkScore, 70, 50),
                      }}
                    >
                      {l.walkScore}
                    </span>
                  </span>
                }
              />
            )}
            {l.bikeScore != null && (
              <DataRow
                label="Bike Score"
                value={
                  <ColorBadge
                    value={l.bikeScore}
                    color={scoreColor(l.bikeScore, 70, 50)}
                  />
                }
              />
            )}
            {l.aqiAvg != null && (
              <DataRow
                label="Avg AQI"
                value={
                  <ColorBadge
                    value={l.aqiAvg.toFixed(0)}
                    color={riskColor(l.aqiAvg, 50, 100)}
                  />
                }
              />
            )}
            {l.elevationFt != null && (
              <DataRow label="Elevation" value={`${l.elevationFt.toFixed(0)} ft`} />
            )}
            {l.noiseLevelScore != null && (
              <DataRow
                label="Noise Level"
                value={
                  <ColorBadge
                    value={`${l.noiseLevelScore}/10`}
                    color={riskColor(l.noiseLevelScore, 3, 6)}
                  />
                }
              />
            )}
          </Section>
        )}

        {/* ── Section 7: Utilities & Features ── */}
        {(
          l.internetTier != null ||
          l.waterSource != null ||
          l.sewerOrSeptic != null ||
          l.evCharger != null ||
          l.solarPanels != null ||
          l.smartHome != null ||
          l.hasBasement != null ||
          l.garageCapacity != null ||
          l.poolType != null ||
          l.drivewayType != null
        ) && (
          <Section title="Utilities & Features">
            {l.internetTier != null && (
              <DataRow label="Internet Tier" value={l.internetTier} />
            )}
            {l.waterSource != null && (
              <DataRow label="Water Source" value={l.waterSource} />
            )}
            {l.sewerOrSeptic != null && (
              <DataRow label="Sewer / Septic" value={l.sewerOrSeptic} />
            )}
            {l.evCharger != null && (
              <DataRow label="EV Charger" value={<BoolBadge value={l.evCharger} />} />
            )}
            {l.solarPanels != null && (
              <DataRow label="Solar Panels" value={<BoolBadge value={l.solarPanels} />} />
            )}
            {l.smartHome != null && (
              <DataRow label="Smart Home" value={<BoolBadge value={l.smartHome} />} />
            )}
            {l.hasBasement != null && (
              <DataRow label="Basement" value={<BoolBadge value={l.hasBasement} />} />
            )}
            {l.garageCapacity != null && (
              <DataRow label="Garage Capacity" value={`${l.garageCapacity} car`} />
            )}
            {l.poolType != null && (
              <DataRow label="Pool Type" value={l.poolType} />
            )}
            {l.drivewayType != null && (
              <DataRow label="Driveway" value={l.drivewayType} />
            )}
          </Section>
        )}

        {/* ── Section 8: Map ── */}
        {l.lat != null && l.lng != null && (
          <Section title="Map">
            <div style={{ borderRadius: 8, overflow: 'hidden', marginTop: 4 }}>
              <iframe
                title="Property Map"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${l.lng - 0.01}%2C${l.lat - 0.01}%2C${l.lng + 0.01}%2C${l.lat + 0.01}&layer=mapnik&marker=${l.lat}%2C${l.lng}`}
                width="100%"
                height="220"
                style={{ border: 'none', display: 'block' }}
                loading="lazy"
              />
            </div>
          </Section>
        )}

        {/* Description */}
        {l.description && (
          <div style={{ marginTop: 4, marginBottom: 8 }}>
            <div
              style={{
                fontSize: '0.65rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: 6,
                fontWeight: 600,
              }}
            >
              Description
            </div>
            <p
              style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.7,
                fontFamily: 'var(--font-body)',
              }}
            >
              {l.description}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
