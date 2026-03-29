'use client';

// MapView — Leaflet map with listing pins color-coded by HomeQuest score
// Dynamically imported to avoid SSR issues with Leaflet.

import { useEffect, useRef } from 'react';
import type { Listing } from './types';
import { computeWifeScore, scoreColor, scoreLabel } from './wifeScoreCalc';

interface MapViewProps {
  listings: Listing[];
  onSelect: (listing: Listing) => void;
  selectedId: string | null;
}

function formatPrice(p: number): string {
  if (p >= 1_000_000) return `$${(p / 1_000_000).toFixed(1)}M`;
  return `$${Math.round(p / 1000)}K`;
}

const LEGEND_HTML = `
  <div style="
    position: absolute; bottom: 32px; right: 10px; z-index: 1000;
    background: rgba(255,255,255,0.93); border: 1px solid #ddd;
    border-radius: 8px; padding: 8px 12px;
    font-family: system-ui, sans-serif; font-size: 11px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.12); pointer-events: none;
  ">
    <div style="font-weight:700; font-size:10px; text-transform:uppercase; color:#666; margin-bottom:5px;">HomeQuest Score</div>
    <div style="display:flex; align-items:center; gap:6px; margin-bottom:3px;">
      <div style="width:10px;height:10px;border-radius:50%;background:#16a34a;border:1.5px solid rgba(0,0,0,0.15);flex-shrink:0;"></div>
      <span style="color:#444">Excellent (75+)</span>
    </div>
    <div style="display:flex; align-items:center; gap:6px; margin-bottom:3px;">
      <div style="width:10px;height:10px;border-radius:50%;background:#d97706;border:1.5px solid rgba(0,0,0,0.15);flex-shrink:0;"></div>
      <span style="color:#444">Good (50–74)</span>
    </div>
    <div style="display:flex; align-items:center; gap:6px;">
      <div style="width:10px;height:10px;border-radius:50%;background:#dc2626;border:1.5px solid rgba(0,0,0,0.15);flex-shrink:0;"></div>
      <span style="color:#444">Fair (&lt;50)</span>
    </div>
  </div>
`;

export default function MapView({ listings, onSelect, selectedId }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const leafletMapRef = useRef<any>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    import('leaflet').then((L) => {
      // Inject Leaflet CSS once
      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      const withCoords = listings.filter((l) => l.lat != null && l.lng != null);
      if (!containerRef.current) return;

      // Fallback center if no coords
      const fallbackCenter: [number, number] = [27.9944, -81.7603];
      let initCenter = fallbackCenter;
      let initZoom = 7;

      if (withCoords.length > 0) {
        const lats = withCoords.map((l) => l.lat!);
        const lngs = withCoords.map((l) => l.lng!);
        initCenter = [
          (Math.min(...lats) + Math.max(...lats)) / 2,
          (Math.min(...lngs) + Math.max(...lngs)) / 2,
        ];
        initZoom = 11;
      }

      const map = L.map(containerRef.current, { zoomControl: true }).setView(initCenter, initZoom);
      leafletMapRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      // Legend
      const LegendControl = L.Control.extend({
        onAdd() {
          const div = L.DomUtil.create('div');
          div.innerHTML = LEGEND_HTML;
          return div;
        },
      });
      new LegendControl({ position: 'bottomright' }).addTo(map);

      for (const listing of withCoords) {
        const score = computeWifeScore(listing);
        const color = scoreColor(score);
        const label = scoreLabel(score);
        const isSelected = listing.id === selectedId;
        const size = isSelected ? 16 : 11;

        const icon = L.divIcon({
          className: '',
          html: `<div style="
            width: ${size}px; height: ${size}px;
            background: ${color};
            border: ${isSelected ? '2.5px solid #fff' : '1.5px solid rgba(255,255,255,0.75)'};
            border-radius: 50%;
            box-shadow: 0 1px 5px rgba(0,0,0,0.35);
            cursor: pointer;
            transition: transform 0.15s;
          "></div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });

        const marker = L.marker([listing.lat!, listing.lng!], { icon });

        marker.bindPopup(
          L.popup({ offset: [0, -size / 2], maxWidth: 230 }).setContent(`
            <div style="font-family: system-ui, sans-serif; font-size: 12px; line-height: 1.5; padding: 2px;">
              <div style="font-weight: 700; font-size: 13px; margin-bottom: 2px;">${formatPrice(listing.price)}</div>
              <div style="color: #555; margin-bottom: 5px; font-size: 11px;">${listing.address}, ${listing.city}</div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                <span style="color: #666;">${listing.beds}bd · ${listing.baths}ba${listing.sqft ? ` · ${listing.sqft.toLocaleString()} sqft` : ''}</span>
                <span style="font-weight:700; color:${color}; background:${color}22; padding:1px 7px; border-radius:99px; font-size:11px;">★ ${score}</span>
              </div>
              <div style="font-size:11px; color:#888; margin-bottom:6px;">
                ${listing.beachDistanceMiles < 99 ? `🏖️ ${listing.beachDistanceMiles.toFixed(1)} mi to beach · ` : ''}${label}
              </div>
              <button
                onclick="(function(){var e=document.createEvent('CustomEvent');e.initCustomEvent('hq-select-listing',true,true,'${listing.id}');document.dispatchEvent(e);})()"
                style="width:100%;padding:5px 0;background:${color};color:#fff;border:none;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;"
              >View Details →</button>
            </div>
          `),
        );

        marker.on('click', () => onSelect(listing));
        marker.addTo(map);
      }

      // Fit bounds if we have multiple markers
      if (withCoords.length > 1) {
        const bounds = L.latLngBounds(withCoords.map((l) => [l.lat!, l.lng!]));
        map.fitBounds(bounds, { padding: [48, 48] });
      }

      // Listen for popup button clicks
      const handleSelectEvent = (e: Event) => {
        const id = (e as CustomEvent).detail as string;
        const found = listings.find((l) => l.id === id);
        if (found) onSelect(found);
      };
      document.addEventListener('hq-select-listing', handleSelectEvent);

      return () => {
        document.removeEventListener('hq-select-listing', handleSelectEvent);
      };
    });

    return () => {
      leafletMapRef.current?.remove();
      leafletMapRef.current = null;
    };
  }, [listings, selectedId, onSelect]);

  const geoCount = listings.filter((l) => l.lat != null).length;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div
        ref={containerRef}
        style={{ width: '100%', height: '100%', minHeight: 480, background: '#e8e8e8' }}
      />
      {geoCount === 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: 8,
            background: 'var(--bg-elevated)',
            color: 'var(--text-muted)',
            fontSize: '0.875rem',
            pointerEvents: 'none',
          }}
        >
          <span style={{ fontSize: 32 }}>📍</span>
          <span>No listings with coordinates yet.</span>
          <span style={{ fontSize: '0.75rem' }}>Run a search to populate location data.</span>
        </div>
      )}
    </div>
  );
}
