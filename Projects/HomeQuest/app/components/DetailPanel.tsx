'use client';

import { useState } from 'react';
import type { Listing } from './types';
import { priceColor, fmtPrice, buildDeepLinks } from './ListingCard';
import { scoreColor, computeWifeScore } from './wifeScoreCalc';
import ScoreCard from './ScoreCard';

interface Props {
  listing: Listing;
  onClose: () => void;
}

/* ── Helpers ────────────────────────────────────────────────────────────── */

function riskColor(value: number | null, low: number, mid: number, invert = false): string {
  if (value == null) return 'var(--text-muted)';
  if (!invert) {
    if (value <= low) return '#16a34a';
    if (value <= mid) return '#d97706';
    return '#dc2626';
  } else {
    if (value >= mid) return '#16a34a';
    if (value >= low) return '#d97706';
    return '#dc2626';
  }
}

function riskByString(val: string | null, goodValues: string[], badValues: string[]): string {
  if (!val) return 'var(--text-muted)';
  const v = val.toUpperCase();
  if (goodValues.some(g => v.includes(g.toUpperCase()))) return '#16a34a';
  if (badValues.some(b => v.includes(b.toUpperCase()))) return '#dc2626';
  return '#d97706';
}

function fmt$(n: number | null, suffix = '') {
  if (n == null) return '—';
  return `$${n.toLocaleString()}${suffix}`;
}

function fmtNum(n: number | null, suffix = '') {
  if (n == null) return '—';
  return `${n.toLocaleString()}${suffix}`;
}

function fmtPct(n: number | null) {
  if (n == null) return '—';
  return `${(n * 100).toFixed(1)}%`;
}

/* ── Section accordion ──────────────────────────────────────────────────── */

function Section({ title, icon, children, defaultOpen = false }: {
  title: string; icon: string; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ borderBottom: '1px solid var(--border)' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 0',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--text-primary)',
        }}
      >
        <span style={{ fontSize: 16 }}>{icon}</span>
        <span style={{ fontSize: '0.85rem', fontWeight: 600, flex: 1, textAlign: 'left' }}>{title}</span>
        <span style={{ fontSize: 10, color: 'var(--text-muted)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▼</span>
      </button>
      {open && <div style={{ paddingBottom: 12 }}>{children}</div>}
    </div>
  );
}

/* ── Criteria row ───────────────────────────────────────────────────────── */

function Row({ label, value, color, subtext }: { label: string; value: string; color?: string; subtext?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '4px 0', borderBottom: '1px solid var(--border-light)' }}>
      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', flex: 1 }}>{label}</span>
      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: color ?? 'var(--text-primary)', textAlign: 'right' }}>
        {value}
        {subtext && <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginLeft: 4 }}>{subtext}</span>}
      </span>
    </div>
  );
}

/* ── Map embed (OpenStreetMap) ──────────────────────────────────────────── */

function MapEmbed({ lat, lng, address }: { lat: number; lng: number; address: string }) {
  const delta = 0.012;
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
  return (
    <div style={{ marginBottom: 16, borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)' }}>
      <div style={{ padding: '6px 10px', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          📍 Location
        </span>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ fontSize: '0.65rem', color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}
        >
          Open in Maps →
        </a>
      </div>
      <iframe
        title="Property location"
        src={src}
        style={{ width: '100%', height: 200, border: 'none', display: 'block' }}
        loading="lazy"
      />
    </div>
  );
}

/* ── Main component ─────────────────────────────────────────────────────── */

export default function DetailPanel({ listing: l, onClose }: Props) {
  const links = buildDeepLinks(l);
  const wifeScore = computeWifeScore(l);
  const fullAddr = `${l.address}, ${l.city}, ${l.state} ${l.zip}`;

  const viewLinks = [
    { href: links.zillow,  label: 'Zillow',  color: '#006aff' },
    { href: links.realtor, label: 'Realtor', color: '#d92228' },
    { href: links.redfin,  label: 'Redfin',  color: '#cc0000' },
    { href: links.google,  label: 'Google',  color: '#4285f4' },
  ];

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
      <div style={{ padding: '16px 16px 14px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '1.7rem', fontWeight: 700, color: priceColor(l.price), fontFamily: 'var(--font-display)', lineHeight: 1.05, letterSpacing: '-0.02em' }}>
              {fmtPrice(l.price)}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 3 }}>{l.address}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{l.city}, {l.state} {l.zip}</div>
          </div>

          {/* Wife Score gauge */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, flexShrink: 0 }}>
            <div style={{
              width: 52, height: 52, borderRadius: '50%',
              background: `conic-gradient(${scoreColor(wifeScore)} ${wifeScore}%, var(--border) 0)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%', background: 'var(--bg-card)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: '0.85rem', color: scoreColor(wifeScore),
              }}>{wifeScore}</div>
            </div>
            <span style={{ fontSize: '0.5rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Score</span>
          </div>

          <button
            onClick={onClose}
            style={{ padding: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, cursor: 'pointer', color: 'var(--text-muted)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 32, minHeight: 32 }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M3.646 3.646a.5.5 0 0 1 .708 0L8 7.293l3.646-3.647a.5.5 0 0 1 .708.708L8.707 8l3.647 3.646a.5.5 0 0 1-.708.708L8 8.707l-3.646 3.647a.5.5 0 0 1-.708-.708L7.293 8 3.646 4.354a.5.5 0 0 1 0-.708z" />
            </svg>
          </button>
        </div>

        {/* View This Property links */}
        <div style={{ display: 'flex', gap: 6 }}>
          {viewLinks.map(({ href, label, color }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer"
              style={{ flex: 1, display: 'block', textAlign: 'center', padding: '7px 4px', borderRadius: 9, fontSize: '0.62rem', fontWeight: 700, color: '#fff', background: color, textDecoration: 'none', letterSpacing: '0.02em' }}>
              View on {label}
            </a>
          ))}
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div style={{ overflowY: 'auto', flex: 1, padding: '16px', paddingBottom: 'calc(16px + env(safe-area-inset-bottom, 0px))' }}>

        {/* Images */}
        {l.images?.length > 0 && (
          <div style={{ display: 'flex', gap: 4, overflowX: 'auto', marginBottom: 16, borderRadius: 10, overflow: 'hidden', scrollbarWidth: 'none' }}>
            {l.images.slice(0, 5).map((img, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={img} alt="" style={{ height: 130, width: 200, objectFit: 'cover', flexShrink: 0, borderRadius: i === 0 ? '8px 0 0 8px' : i === l.images.length - 1 ? '0 8px 8px 0' : 0 }} loading="lazy" />
            ))}
          </div>
        )}

        {/* Map embed */}
        {l.lat != null && l.lng != null && (
          <MapEmbed lat={l.lat} lng={l.lng} address={fullAddr} />
        )}

        {/* ScoreCard */}
        <div style={{ marginBottom: 16 }}>
          <ScoreCard listingId={l.id} address={fullAddr} initialScore={wifeScore} />
        </div>

        {/* Description */}
        {l.description && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6, fontWeight: 600 }}>Description</div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{l.description}</p>
          </div>
        )}

        {/* ── 8 Criteria Sections ── */}

        {/* 1. Basic */}
        <Section title="Basic" icon="🏠" defaultOpen>
          <Row label="Price" value={fmtPrice(l.price)} color={priceColor(l.price)} />
          <Row label="Beds" value={`${l.beds} bd`} />
          <Row label="Baths" value={`${l.baths} ba`} />
          <Row label="Sqft" value={l.sqft ? `${l.sqft.toLocaleString()} sqft` : '—'} />
          <Row label="Lot Size" value={l.lotSizeSqft ? `${(l.lotSizeSqft / 43560).toFixed(2)} ac` : '—'} />
          <Row label="Year Built" value={l.yearBuilt ? String(l.yearBuilt) : '—'} />
          <Row label="Region" value={l.region || '—'} />
        </Section>

        {/* 2. Location & Proximity */}
        <Section title="Location & Proximity" icon="📍">
          <Row label="Beach Distance" value={l.beachDistanceMiles < 999 ? `${l.beachDistanceMiles.toFixed(1)} mi` : '—'} color={riskColor(l.beachDistanceMiles < 999 ? l.beachDistanceMiles : null, 1, 5)} />
          <Row label="Nearest Beach" value={l.nearestBeach ?? '—'} />
          <Row label="Elementary School" value={fmtNum(l.distSchoolElementaryMiles, ' mi')} subtext={l.schoolRatingElementary ? `${l.schoolRatingElementary}/10` : undefined} />
          <Row label="Middle School" value={fmtNum(l.distSchoolMiddleMiles, ' mi')} subtext={l.schoolRatingMiddle ? `${l.schoolRatingMiddle}/10` : undefined} />
          <Row label="High School" value={fmtNum(l.distSchoolHighMiles, ' mi')} subtext={l.schoolRatingHigh ? `${l.schoolRatingHigh}/10` : undefined} />
          {l.schoolDistrict && <Row label="School District" value={l.schoolDistrict} />}
          <Row label="Hospital" value={fmtNum(l.distHospitalMiles, ' mi')} color={riskColor(l.distHospitalMiles, 3, 10)} />
          <Row label="Grocery" value={fmtNum(l.distGroceryMiles, ' mi')} color={riskColor(l.distGroceryMiles, 1, 3)} />
          <Row label="Airport" value={fmtNum(l.distAirportMiles, ' mi')} />
          <Row label="Restaurants (1mi radius)" value={fmtNum(l.restaurantCountWithin1Mile)} color={l.restaurantCountWithin1Mile != null ? (l.restaurantCountWithin1Mile >= 10 ? '#16a34a' : l.restaurantCountWithin1Mile >= 3 ? '#d97706' : '#dc2626') : undefined} />
        </Section>

        {/* 3. Community & HOA */}
        <Section title="Community & HOA" icon="🏘️">
          <Row label="HOA Monthly Fee" value={l.hoaMonthlyFee != null ? (l.hoaMonthlyFee === 0 ? 'None' : fmt$(l.hoaMonthlyFee, '/mo')) : '—'} color={l.hoaMonthlyFee != null ? (l.hoaMonthlyFee === 0 ? '#16a34a' : l.hoaMonthlyFee > 400 ? '#dc2626' : '#d97706') : undefined} />
          <Row label="HOA Sentiment Score" value={l.hoaSentimentScore != null ? `${l.hoaSentimentScore}/10` : '—'} color={riskColor(l.hoaSentimentScore, 4, 7, true)} />
          <Row label="CDD Fee" value={l.cddFee ? fmt$(l.cddFee, '/yr') : 'None'} color={l.cddFee ? '#d97706' : '#16a34a'} />
          <Row label="Gated Community" value={l.isGated ? '✅ Yes' : '❌ No'} />
          <Row label="Age Restricted (55+)" value={l.isAgeRestricted ? '⚠️ Yes' : '✅ No'} color={l.isAgeRestricted ? '#d97706' : '#16a34a'} />
          <Row label="Allows Rentals" value={l.hoaAllowsRentals == null ? '—' : l.hoaAllowsRentals ? '✅ Yes' : '❌ No'} />
          <Row label="Allows Pets" value={l.hoaAllowsPets == null ? '—' : l.hoaAllowsPets ? '✅ Yes' : '❌ No'} />
          <Row label="Allows RV" value={l.hoaAllowsRv == null ? '—' : l.hoaAllowsRv ? '✅ Yes' : '❌ No'} />
          {l.hoaPetRestrictions && <Row label="Pet Restrictions" value={l.hoaPetRestrictions} color="#d97706" />}
        </Section>

        {/* 4. Financial Intelligence */}
        <Section title="Financial Intelligence" icon="💰">
          <Row label="Price / Sqft" value={l.pricePerSqft ? fmt$(l.pricePerSqft) : '—'} color={riskColor(l.pricePerSqft, 150, 300)} />
          <Row label="Property Tax (Annual)" value={fmt$(l.propertyTaxAnnual)} />
          <Row label="Tax Rate" value={fmtPct(l.propertyTaxRate)} />
          <Row label="5yr Appreciation Rate" value={fmtPct(l.appreciationRate5yr)} color={l.appreciationRate5yr != null ? (l.appreciationRate5yr > 0.05 ? '#16a34a' : l.appreciationRate5yr > 0 ? '#d97706' : '#dc2626') : undefined} />
          <Row label="Rental Income Potential" value={l.rentalIncomePotential ? fmt$(l.rentalIncomePotential, '/mo') : '—'} color={l.rentalIncomePotential ? '#16a34a' : undefined} />
          <Row label="Days on Market" value={l.daysOnMarket != null ? `${l.daysOnMarket}d` : '—'} color={riskColor(l.daysOnMarket, 7, 60)} />
          <Row label="Price Reductions" value={l.priceReductions != null ? String(l.priceReductions) : '—'} color={l.priceReductions != null && l.priceReductions > 0 ? '#d97706' : undefined} />
          <Row label="Est. Monthly Payment" value={l.estMonthlyPayment ? fmt$(l.estMonthlyPayment, '/mo') : '—'} />
        </Section>

        {/* 5. Safety & Hazards */}
        <Section title="Safety & Hazards" icon="🛡️">
          <Row label="FEMA Flood Zone" value={l.femaFloodZone ?? '—'} color={riskByString(l.femaFloodZone, ['X', 'C', 'B'], ['A', 'V'])} />
          <Row label="Flood Insurance Required" value={l.floodInsuranceRequired == null ? '—' : l.floodInsuranceRequired ? '⚠️ Yes' : '✅ No'} color={l.floodInsuranceRequired === true ? '#dc2626' : l.floodInsuranceRequired === false ? '#16a34a' : undefined} />
          <Row label="Wildfire Risk" value={l.wildfireRisk ?? '—'} color={riskByString(l.wildfireRisk, ['low', 'none', 'minimal'], ['high', 'extreme', 'very high'])} />
          <Row label="Crime Index (overall)" value={l.crimeIndexOverall != null ? `${l.crimeIndexOverall}/100` : '—'} color={riskColor(l.crimeIndexOverall, 30, 60)} />
          <Row label="Violent Crime Rate" value={l.violentCrimeRate != null ? String(l.violentCrimeRate) : '—'} color={riskColor(l.violentCrimeRate, 2, 5)} />
          <Row label="Property Crime Rate" value={l.propertyCrimeRate != null ? String(l.propertyCrimeRate) : '—'} color={riskColor(l.propertyCrimeRate, 5, 15)} />
        </Section>

        {/* 6. Environmental */}
        <Section title="Environmental" icon="🌿">
          <Row label="Walk Score" value={l.walkScore != null ? `${l.walkScore}/100` : '—'} color={riskColor(l.walkScore, 40, 70, true)} />
          <Row label="Bike Score" value={l.bikeScore != null ? `${l.bikeScore}/100` : '—'} color={riskColor(l.bikeScore, 40, 70, true)} />
          <Row label="Avg AQI" value={l.aqiAvg != null ? String(l.aqiAvg) : '—'} color={riskColor(l.aqiAvg, 50, 100)} />
          <Row label="Noise Level" value={l.noiseLevelScore != null ? `${l.noiseLevelScore}/100` : '—'} color={riskColor(l.noiseLevelScore, 30, 60)} />
          <Row label="Elevation" value={l.elevationFt != null ? `${l.elevationFt} ft` : '—'} color={l.elevationFt != null ? (l.elevationFt >= 10 ? '#16a34a' : '#d97706') : undefined} />
          <Row label="West-Facing Backyard" value={l.westFacingBackyard == null ? '—' : l.westFacingBackyard ? '✅ Yes' : 'No'} color={l.westFacingBackyard ? '#16a34a' : undefined} />
        </Section>

        {/* 7. Utilities */}
        <Section title="Utilities" icon="⚡">
          <Row label="Internet Tier" value={l.internetTier ?? '—'} color={riskByString(l.internetTier, ['fiber', 'gigabit', '1gb'], ['dsl', 'satellite'])} />
          <Row label="Water Source" value={l.waterSource ?? '—'} />
          <Row label="Sewer / Septic" value={l.sewerOrSeptic ?? '—'} />
        </Section>

        {/* 8. Property Features */}
        <Section title="Property Features" icon="🔧">
          <Row label="Pool" value={l.hasPool ? `✅ Pool${l.poolType ? ` (${l.poolType})` : ''}` : l.poolReady ? '⭕ Pool-Ready Lot' : '❌ No Pool'} color={l.hasPool ? '#16a34a' : l.poolReady ? '#d97706' : undefined} />
          <Row label="Garage" value={l.garageCapacity ? `✅ ${l.garageCapacity}-car garage` : '—'} color={l.garageCapacity ? '#16a34a' : undefined} />
          <Row label="Driveway" value={l.drivewayType ?? (l.hasParking ? 'Yes' : '—')} />
          <Row label="EV Charger" value={l.evCharger == null ? '—' : l.evCharger ? '✅ Yes' : '❌ No'} color={l.evCharger === true ? '#16a34a' : undefined} />
          <Row label="Solar Panels" value={l.solarPanels == null ? '—' : l.solarPanels ? '✅ Yes' : '❌ No'} color={l.solarPanels === true ? '#16a34a' : undefined} />
          <Row label="Smart Home" value={l.smartHome == null ? '—' : l.smartHome ? '✅ Yes' : '❌ No'} />
          <Row label="Basement" value={l.hasBasement == null ? '—' : l.hasBasement ? '✅ Yes' : '❌ No'} />
        </Section>
      </div>
    </div>
  );
}
