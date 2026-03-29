'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Filters } from './types';

interface SavedSearch {
  id: string;
  name: string;
  filters: string; // JSON
  location: string | null;
  createdAt: string;
}

interface Props {
  currentFilters: Filters;
  currentLocation: string | null;
  onLoad: (filters: Partial<Filters>, location: string | null) => void;
}

export default function SavedSearches({ currentFilters, currentLocation, onLoad }: Props) {
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newName, setNewName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/saved-searches');
      if (!res.ok) return;
      const data = await res.json();
      setSearches(data.searches ?? []);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  async function handleSave() {
    const name = newName.trim();
    if (!name) { setError('Enter a name'); return; }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/saved-searches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, filters: currentFilters, location: currentLocation }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error ?? 'Save failed');
      }
      setNewName('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/saved-searches/${id}`, { method: 'DELETE' });
    setSearches((prev) => prev.filter((s) => s.id !== id));
  }

  function handleLoad(s: SavedSearch) {
    try {
      const filters = JSON.parse(s.filters) as Partial<Filters>;
      onLoad(filters, s.location);
      setOpen(false);
    } catch {
      // malformed JSON — skip
    }
  }

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          padding: '4px 10px',
          background: open ? 'var(--accent)' : 'var(--bg-elevated)',
          border: '1px solid var(--border)',
          borderRadius: 6,
          fontSize: '0.7rem',
          fontWeight: 600,
          color: open ? 'var(--accent-text)' : 'var(--text-secondary)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          minHeight: 28,
        }}
      >
        ☆ Saved
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            right: 0,
            zIndex: 100,
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            boxShadow: 'var(--shadow-panel)',
            minWidth: 260,
            maxWidth: 320,
            padding: 12,
          }}
        >
          <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
            Saved Searches
          </div>

          {/* Save current */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            <input
              type="text"
              value={newName}
              onChange={(e) => { setNewName(e.target.value); setError(null); }}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              placeholder="Name this search…"
              style={{
                flex: 1,
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: 6,
                padding: '5px 8px',
                fontSize: '0.75rem',
                color: 'var(--text-primary)',
                outline: 'none',
              }}
            />
            <button
              onClick={handleSave}
              disabled={saving || !newName.trim()}
              style={{
                background: saving || !newName.trim() ? 'var(--border)' : 'var(--accent)',
                color: saving || !newName.trim() ? 'var(--text-muted)' : 'var(--accent-text)',
                border: 'none',
                borderRadius: 6,
                padding: '5px 10px',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: saving || !newName.trim() ? 'default' : 'pointer',
                flexShrink: 0,
              }}
            >
              Save
            </button>
          </div>
          {error && <p style={{ fontSize: '0.68rem', color: '#dc2626', marginTop: -6, marginBottom: 6 }}>{error}</p>}

          {/* List */}
          {searches.length === 0 ? (
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', padding: '4px 0' }}>No saved searches yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 220, overflowY: 'auto' }}>
              {searches.map((s) => (
                <div
                  key={s.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '5px 8px',
                    borderRadius: 6,
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {s.name}
                    </div>
                    {s.location && (
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                        📍 {s.location}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => handleLoad(s)}
                    style={{
                      padding: '3px 8px',
                      background: 'var(--accent)',
                      color: 'var(--accent-text)',
                      border: 'none',
                      borderRadius: 5,
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    Load
                  </button>
                  <button
                    onClick={() => handleDelete(s.id)}
                    style={{
                      padding: '3px 7px',
                      background: 'none',
                      color: 'var(--text-muted)',
                      border: '1px solid var(--border)',
                      borderRadius: 5,
                      fontSize: '0.65rem',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                    title="Delete"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
