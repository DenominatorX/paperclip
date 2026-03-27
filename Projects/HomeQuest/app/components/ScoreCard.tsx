'use client';

import { useState } from 'react';

interface ScoreCategory {
  score: number;
  weight: number;
  raw: string | number | null;
}

interface ScoreData {
  wifeScore: number;
  breakdown: {
    beachProximity: ScoreCategory;
    schoolRating: ScoreCategory;
    crimeIndex: ScoreCategory;
    hoaSentiment: ScoreCategory;
    walkability: ScoreCategory;
    financialValue: ScoreCategory;
    floodRisk: ScoreCategory;
    misc: ScoreCategory;
  };
}

interface Props {
  listingId: string;
  address: string;
  initialScore?: number | null;
}

const CATEGORY_LABELS: Record<string, string> = {
  beachProximity: 'Beach Proximity',
  schoolRating: 'School Rating',
  crimeIndex: 'Crime Safety',
  hoaSentiment: 'HOA Quality',
  walkability: 'Walkability',
  financialValue: 'Financial Value',
  floodRisk: 'Flood Safety',
  misc: 'Air & Environment',
};

function scoreColor(score: number): string {
  if (score >= 75) return '#16a34a';
  if (score >= 50) return '#d97706';
  return '#dc2626';
}

function ScoreGauge({ score }: { score: number }) {
  const color = scoreColor(score);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        width: 56,
        height: 56,
        borderRadius: '50%',
        background: `conic-gradient(${color} ${score}%, var(--border) 0)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}>
        <div style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          background: 'var(--bg-card)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 800,
          fontSize: '0.95rem',
          color,
        }}>
          {score}
        </div>
      </div>
      <div>
        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Wife Score</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
          {score >= 75 ? 'Highly Recommended' : score >= 50 ? 'Good Match' : 'Consider Carefully'}
        </div>
      </div>
    </div>
  );
}

export default function ScoreCard({ listingId, address, initialScore }: Props) {
  const [data, setData]       = useState<ScoreData | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [explaining, setExplaining] = useState(false);

  async function loadScore() {
    if (data) { setExpanded(!expanded); return; }
    setLoading(true);
    try {
      const res = await fetch(`/api/score/${listingId}`);
      const json = await res.json();
      setData(json);
      setExpanded(true);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }

  async function explainScore() {
    if (!data) return;
    setExplaining(true);
    try {
      const res = await fetch('/api/explain-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, wifeScore: data.wifeScore, breakdown: data.breakdown }),
      });
      const json = await res.json();
      setSummary(json.summary ?? null);
    } catch {
      setSummary('Unable to generate summary at this time.');
    } finally {
      setExplaining(false);
    }
  }

  return (
    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
      {initialScore != null && !data && (
        <ScoreGauge score={initialScore} />
      )}

      <button
        onClick={loadScore}
        style={{
          background: 'none',
          border: '1px solid var(--border)',
          borderRadius: 6,
          color: 'var(--text-secondary)',
          fontSize: '0.7rem',
          padding: '4px 10px',
          cursor: 'pointer',
          marginTop: initialScore != null ? 8 : 0,
        }}
      >
        {loading ? 'Loading…' : expanded ? 'Hide Score Breakdown' : data ? 'Show Score Breakdown' : 'View Wife Score →'}
      </button>

      {expanded && data && (
        <div style={{ marginTop: 12 }}>
          <ScoreGauge score={data.wifeScore} />

          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {Object.entries(data.breakdown).map(([key, cat]) => (
              <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', width: 120, flexShrink: 0 }}>
                  {CATEGORY_LABELS[key] ?? key}
                </div>
                <div style={{
                  flex: 1,
                  height: 6,
                  borderRadius: 3,
                  background: 'var(--border)',
                  overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%',
                    width: `${cat.score}%`,
                    background: scoreColor(cat.score),
                    borderRadius: 3,
                    transition: 'width 0.4s ease',
                  }} />
                </div>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: scoreColor(cat.score), width: 28, textAlign: 'right' }}>
                  {cat.score}
                </div>
                <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', width: 40, textAlign: 'right' }}>
                  ×{Math.round(cat.weight * 100)}%
                </div>
              </div>
            ))}
          </div>

          {/* Explain-it-to-me */}
          {!summary && (
            <button
              onClick={explainScore}
              disabled={explaining}
              style={{
                marginTop: 10,
                background: 'none',
                border: '1px solid var(--border)',
                borderRadius: 6,
                color: 'var(--text-secondary)',
                fontSize: '0.7rem',
                padding: '4px 10px',
                cursor: explaining ? 'default' : 'pointer',
              }}
            >
              {explaining ? 'Generating…' : '✨ Explain it to me'}
            </button>
          )}

          {summary && (
            <div style={{
              marginTop: 8,
              padding: '8px 10px',
              background: 'var(--bg-elevated)',
              borderRadius: 6,
              fontSize: '0.75rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
              borderLeft: '3px solid var(--accent)',
            }}>
              {summary}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
