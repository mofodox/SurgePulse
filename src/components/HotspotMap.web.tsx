import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type * as LeafletNS from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { SINGAPORE_HOTSPOTS } from '../constants/singaporeHotspots';
import { COLORS, LEVEL_META } from '../constants/theme';
import { Coordinates, EnrichedHotspot } from '../types/crowd';

export interface HotspotMapProps {
  hotspots: EnrichedHotspot[];
  taxis: Coordinates[];
  userLocation: Coordinates;
  selectedHotspotId: string | null;
  onSelectHotspot: (id: string) => void;
  onMapInteract?: () => void;
  showTaxis: boolean;
}

const SG_INITIAL_CENTER: [number, number] = [1.335, 103.855];
const SG_INITIAL_ZOOM = 12;

const CUSTOM_CSS = `
.sp-leaflet-container {
  background: #090D16 !important;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  touch-action: none;
}
.sp-leaflet-container .leaflet-control-attribution {
  background: rgba(9, 13, 22, 0.72) !important;
  color: #64748B !important;
  font-size: 9px !important;
  padding: 2px 6px !important;
}
.sp-leaflet-container .leaflet-control-attribution a {
  color: #94A3B8 !important;
}
.sp-pin-icon {
  background: transparent !important;
  border: none !important;
}
.sp-pin-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 9px;
  border-radius: 999px;
  border: 1.8px solid;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.52);
  transform: translate(-50%, -50%);
  transition: transform 0.14s ease, box-shadow 0.14s ease;
  user-select: none;
}
.sp-pin-pill:hover {
  transform: translate(-50%, -50%) scale(1.08);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.7);
}
.sp-pin-pill.sp-pin-selected {
  transform: translate(-50%, -50%) scale(1.14);
}
.sp-pin-pill.sp-pin-compact {
  padding: 5px 7px;
  gap: 3px;
}
.sp-pin-score {
  font-size: 12px;
  font-weight: 900;
  line-height: 1;
}
.sp-pin-label {
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  max-width: 96px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sp-pin-rain {
  font-size: 10px;
  line-height: 1;
}
.sp-driver-dot {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.28);
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translate(-50%, -50%);
  animation: sp-pulse 2s infinite;
}
.sp-driver-dot-inner {
  width: 11px;
  height: 11px;
  border-radius: 999px;
  background: #38BDF8;
  border: 2px solid #FFFFFF;
}
@keyframes sp-pulse {
  0% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.55); }
  70% { box-shadow: 0 0 0 12px rgba(56, 189, 248, 0); }
  100% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0); }
}
`;

function injectMapStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('surgepulse-leaflet-css')) return;
  const style = document.createElement('style');
  style.id = 'surgepulse-leaflet-css';
  style.textContent = CUSTOM_CSS;
  document.head.appendChild(style);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function HotspotMap({
  hotspots,
  taxis,
  userLocation,
  selectedHotspotId,
  onSelectHotspot,
  onMapInteract,
  showTaxis,
}: HotspotMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const leafletRef = useRef<typeof LeafletNS | null>(null);
  const mapRef = useRef<LeafletNS.Map | null>(null);
  const canvasRendererRef = useRef<LeafletNS.Canvas | null>(null);
  const heatLayerRef = useRef<LeafletNS.LayerGroup | null>(null);
  const taxiLayerRef = useRef<LeafletNS.LayerGroup | null>(null);
  const driverLayerRef = useRef<LeafletNS.LayerGroup | null>(null);
  const markerLayerRef = useRef<LeafletNS.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelectHotspot);
  const onMapInteractRef = useRef(onMapInteract);
  const didInitialFocusRef = useRef(false);
  const [mapReady, setMapReady] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(SG_INITIAL_ZOOM);

  useEffect(() => {
    onSelectRef.current = onSelectHotspot;
  }, [onSelectHotspot]);

  useEffect(() => {
    onMapInteractRef.current = onMapInteract;
  }, [onMapInteract]);

  // Initialize Leaflet map once on client
  useEffect(() => {
    if (typeof window === 'undefined') return;
    injectMapStyles();
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    let disposed = false;
    let resizeObserver: ResizeObserver | null = null;
    let initTimer: ReturnType<typeof setTimeout> | null = null;

    (async () => {
      const leafletMod = await import('leaflet');
      const L = (leafletMod.default ?? leafletMod) as typeof LeafletNS;
      if (disposed || !containerRef.current || mapRef.current) return;

      leafletRef.current = L;
      const canvasRenderer = L.canvas({ padding: 0.5 });
      canvasRendererRef.current = canvasRenderer;

      const map = L.map(containerRef.current, {
        center: SG_INITIAL_CENTER,
        zoom: SG_INITIAL_ZOOM,
        minZoom: 10,
        maxZoom: 18,
        zoomControl: false,
        preferCanvas: true,
        inertia: true,
        inertiaDeceleration: 2800,
        worldCopyJump: false,
      });

      // Official Singapore SLA OneMap Night dark street tiles (free, no API key, detailed SG roads/MRTs)
      L.tileLayer('https://www.onemap.gov.sg/maps/tiles/Night/{z}/{x}/{y}.png', {
        minZoom: 11,
        maxZoom: 19,
        detectRetina: true,
        attribution:
          '<a href="https://www.onemap.gov.sg/" target="_blank">OneMap</a> &copy; SLA',
      }).addTo(map);

      heatLayerRef.current = L.layerGroup().addTo(map);
      taxiLayerRef.current = L.layerGroup().addTo(map);
      driverLayerRef.current = L.layerGroup().addTo(map);
      markerLayerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      map.on('zoomend', () => {
        setZoomLevel(map.getZoom());
      });
      map.on('dragstart', () => {
        onMapInteractRef.current?.();
      });
      setMapReady(true);

      // Keep tiles sharp on container resize or tab switch
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          map.invalidateSize({ animate: false });
        });
        resizeObserver.observe(containerRef.current);
      }

      initTimer = setTimeout(() => {
        map.invalidateSize({ animate: false });
      }, 150);
    })();

    return () => {
      disposed = true;
      if (initTimer) clearTimeout(initTimer);
      resizeObserver?.disconnect();
      if (mapRef.current) {
        mapRef.current.remove();
      }
      mapRef.current = null;
      heatLayerRef.current = null;
      taxiLayerRef.current = null;
      driverLayerRef.current = null;
      markerLayerRef.current = null;
    };
  }, []);

  // Update hotspot heat circles & interactive pins
  useEffect(() => {
    const L = leafletRef.current;
    const heatLayer = heatLayerRef.current;
    const markerLayer = markerLayerRef.current;
    const renderer = canvasRendererRef.current;
    if (!mapReady || !L || !heatLayer || !markerLayer || !renderer) return;

    heatLayer.clearLayers();
    markerLayer.clearLayers();

    for (const spot of hotspots) {
      const meta = LEVEL_META[spot.level];
      const isSelected = spot.id === selectedHotspotId;
      const radius =
        spot.level === 'surge'
          ? 950
          : spot.level === 'high'
            ? 760
            : spot.level === 'moderate'
              ? 560
              : 420;

      // True geographic radius circle (in meters)
      L.circle([spot.latitude, spot.longitude], {
        renderer,
        radius: isSelected ? radius * 1.18 : radius,
        color: isSelected ? '#FFFFFF' : meta.color,
        weight: isSelected ? 2 : 1,
        fillColor: meta.color,
        fillOpacity: spot.level === 'surge' ? 0.2 : 0.14,
        interactive: false,
      }).addTo(heatLayer);

      // Custom interactive pill marker (compact score-only at wide island zoom to avoid clutter across 46 spots)
      const showLabel = isSelected || zoomLevel >= 13 || spot.level === 'surge';
      const bg = isSelected ? meta.color : 'rgba(13, 21, 38, 0.94)';
      const border = isSelected ? '#FFFFFF' : meta.color;
      const scoreColor = isSelected ? '#090D16' : meta.color;
      const labelColor = isSelected ? '#090D16' : COLORS.text;
      const labelHtml = showLabel
        ? `<span class="sp-pin-label" style="color:${labelColor};">${escapeHtml(spot.shortName)}</span>`
        : '';
      const rainHtml = spot.isRainy ? '<span class="sp-pin-rain">🌧</span>' : '';

      const icon = L.divIcon({
        className: 'sp-pin-icon',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
        html: `<div class="sp-pin-pill ${isSelected ? 'sp-pin-selected' : ''} ${!showLabel ? 'sp-pin-compact' : ''}" style="background:${bg};border-color:${border};">
          <span class="sp-pin-score" style="color:${scoreColor};">${spot.score}</span>
          ${labelHtml}
          ${rainHtml}
        </div>`,
      });

      const marker = L.marker([spot.latitude, spot.longitude], {
        icon,
        zIndexOffset: isSelected ? 1000 : spot.level === 'surge' ? 400 : 100,
      });
      marker.on('click', () => {
        onSelectRef.current(spot.id);
      });
      marker.addTo(markerLayer);
    }
  }, [mapReady, hotspots, selectedHotspotId, zoomLevel]);

  // Update sampled live empty taxi dots on Canvas layer (60fps)
  useEffect(() => {
    const L = leafletRef.current;
    const taxiLayer = taxiLayerRef.current;
    const renderer = canvasRendererRef.current;
    if (!mapReady || !L || !taxiLayer || !renderer) return;

    taxiLayer.clearLayers();
    if (!showTaxis || taxis.length === 0) return;

    const maxDots = 300;
    const step = Math.max(1, Math.floor(taxis.length / maxDots));

    for (let i = 0; i < taxis.length; i += step) {
      const t = taxis[i];
      L.circleMarker([t.latitude, t.longitude], {
        renderer,
        radius: 3.2,
        stroke: false,
        fillColor: '#FACC15',
        fillOpacity: 0.78,
        interactive: false,
      }).addTo(taxiLayer);
    }
  }, [mapReady, taxis, showTaxis]);

  // Update driver GPS / base marker
  useEffect(() => {
    const L = leafletRef.current;
    const driverLayer = driverLayerRef.current;
    if (!mapReady || !L || !driverLayer) return;

    driverLayer.clearLayers();
    const driverIcon = L.divIcon({
      className: 'sp-pin-icon',
      iconSize: [0, 0],
      iconAnchor: [0, 0],
      html: '<div class="sp-driver-dot"><div class="sp-driver-dot-inner"></div></div>',
    });

    const driverMarker = L.marker([userLocation.latitude, userLocation.longitude], {
      icon: driverIcon,
      interactive: true,
      zIndexOffset: 800,
    });
    driverMarker.on('click', () => {
      onMapInteractRef.current?.();
      mapRef.current?.flyTo([userLocation.latitude, userLocation.longitude], 14, {
        duration: 0.5,
      });
    });
    driverMarker.addTo(driverLayer);
  }, [mapReady, userLocation]);

  // Smoothly pan to selected hotspot when user selects a different spot
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedHotspotId) return;

    // Skip abrupt jump on very first mount so user sees Singapore overview first
    if (!didInitialFocusRef.current) {
      didInitialFocusRef.current = true;
      return;
    }

    const spot = SINGAPORE_HOTSPOTS.find((h) => h.id === selectedHotspotId);
    if (spot) {
      const targetZoom = Math.max(map.getZoom(), 13);
      map.flyTo([spot.latitude, spot.longitude], targetZoom, {
        duration: 0.5,
      });
    }
  }, [selectedHotspotId]);

  const handleZoomIn = () => {
    mapRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapRef.current?.zoomOut();
  };

  const handleRecenterIsland = () => {
    onMapInteractRef.current?.();
    mapRef.current?.flyTo(SG_INITIAL_CENTER, 11, { duration: 0.55 });
  };

  const handleFocusDriver = () => {
    onMapInteractRef.current?.();
    mapRef.current?.flyTo([userLocation.latitude, userLocation.longitude], 14, {
      duration: 0.55,
    });
  };

  return (
    <View style={styles.container}>
      <div
        ref={containerRef}
        className="sp-leaflet-container"
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          zIndex: 1,
        }}
      />

      {/* Floating Map Controls (Zoom +, -, My Location, Full SG) */}
      <View style={styles.controls}>
        <Pressable
          onPress={handleZoomIn}
          style={styles.controlBtn}
          accessibilityLabel="Zoom in"
        >
          <Ionicons name="add" size={18} color={COLORS.text} />
        </Pressable>
        <Pressable
          onPress={handleZoomOut}
          style={styles.controlBtn}
          accessibilityLabel="Zoom out"
        >
          <Ionicons name="remove" size={18} color={COLORS.text} />
        </Pressable>
        <Pressable
          onPress={handleFocusDriver}
          style={styles.controlBtn}
          accessibilityLabel="Center on my location"
        >
          <Ionicons name="locate" size={17} color={COLORS.accent} />
        </Pressable>
        <Pressable
          onPress={handleRecenterIsland}
          style={styles.controlBtn}
          accessibilityLabel="Show full Singapore"
        >
          <Ionicons name="globe-outline" size={17} color={COLORS.text} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    position: 'relative',
    overflow: 'hidden',
  },
  controls: {
    position: 'absolute',
    right: 12,
    top: 12,
    gap: 6,
    zIndex: 500,
  },
  controlBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(17, 24, 39, 0.92)',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 6,
  },
});
