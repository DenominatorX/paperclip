'use client';

// MapView — Leaflet map with listing pins color-coded by HomeQuest score
// Dynamically imported to avoid SSR issues with Leaflet.

import { useEffect, useRef } from 'react';
import type { Listing } from './types';

interface MapViewProps {
  listings: Listing[];
  onSelect: (listing: Listing) => void;
  selectedId: string | null;
}

/** Score → hue: green (120) → yellow (60) → red (0) */
function scoreColor(score: number | null | undefined): string {
  const s = score ?? 50;
  const hue = Math.round((s / 100) * 120);
  return `hsl(${hue}, 80%, 42%)`;
}

function formatPrice(p: number): string {
  if (p >= 1_000_000) return `$${(p / 1_000_000).toFixed(1)}M`;
  return `$${Math.round(p / 1000)}K`;
}

export default function MapView({ listings, onSelect, selectedId }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const leafletMapRef = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current) return;
    if (leafletMapRef.current) {
      // Map already initialized — remove old map and re-init
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    // Dynamic import so Leaflet only runs client-side
    import('leaflet').then((L) => {
      // Fix Leaflet's default icon path issue with Next.js bundling
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });

      const withCoords = listings.filter((l) => l.lat != null && l.lng != null);
      if (withCoords.length === 0) return;

      const lats = withCoords.map((l) => l.lat!);
      const lngs = withCoords.map((l) => l.lng!);
      const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
      const centerLng = (Math.min(...lngs) + Math.max(...lngs)) / 2;

      const map = L.map(mapRef.current!, { zoomControl: true }).setView([centerLat, centerLng], 11);
      leafletMapRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      for (const listing of withCoords) {
        const color = scoreColor(listing.walkScore);
        const isSelected = listing.id === selectedId;
        const size = isSelected ? 14 : 10;

        const icon = L.divIcon({
          className: '',
          html: `<div style="
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            border: ${isSelected ? '2.5px solid #fff' : '1.5px solid rgba(255,255,255,0.7)'};
            border-radius: 50%;
            box-shadow: 0 1px 4px rgba(0,0,0,0.35);
            cursor: pointer;
          "></div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });

        const marker = L.marker([listing.lat!, listing.lng!], { icon });

        const popup = L.popup({ offset: [0, -size / 2], maxWidth: 220 }).setContent(`
          <div style="font-family: system-ui, sans-serif; font-size: 12px; line-height: 1.5;">
            <div style="font-weight: 700; margin-bottom: 2px;">${formatPrice(listing.price)}</div>
            <div style="color: #555; margin-bottom: 4px;">${listing.address}, ${listing.city}</div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <span>${listing.beds}bd / ${listing.baths}ba</span>
              ${listing.sqft ? `<span>${listing.sqft.toLocaleString()} sqft</span>` : ''}
              ${listing.beachDistanceMiles < 10 ? `<span>🏖️ ${listing.beachDistanceMiles}mi</span>` : ''}
            </div>
          </div>
        `);

        marker.bindPopup(popup);
        marker.on('click', () => onSelect(listing));
        marker.addTo(map);
      }

      // Fit bounds to all markers
      if (withCoords.length > 1) {
        const bounds = L.latLngBounds(withCoords.map((l) => [l.lat!, l.lng!]));
        map.fitBounds(bounds, { padding: [40, 40] });
      }
    });

    return () => {
      leafletMapRef.current?.remove();
      leafletMapRef.current = null;
    };
    // Re-render when listings or selectedId change
  }, [listings, selectedId, onSelect]);

  return (
    <div
      ref={mapRef}
      style={{
        width: '100%',
        height: '100%',
        minHeight: 400,
        background: 'var(--bg-elevated)',
        borderRadius: 0,
      }}
    />
  );
}
