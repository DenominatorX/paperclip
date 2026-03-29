'use client';

import { useState, useEffect } from 'react';
import type { Listing } from './types';
import { computeWifeScore, scoreColor } from './wifeScoreCalc';

/** Extract Redfin propertyId from a sourceUrl like .../home/134314320 */
function extractRedfinPropertyId(url: string): string | null {
  const m = url.match(/\/home\/(\d+)/);
  return m ? m[1] : null;
}

export function priceColor(price: number) {
  if (price < 300000) return '#16a34a';
  if (price < 350000) return '#d97706';
  return '#dc2626';
}

export function fmtPrice(p: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(p);
}

function daysAgo(dateStr: string | null): string | null {
  if (!dateStr) return null;
  const d = Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
  if (d === 0) return 'Today';
  if (d === 1) return '1d ago';
  return `${d}d ago`;
}

export function buildDeepLinks(listing: Listing) {
  const slug = (s: string) => s.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
  const stateCode = listing.state ?? '';
  const addressSlug = [listing.address, listing.city, stateCode, listing.zip].filter(Boolean).map(slug).join('-');
  const fullAddr = `${listing.address}, ${listing.city}, ${stateCode}${listing.zip ? ' ' + listing.zip : ''}`;
  const addrQ = encodeURIComponent(fullAddr);
  const streetQ = encodeURIComponent(listing.address);
  const cityStateSlug = `${listing.city.replace(/\s+/g, '-')}_${stateCode}`;

  const isDeepLink = (url: string) =>
    /zpid|home\/\d|homedetails|listing\/\d|mlsId|\/home\//i.test(url);

  return {
    zillow: listing.source === 'zillow' && isDeepLink(listing.sourceUrl)
      ? listing.sourceUrl
      : `https://www.zillow.com/homes/${addressSlug}_rb/`,
    realtor: listing.source === 'realtor' && isDeepLink(listing.sourceUrl)
      ? listing.sourceUrl
      : `https://www.realtor.com/realestateandhomes-search/${cityStateSlug}/?keywords=${streetQ}`,
    redfin: listing.source === 'redfin' && isDeepLink(listing.sourceUrl)
      ? listing.sourceUrl
      : `https://www.redfin.com/search?query=${addrQ}`,
    google: `https://www.google.com/search?q=${addrQ}+real+estate+for+sale`,
  };
}

interface LinkBtnProps {
  href: string;
  label: string;
  color: string;
}

function LinkBtn({ href, label, color }: LinkBtnProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '5px 4px',
        borderRadius: 7,
        fontSize: '0.6rem',
        fontWeight: 700,
        color: '#fff',
        background: color,
        textDecoration: 'none',
        minHeight: 26,
        letterSpacing: '0.02em',
      }}
      onClick={e => e.stopPropagation()}
    >
      {label}
    </a>
  );
}

/** Mini Wife Score gauge for card display */
function MiniScoreGauge({ score }: { score: number }) {
  const color = scoreColor(score);
  return (
    <div
      style={{
        width: 46,
        height: 46,
        borderRadius: '50%',
        background: `conic-gradient(${color} ${score}%, var(--border) 0)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: 35,
          height: 35,
          borderRadius: '50%',
          background: 'var(--bg-card)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 800,
          fontSize: '0.75rem',
          color,
        }}
      >
        {score}
      </div>
    </div>
  );
}

interface BadgeProps {
  label: string;
  value: string;
  color?: string;
}

function InfoBadge({ label, value, color }: BadgeProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '4px 6px',
        borderRadius: 6,
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border)',
        minWidth: 44,
      }}
    >
      <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', lineHeight: 1 }}>
        {label}
      </span>
      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: color ?? 'var(--text-primary)', lineHeight: 1.3 }}>
        {value}
      </span>
    </div>
  );
}

interface Props {
  listing: Listing;
  isSelected: boolean;
  onClick: (l: Listing) => void;
  onCompareToggle?: (l: Listing) => void;
  isCompared?: boolean;
}

export default function ListingCard({ listing, isSelected, onClick, onCompareToggle, isCompared }: Props) {
  const links = buildDeepLinks(listing);
  const ago = daysAgo(listing.scrapedAt || listing.listedAt);
  const wifeScore = computeWifeScore(listing);

  // Crime color: lower = safer = green
  const crimeColor = listing.crimeIndexOverall != null
    ? listing.crimeIndexOverall <= 30 ? '#16a34a'
      : listing.crimeIndexOverall <= 60 ? '#d97706'
      : '#dc2626'
    : 'var(--text-muted)';

  // Flood zone color
  const floodColor = !listing.femaFloodZone ? 'var(--text-muted)'
    : (listing.femaFloodZone.toUpperCase().startsWith('A') || listing.femaFloodZone.toUpperCase().startsWith('V'))
      ? '#dc2626'
      : '#16a34a';

  // Lazy-load photo from Redfin if listing has no images stored
  const [lazyImg, setLazyImg] = useState<string | null>(null);
  useEffect(() => {
    if (listing.images?.[0] || lazyImg) return;
    const pid = listing.source === 'redfin' ? extractRedfinPropertyId(listing.sourceUrl) : null;
    if (!pid) return;
    fetch(`/api/photo?propertyId=${pid}`)
      .then(r => r.json())
      .then(d => { const data = d as { url?: string }; if (data.url) setLazyImg(data.url); })
      .catch(() => {/* silent */});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listing.id]);

  const heroImage = listing.images?.[0] ?? lazyImg;

  return (
    <div
      onClick={() => onClick(listing)}
      className="rounded-xl overflow-hidden cursor-pointer transition-transform hover:scale-[1.01] active:scale-[0.99] fade-in"
      style={{
        background: 'var(--bg-card)',
        border: `1.5px solid ${isSelected ? 'var(--accent)' : isCompared ? 'color-mix(in srgb, var(--accent) 60%, transparent)' : 'var(--border)'}`,
        boxShadow: isSelected
          ? '0 0 0 3px color-mix(in srgb, var(--accent) 20%, transparent), var(--shadow-card)'
          : 'var(--shadow-card)',
      }}
    >
      {/* Image */}
      <div
        style={{
          height: 160,
          background: 'var(--bg-elevated)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {heroImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={heroImage}
            alt={listing.address}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            loading="lazy"
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 44,
              opacity: 0.2,
            }}
          >
            🏠
          </div>
        )}

        {/* Beach distance — top left */}
        {listing.beachDistanceMiles < 999 && (
          <div style={{ position: 'absolute', top: 8, left: 8 }}>
            <span
              style={{
                background: 'rgba(0,0,0,0.62)',
                color: '#fff',
                fontSize: '0.62rem',
                fontWeight: 600,
                padding: '3px 7px',
                borderRadius: 6,
                backdropFilter: 'blur(6px)',
              }}
            >
              🌊 {listing.beachDistanceMiles.toFixed(1)}mi
            </span>
          </div>
        )}

        {/* Compare toggle button — top right */}
        {onCompareToggle && (
          <button
            onClick={e => { e.stopPropagation(); onCompareToggle(listing); }}
            title={isCompared ? 'Remove from compare' : 'Add to compare'}
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              width: 26,
              height: 26,
              borderRadius: 6,
              border: '1.5px solid',
              borderColor: isCompared ? 'var(--accent)' : 'rgba(255,255,255,0.6)',
              background: isCompared ? 'var(--accent)' : 'rgba(0,0,0,0.45)',
              color: '#fff',
              fontSize: '0.65rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              backdropFilter: 'blur(4px)',
            }}
          >
            {isCompared ? '✓' : '+'}
          </button>
        )}

        {/* Pool badges — bottom right */}
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            right: 8,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            alignItems: 'flex-end',
          }}
        >
          {listing.hasPool && (
            <span
              style={{
                background: 'var(--pool-badge)',
                color: '#fff',
                fontSize: '0.6rem',
                fontWeight: 700,
                padding: '3px 7px',
                borderRadius: 6,
              }}
            >
              🏊 Pool
            </span>
          )}
          {listing.poolReady && !listing.hasPool && (
            <span
              style={{
                background: 'var(--pool-ready-badge)',
                color: '#fff',
                fontSize: '0.6rem',
                fontWeight: 700,
                padding: '3px 7px',
                borderRadius: 6,
              }}
            >
              ⭕ Pool-Ready
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '12px 14px 10px' }}>
        {/* Price + Wife Score row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: '1.3rem',
                fontWeight: 700,
                color: priceColor(listing.price),
                fontFamily: 'var(--font-display)',
                lineHeight: 1.1,
                letterSpacing: '-0.02em',
              }}
            >
              {fmtPrice(listing.price)}
            </div>
            <div
              style={{
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
                marginTop: 3,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {listing.address}, {listing.city}
            </div>
          </div>

          {/* Wife Score gauge */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
            <MiniScoreGauge score={wifeScore} />
            <span style={{ fontSize: '0.5rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Score
            </span>
          </div>
        </div>

        {/* Stats row */}
        <div
          style={{
            display: 'flex',
            gap: 10,
            marginTop: 6,
            fontSize: '0.7rem',
            color: 'var(--text-muted)',
          }}
        >
          <span>
            <strong style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{listing.beds}</strong> bd
          </span>
          <span>
            <strong style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{listing.baths}</strong> ba
          </span>
          {listing.sqft && (
            <span>
              <strong style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{listing.sqft.toLocaleString()}</strong> sqft
            </span>
          )}
          {listing.yearBuilt && (
            <span>
              Built{' '}
              <strong style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{listing.yearBuilt}</strong>
            </span>
          )}
        </div>

        {/* Badge strip — HOA, Flood zone, Crime index, Walk score */}
        <div style={{ display: 'flex', gap: 4, marginTop: 8, flexWrap: 'wrap' }}>
          {listing.hoaMonthlyFee != null && (
            <InfoBadge
              label="HOA"
              value={listing.hoaMonthlyFee === 0 ? 'None' : `$${listing.hoaMonthlyFee}/mo`}
              color={listing.hoaMonthlyFee === 0 ? '#16a34a' : listing.hoaMonthlyFee > 400 ? '#dc2626' : 'var(--text-primary)'}
            />
          )}
          {listing.femaFloodZone && (
            <InfoBadge label="Flood" value={`Zone ${listing.femaFloodZone}`} color={floodColor} />
          )}
          {listing.crimeIndexOverall != null && (
            <InfoBadge label="Crime" value={String(listing.crimeIndexOverall)} color={crimeColor} />
          )}
          {listing.walkScore != null && (
            <InfoBadge
              label="Walk"
              value={String(listing.walkScore)}
              color={listing.walkScore >= 70 ? '#16a34a' : listing.walkScore >= 40 ? '#d97706' : '#dc2626'}
            />
          )}
        </div>

        {/* Source + age */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 8,
          }}
        >
          <span
            style={{
              fontSize: '0.62rem',
              fontWeight: 700,
              textTransform: 'capitalize',
              color:
                listing.source === 'zillow'  ? '#006aff' :
                listing.source === 'redfin'  ? '#cc0000' :
                listing.source === 'realtor' ? '#d92228' :
                'var(--text-muted)',
            }}
          >
            {listing.source}
          </span>
          {ago && (
            <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{ago}</span>
          )}
        </div>

        {/* Deep-link buttons */}
        <div
          style={{ display: 'flex', gap: 4, marginTop: 8 }}
          onClick={e => e.stopPropagation()}
        >
          <LinkBtn href={links.zillow}  label="Zillow"   color="#006aff" />
          <LinkBtn href={links.realtor} label="Realtor"  color="#d92228" />
          <LinkBtn href={links.redfin}  label="Redfin"   color="#cc0000" />
          <LinkBtn href={links.google}  label="Google"   color="#4285f4" />
        </div>
      </div>
    </div>
  );
}
