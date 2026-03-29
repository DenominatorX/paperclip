'use client';

import { useState } from 'react';
import type { Filters } from './types';
import { DEFAULT_FILTERS } from './types';

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="text-[10px] font-semibold uppercase tracking-wider mb-2"
      style={{ color: 'var(--text-muted)' }}
    >
      {children}
    </div>
  );
}

function Toggle({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-between px-3 rounded-lg border text-xs font-medium transition-all w-full"
      style={{
        background: active ? 'var(--accent)' : 'var(--bg-elevated)',
        color: active ? 'var(--accent-text)' : 'var(--text-muted)',
        borderColor: active ? 'var(--accent)' : 'var(--border)',
        minHeight: 44,
        cursor: 'pointer',
      }}
    >
      <span>{label}</span>
      {active && <span style={{ fontSize: 10 }}>&#10003;</span>}
    </button>
  );
}

function ChipRow<T extends number | string>({
  options,
  value,
  onChange,
}: {
  options: { v: T; l: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1">
      {options.map((opt) => (
        <button
          key={String(opt.v)}
          onClick={() => onChange(opt.v)}
          className="px-2 rounded text-xs font-semibold border transition-all"
          style={{
            background: value === opt.v ? 'var(--accent)' : 'var(--bg-elevated)',
            color: value === opt.v ? 'var(--accent-text)' : 'var(--text-muted)',
            borderColor: value === opt.v ? 'var(--accent)' : 'var(--border)',
            minHeight: 44,
            cursor: 'pointer',
          }}
        >
          {opt.l}
        </button>
      ))}
    </div>
  );
}

function BedBathPicker({
  options,
  value,
  onChange,
}: {
  options: number[];
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex gap-1">
      {options.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className="flex-1 rounded text-xs font-semibold border transition-all"
          style={{
            background: value === n ? 'var(--accent)' : 'var(--bg-elevated)',
            color: value === n ? 'var(--accent-text)' : 'var(--text-muted)',
            borderColor: value === n ? 'var(--accent)' : 'var(--border)',
            minHeight: 44,
            cursor: 'pointer',
          }}
        >
          {n}+
        </button>
      ))}
    </div>
  );
}

function Section({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ borderBottom: '1px solid var(--border)' }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-sm font-semibold"
        style={{
          color: 'var(--text-primary)',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          minHeight: 44,
          padding: '0',
        }}
      >
        <span>{title}</span>
        <span
          style={{
            fontSize: 10,
            color: 'var(--text-muted)',
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.2s',
          }}
        >
          &#9660;
        </span>
      </button>
      {open && <div style={{ paddingBottom: 14 }}>{children}</div>}
    </div>
  );
}

interface Props {
  filters: Filters;
  onChange: (partial: Partial<Filters>) => void;
  onClose: () => void;
}

export default function FilterPanel({ filters, onChange, onClose }: Props) {
  const fmt = (n: number) =>
    n >= 1_000_000
      ? `$${(n / 1_000_000).toFixed(2)}M`
      : `$${(n / 1000).toFixed(0)}K`;

  return (
    <div style={{ padding: '8px 16px 16px' }}>
      {/* Header */}
      <div className="flex items-center justify-between" style={{ minHeight: 52 }}>
        <h2
          className="text-base font-semibold"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
        >
          Filters
        </h2>
        <button
          className="lg:hidden text-sm font-semibold"
          onClick={onClose}
          style={{
            color: 'var(--accent)',
            minHeight: 44,
            minWidth: 44,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Done
        </button>
      </div>

      {/* 1. Basic — default open */}
      <Section title="Basic" defaultOpen>
        {/* Price Range */}
        <Label>Price Range</Label>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
            $100K
          </span>
          <span className="text-sm font-bold" style={{ color: 'var(--accent)' }}>
            {fmt(filters.minPrice)} – {fmt(filters.maxPrice)}
          </span>
          <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
            $2M
          </span>
        </div>
        <div className="space-y-1 mb-1">
          <input
            type="range"
            min={100000}
            max={2000000}
            step={10000}
            value={filters.minPrice}
            onChange={(e) => {
              const val = +e.target.value;
              onChange({ minPrice: Math.min(val, filters.maxPrice - 10000) });
            }}
            className="w-full"
            style={{ accentColor: 'var(--accent)', cursor: 'pointer' }}
          />
          <input
            type="range"
            min={100000}
            max={2000000}
            step={10000}
            value={filters.maxPrice}
            onChange={(e) => {
              const val = +e.target.value;
              onChange({ maxPrice: Math.max(val, filters.minPrice + 10000) });
            }}
            className="w-full"
            style={{ accentColor: 'var(--accent)', cursor: 'pointer' }}
          />
        </div>

        {/* Beds */}
        <div className="mt-3">
          <Label>Min Beds</Label>
          <BedBathPicker
            options={[1, 2, 3, 4, 5, 6]}
            value={filters.minBeds}
            onChange={(n) => onChange({ minBeds: n })}
          />
        </div>

        {/* Baths */}
        <div className="mt-3">
          <Label>Min Baths</Label>
          <BedBathPicker
            options={[1, 2, 3, 4]}
            value={filters.minBaths}
            onChange={(n) => onChange({ minBaths: n })}
          />
        </div>

        {/* Min Sqft */}
        <div className="mt-3">
          <Label>Min Square Feet</Label>
          <select
            value={filters.minSqft}
            onChange={(e) => onChange({ minSqft: +e.target.value })}
            className="w-full px-3 rounded-lg text-xs border"
            style={{
              background: 'var(--bg-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--text-secondary)',
              outline: 'none',
              cursor: 'pointer',
              minHeight: 44,
            }}
          >
            {[
              { v: 0, l: 'Any' },
              { v: 800, l: '800+ sqft' },
              { v: 1000, l: '1,000+ sqft' },
              { v: 1500, l: '1,500+ sqft' },
              { v: 2000, l: '2,000+ sqft' },
              { v: 2500, l: '2,500+ sqft' },
              { v: 3000, l: '3,000+ sqft' },
            ].map(({ v, l }) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>

        {/* Min Lot Size */}
        <div className="mt-3">
          <Label>Min Lot Size</Label>
          <select
            value={filters.minLotSize}
            onChange={(e) => onChange({ minLotSize: +e.target.value })}
            className="w-full px-3 rounded-lg text-xs border"
            style={{
              background: 'var(--bg-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--text-secondary)',
              outline: 'none',
              cursor: 'pointer',
              minHeight: 44,
            }}
          >
            {[
              { v: 0, l: 'Any' },
              { v: 5000, l: '5K+ sqft' },
              { v: 8000, l: '8K+ sqft' },
              { v: 10000, l: '10K+ sqft' },
              { v: 12000, l: '12K+ sqft' },
              { v: 20000, l: '20K+ sqft' },
              { v: 43560, l: '1+ acre' },
            ].map(({ v, l }) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>

        {/* Max Year Built */}
        <div className="mt-3">
          <Label>Max Year Built</Label>
          <select
            value={filters.maxYearBuilt}
            onChange={(e) => onChange({ maxYearBuilt: +e.target.value })}
            className="w-full px-3 rounded-lg text-xs border"
            style={{
              background: 'var(--bg-elevated)',
              borderColor: 'var(--border)',
              color: 'var(--text-secondary)',
              outline: 'none',
              cursor: 'pointer',
              minHeight: 44,
            }}
          >
            {[
              { v: 0, l: 'Any' },
              { v: 1980, l: 'Before 1980' },
              { v: 1990, l: 'Before 1990' },
              { v: 2000, l: 'Before 2000' },
              { v: 2010, l: 'Before 2010' },
              { v: 2020, l: 'Before 2020' },
            ].map(({ v, l }) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </Section>

      {/* 2. Location & Proximity — default open */}
      <Section title="Location & Proximity" defaultOpen>
        <Label>Max Beach Distance</Label>
        <ChipRow
          options={[
            { v: 0.5, l: '1/2 mi' },
            { v: 1, l: '1 mi' },
            { v: 2, l: '2 mi' },
            { v: 5, l: '5 mi' },
            { v: 10, l: '10 mi' },
            { v: 999, l: 'Any' },
          ]}
          value={filters.maxBeachDistance}
          onChange={(v) => onChange({ maxBeachDistance: v, maxBeachDist: v })}
        />

        <div className="mt-3">
          <Label>Max HOA Fee / mo</Label>
          <ChipRow
            options={[
              { v: 0, l: 'Any' },
              { v: 100, l: '$100' },
              { v: 200, l: '$200' },
              { v: 300, l: '$300' },
              { v: 500, l: '$500' },
            ]}
            value={filters.maxHoaFee}
            onChange={(v) => onChange({ maxHoaFee: v })}
          />
        </div>

        <div className="mt-3">
          <Label>Min Walk Score</Label>
          <ChipRow
            options={[
              { v: 0, l: 'Any' },
              { v: 25, l: '25+' },
              { v: 50, l: '50+' },
              { v: 70, l: '70+' },
              { v: 90, l: '90+' },
            ]}
            value={filters.minWalkScore}
            onChange={(v) => onChange({ minWalkScore: v })}
          />
        </div>
      </Section>

      {/* 3. Community & HOA — default open */}
      <Section title="Community & HOA" defaultOpen>
        <div className="space-y-2">
          <Toggle
            label="Gated Community"
            active={filters.isGated}
            onClick={() => onChange({ isGated: !filters.isGated })}
          />
          <Toggle
            label="Age Restricted (55+)"
            active={filters.isAgeRestricted}
            onClick={() => onChange({ isAgeRestricted: !filters.isAgeRestricted })}
          />
          <Toggle
            label="HOA Allows Rentals"
            active={filters.hoaAllowsRentals}
            onClick={() => onChange({ hoaAllowsRentals: !filters.hoaAllowsRentals })}
          />
          <Toggle
            label="HOA Allows Pets"
            active={filters.hoaAllowsPets}
            onClick={() => onChange({ hoaAllowsPets: !filters.hoaAllowsPets })}
          />
        </div>
      </Section>

      {/* 4. Financial Intelligence — default collapsed */}
      <Section title="Financial Intelligence" defaultOpen={false}>
        <Label>Max Price / sqft</Label>
        <ChipRow
          options={[
            { v: 0, l: 'Any' },
            { v: 150, l: '$150' },
            { v: 200, l: '$200' },
            { v: 250, l: '$250' },
            { v: 300, l: '$300' },
          ]}
          value={filters.maxPricePerSqft}
          onChange={(v) => onChange({ maxPricePerSqft: v })}
        />

        <div className="mt-3">
          <Label>Max Days on Market</Label>
          <ChipRow
            options={[
              { v: 0, l: 'Any' },
              { v: 7, l: '7 days' },
              { v: 14, l: '14 days' },
              { v: 30, l: '30 days' },
              { v: 90, l: '90 days' },
            ]}
            value={filters.maxDaysOnMarket}
            onChange={(v) => onChange({ maxDaysOnMarket: v })}
          />
        </div>
      </Section>

      {/* 5. Safety & Hazards — default collapsed */}
      <Section title="Safety & Hazards" defaultOpen={false}>
        <Label>Max Crime Index (lower = safer)</Label>
        <ChipRow
          options={[
            { v: 0, l: 'Any' },
            { v: 20, l: '20' },
            { v: 40, l: '40' },
            { v: 60, l: '60' },
            { v: 80, l: '80' },
          ]}
          value={filters.maxCrimeIndex}
          onChange={(v) => onChange({ maxCrimeIndex: v })}
        />

        <div className="mt-3">
          <Toggle
            label="Exclude Flood Insurance Required"
            active={filters.floodInsuranceRequired}
            onClick={() =>
              onChange({ floodInsuranceRequired: !filters.floodInsuranceRequired })
            }
          />
        </div>
      </Section>

      {/* 6. Environmental — default collapsed */}
      <Section title="Environmental" defaultOpen={false}>
        <Label>Min Walk Score</Label>
        <ChipRow
          options={[
            { v: 0, l: 'Any' },
            { v: 25, l: '25+' },
            { v: 50, l: '50+' },
            { v: 70, l: '70+' },
            { v: 90, l: '90+' },
          ]}
          value={filters.minWalkScore}
          onChange={(v) => onChange({ minWalkScore: v })}
        />

        <div className="mt-3">
          <Label>Max AQI</Label>
          <ChipRow
            options={[
              { v: 0, l: 'Any' },
              { v: 50, l: '50 Good' },
              { v: 100, l: '100 Moderate' },
              { v: 150, l: '150 Sensitive' },
            ]}
            value={filters.maxAqi}
            onChange={(v) => onChange({ maxAqi: v })}
          />
        </div>
      </Section>

      {/* 7. Utilities — default collapsed */}
      <Section title="Utilities" defaultOpen={false}>
        <Label>Internet Tier</Label>
        <ChipRow
          options={[
            { v: '',          l: 'Any' },
            { v: 'fiber',     l: 'Fiber' },
            { v: 'cable',     l: 'Cable' },
            { v: 'dsl',       l: 'DSL' },
            { v: 'satellite', l: 'Satellite' },
          ]}
          value={filters.internetTier}
          onChange={(v) => onChange({ internetTier: v })}
        />

        <div className="mt-3">
          <Label>Water Source</Label>
          <ChipRow
            options={[
              { v: '',          l: 'Any' },
              { v: 'municipal', l: 'Municipal' },
              { v: 'well',      l: 'Well' },
            ]}
            value={filters.waterSource}
            onChange={(v) => onChange({ waterSource: v })}
          />
        </div>

        <div className="mt-3">
          <Label>Sewer / Septic</Label>
          <ChipRow
            options={[
              { v: '',       l: 'Any' },
              { v: 'sewer',  l: 'Sewer' },
              { v: 'septic', l: 'Septic' },
            ]}
            value={filters.sewerOrSeptic}
            onChange={(v) => onChange({ sewerOrSeptic: v })}
          />
        </div>
      </Section>

      {/* 8. Property Features — default collapsed */}
      <Section title="Property Features" defaultOpen={false}>
        <div className="space-y-2">
          <Toggle
            label="Has Pool"
            active={filters.hasPool}
            onClick={() => onChange({ hasPool: !filters.hasPool })}
          />
          <Toggle
            label="Has Parking"
            active={filters.hasParking}
            onClick={() => onChange({ hasParking: !filters.hasParking })}
          />
          <Toggle
            label="Has Garage"
            active={filters.hasGarage}
            onClick={() => onChange({ hasGarage: !filters.hasGarage })}
          />
          <Toggle
            label="EV Charger"
            active={filters.evCharger}
            onClick={() => onChange({ evCharger: !filters.evCharger })}
          />
          <Toggle
            label="Solar Panels"
            active={filters.solarPanels}
            onClick={() => onChange({ solarPanels: !filters.solarPanels })}
          />
        </div>
      </Section>

      {/* Reset */}
      <button
        onClick={() => onChange(DEFAULT_FILTERS)}
        className="w-full rounded-lg border text-xs font-semibold transition-colors mt-4"
        style={{
          background: 'transparent',
          borderColor: 'var(--border)',
          color: 'var(--text-muted)',
          minHeight: 44,
          cursor: 'pointer',
        }}
      >
        Reset All Filters
      </button>
    </div>
  );
}
