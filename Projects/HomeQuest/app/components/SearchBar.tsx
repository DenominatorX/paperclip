'use client';

import { useState } from 'react';

const RADIUS_OPTIONS = [5, 10, 25, 50];

interface SearchBarProps {
  activeLabel: string | null;
  onSearchStart: (label: string) => void;
  onSearchComplete: (label: string) => void;
}

export default function SearchBar({ activeLabel, onSearchStart, onSearchComplete }: SearchBarProps) {
  const [city, setCity]     = useState('');
  const [state, setState]   = useState('');
  const [zip, setZip]       = useState('');
  const [radius, setRadius] = useState(25);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState<string | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!city.trim() && !zip.trim()) {
      setError('Enter a city or ZIP code');
      return;
    }
    setError(null);
    setLoading(true);

    const label = city.trim() && state.trim()
      ? `${city.trim()}, ${state.trim()}`
      : zip.trim()
        ? `ZIP ${zip.trim()}`
        : city.trim();

    onSearchStart(label);

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: city.trim() || undefined, state: state.trim() || undefined, zip: zip.trim() || undefined, radius }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Search failed');
      onSearchComplete(data.label ?? label);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    color: 'var(--text-primary)',
    fontSize: '0.85rem',
    padding: '7px 10px',
    outline: 'none',
    width: '100%',
  };

  return (
    <form
      onSubmit={handleSearch}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 8,
        alignItems: 'flex-end',
        padding: '10px 16px',
        background: 'var(--bg-elevated)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      {/* City */}
      <div style={{ flex: '1 1 140px', minWidth: 120 }}>
        <label style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
          City
        </label>
        <input
          style={inputStyle}
          placeholder="Austin"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
      </div>

      {/* State */}
      <div style={{ flex: '0 0 70px' }}>
        <label style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
          State
        </label>
        <input
          style={inputStyle}
          placeholder="TX"
          maxLength={2}
          value={state}
          onChange={(e) => setState(e.target.value.toUpperCase())}
        />
      </div>

      {/* ZIP */}
      <div style={{ flex: '0 0 90px' }}>
        <label style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
          ZIP
        </label>
        <input
          style={inputStyle}
          placeholder="78701"
          maxLength={10}
          value={zip}
          onChange={(e) => setZip(e.target.value)}
        />
      </div>

      {/* Radius */}
      <div style={{ flex: '0 0 100px' }}>
        <label style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
          Radius
        </label>
        <select
          style={{ ...inputStyle, cursor: 'pointer' }}
          value={radius}
          onChange={(e) => setRadius(Number(e.target.value))}
        >
          {RADIUS_OPTIONS.map((r) => (
            <option key={r} value={r}>{r} mi</option>
          ))}
        </select>
      </div>

      {/* Search button */}
      <div style={{ flex: '0 0 auto' }}>
        <button
          type="submit"
          disabled={loading}
          style={{
            background: loading ? 'var(--border)' : 'var(--accent)',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '7px 18px',
            fontSize: '0.85rem',
            fontWeight: 600,
            cursor: loading ? 'default' : 'pointer',
            height: 34,
          }}
        >
          {loading ? 'Searching…' : 'Search'}
        </button>
      </div>

      {/* Active location pill */}
      {activeLabel && (
        <div style={{ flex: '0 0 auto', display: 'flex', alignItems: 'flex-end' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '4px 10px',
            borderRadius: 20,
            background: 'var(--accent)',
            color: '#fff',
            fontSize: '0.7rem',
            fontWeight: 600,
          }}>
            📍 {activeLabel}
          </span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ flex: '1 0 100%', color: '#dc2626', fontSize: '0.75rem', marginTop: -4 }}>
          {error}
        </div>
      )}
    </form>
  );
}
