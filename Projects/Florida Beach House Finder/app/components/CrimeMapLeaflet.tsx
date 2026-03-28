'use client';

import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';

interface Crime {
  type: string;
  date: string;
  address: string;
  lat?: number;
  lon?: number;
}

interface Props {
  lat: number;
  lng: number;
}

const VIOLENT = new Set(['assault', 'robbery', 'shooting', 'homicide', 'rape', 'arson']);
const PROPERTY = new Set(['theft', 'burglary', 'vandalism', 'auto theft', 'trespassing']);

function crimeColor(type: string): string {
  const t = type.toLowerCase();
  if (VIOLENT.has(t) || VIOLENT.has(t.split(' ')[0])) return '#ef4444';
  if (PROPERTY.has(t) || PROPERTY.has(t.split(' ')[0])) return '#f97316';
  return '#6b7280';
}

function crimeLabel(type: string): 'Violent' | 'Property' | 'Other' {
  const t = type.toLowerCase();
  if (VIOLENT.has(t) || VIOLENT.has(t.split(' ')[0])) return 'Violent';
  if (PROPERTY.has(t) || PROPERTY.has(t.split(' ')[0])) return 'Property';
  return 'Other';
}

export default function CrimeMapLeaflet({ lat, lng }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<import('leaflet').Map | null>(null);
  const [crimes, setCrimes] = useState<Crime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Fetch crime data
  useEffect(() => {
    setLoading(true);
    setError(false);
    fetch(`/api/crime?lat=${lat}&lng=${lng}`)
      .then(r => r.json())
      .then(d => setCrimes(d.crimes ?? []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [lat, lng]);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current) return;
    let L: typeof import('leaflet');

    async function initMap() {
      L = (await import('leaflet')).default;

      // Fix default icon paths broken by webpack
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl:
          'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl:
          'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl:
          'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });

      if (mapInstanceRef.current) return; // already initialized
      if (!mapRef.current) return;

      const map = L.map(mapRef.current, { zoomControl: true, scrollWheelZoom: false }).setView(
        [lat, lng],
        14,
      );
      mapInstanceRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      // Property marker
      L.circleMarker([lat, lng], {
        radius: 10,
        color: '#fff',
        weight: 2,
        fillColor: '#3b82f6',
        fillOpacity: 1,
      })
        .addTo(map)
        .bindPopup('<b>This Property</b>');
    }

    initMap();

    return () => {
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Add crime markers once crimes are loaded
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || loading) return;

    async function addMarkers() {
      const L = (await import('leaflet')).default;
      crimes.forEach(crime => {
        const clat = crime.lat ?? lat;
        const clng = crime.lon ?? lng;
        const color = crimeColor(crime.type);
        L.circleMarker([clat, clng], {
          radius: 6,
          color: '#fff',
          weight: 1,
          fillColor: color,
          fillOpacity: 0.85,
        })
          .addTo(map!)
          .bindPopup(
            `<b>${crime.type}</b><br/><span style="font-size:0.75rem">${crime.address ?? ''}</span><br/><span style="font-size:0.7rem;color:#888">${crime.date ?? ''}</span>`,
          );
      });
    }

    addMarkers();
  }, [crimes, loading, lat, lng]);

  // Summary counts
  const counts = crimes.reduce(
    (acc, c) => {
      const label = crimeLabel(c.type);
      acc[label] = (acc[label] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  return (
    <div>
      {/* Map */}
      <div
        ref={mapRef}
        style={{
          width: '100%',
          height: 220,
          borderRadius: 10,
          overflow: 'hidden',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
        }}
      />

      {/* Status / legend */}
      {loading && (
        <div
          style={{
            fontSize: '0.72rem',
            color: 'var(--text-muted)',
            marginTop: 6,
            textAlign: 'center',
          }}
        >
          Loading crime data…
        </div>
      )}

      {!loading && !error && crimes.length === 0 && (
        <div
          style={{
            fontSize: '0.72rem',
            color: 'var(--text-muted)',
            marginTop: 6,
            textAlign: 'center',
          }}
        >
          No recent crime incidents found for this area.
        </div>
      )}

      {!loading && !error && crimes.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px 12px',
            marginTop: 8,
          }}
        >
          {(
            [
              { label: 'Violent', color: '#ef4444' },
              { label: 'Property', color: '#f97316' },
              { label: 'Other', color: '#6b7280' },
            ] as const
          )
            .filter(({ label }) => counts[label])
            .map(({ label, color }) => (
              <div
                key={label}
                style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem' }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: color,
                    border: '1px solid rgba(255,255,255,0.3)',
                    flexShrink: 0,
                  }}
                />
                <span style={{ color: 'var(--text-secondary)' }}>
                  {label}: <b style={{ color: 'var(--text-primary)' }}>{counts[label]}</b>
                </span>
              </div>
            ))}
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
            via SpotCrime · last 90 days
          </div>
        </div>
      )}

      {error && (
        <div
          style={{
            fontSize: '0.72rem',
            color: 'var(--text-muted)',
            marginTop: 6,
            textAlign: 'center',
          }}
        >
          Crime data unavailable for this area.
        </div>
      )}
    </div>
  );
}
