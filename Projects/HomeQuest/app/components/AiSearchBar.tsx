'use client';

import { useState, useRef } from 'react';
import type { Filters } from './types';

interface Props {
  onFiltersApplied: (filters: Partial<Filters>, interpretation: string) => void;
}

const EXAMPLES = [
  '3 bed near the beach under $500k',
  'pool home, low HOA, good schools',
  'safe neighborhood, walk score 70+',
];

export default function AiSearchBar({ onFiltersApplied }: Props) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(q = query) {
    const trimmed = q.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed }),
      });
      const json = await res.json() as { error?: string; filters?: Partial<Filters>; interpretation?: string };
      if (!res.ok) throw new Error(json.error ?? 'AI search failed');
      onFiltersApplied(json.filters ?? {}, json.interpretation ?? trimmed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-elevated)',
        padding: '10px 16px',
      }}
    >
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', maxWidth: 720 }}>
        {/* Sparkle icon */}
        <span style={{ fontSize: '1rem', flexShrink: 0, userSelect: 'none' }}>✨</span>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => { setQuery(e.target.value); setError(null); }}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          placeholder={'Describe your ideal home\u2026 e.g. \u201c3 bed near beach, pool, under $500k\u201d'}
          style={{
            flex: 1,
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            padding: '7px 12px',
            fontSize: '0.82rem',
            color: 'var(--text-primary)',
            outline: 'none',
            fontFamily: 'var(--font-body)',
          }}
        />

        {/* Search button */}
        <button
          onClick={() => handleSubmit()}
          disabled={loading || !query.trim()}
          style={{
            background: loading || !query.trim() ? 'var(--border)' : 'var(--accent)',
            color: loading || !query.trim() ? 'var(--text-muted)' : 'var(--accent-text)',
            border: 'none',
            borderRadius: 8,
            padding: '7px 16px',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: loading || !query.trim() ? 'default' : 'pointer',
            flexShrink: 0,
            transition: 'background 0.15s',
          }}
        >
          {loading ? 'Searching…' : 'Search'}
        </button>
      </div>

      {/* Example pills */}
      <div style={{ display: 'flex', gap: 6, marginTop: 7, flexWrap: 'wrap' }}>
        {EXAMPLES.map(ex => (
          <button
            key={ex}
            onClick={() => { setQuery(ex); handleSubmit(ex); }}
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 20,
              padding: '2px 10px',
              fontSize: '0.65rem',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              fontFamily: 'var(--font-body)',
            }}
          >
            {ex}
          </button>
        ))}
      </div>

      {error && (
        <p style={{ fontSize: '0.7rem', color: '#dc2626', marginTop: 6, marginLeft: 24 }}>
          {error}
        </p>
      )}
    </div>
  );
}
