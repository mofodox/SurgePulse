import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { SINGAPORE_HOTSPOTS } from '../constants/singaporeHotspots';
import { COLORS, LEVEL_META } from '../constants/theme';
import { Coordinates, EnrichedHotspot } from '../types/crowd';

interface WebViewHandle {
  injectJavaScript: (script: string) => void;
}

interface CleanWebViewProps {
  ref?: React.Ref<WebViewHandle>;
  originWhitelist?: string[];
  source: { html: string; baseUrl?: string };
  style?: ViewStyle;
  onMessage?: (event: WebViewMessageEvent) => void;
  javaScriptEnabled?: boolean;
  domStorageEnabled?: boolean;
  scrollEnabled?: boolean;
  bounces?: boolean;
  overScrollMode?: 'always' | 'content' | 'never';
  showsHorizontalScrollIndicator?: boolean;
  showsVerticalScrollIndicator?: boolean;
}

const NativeWebView = WebView as unknown as React.ComponentType<CleanWebViewProps>;

export interface HotspotMapProps {
  hotspots: EnrichedHotspot[];
  taxis: Coordinates[];
  userLocation: Coordinates;
  selectedHotspotId: string | null;
  onSelectHotspot: (id: string) => void;
  onMapInteract?: () => void;
  showTaxis: boolean;
}

const LEAFLET_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html, body, #map {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      background: #090D16;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .leaflet-control-attribution {
      background: rgba(9, 13, 22, 0.72) !important;
      color: #64748B !important;
      font-size: 9px !important;
      padding: 2px 6px !important;
    }
    .leaflet-control-attribution a { color: #94A3B8 !important; }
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
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55);
      transform: translate(-50%, -50%);
      user-select: none;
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
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    (function () {
      var SG_CENTER = [1.335, 103.855];
      var renderer = L.canvas({ padding: 0.5 });
      var map = L.map('map', {
        center: SG_CENTER,
        zoom: 12,
        minZoom: 10,
        maxZoom: 18,
        zoomControl: false,
        preferCanvas: true,
        inertia: true,
        inertiaDeceleration: 2800
      });

      L.tileLayer('https://www.onemap.gov.sg/maps/tiles/Night/{z}/{x}/{y}.png', {
        minZoom: 11,
        maxZoom: 19,
        detectRetina: true,
        attribution: 'OneMap &copy; SLA'
      }).addTo(map);

      var heatLayer = L.layerGroup().addTo(map);
      var taxiLayer = L.layerGroup().addTo(map);
      var driverLayer = L.layerGroup().addTo(map);
      var markerLayer = L.layerGroup().addTo(map);
      var lastData = null;

      function esc(str) {
        return String(str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      window.__spUpdate = function (data) {
        if (!data) return;
        lastData = data;
        var currentZoom = map.getZoom();

        // 1. Heat circles & interactive hotspot pins
        heatLayer.clearLayers();
        markerLayer.clearLayers();
        var hotspots = data.hotspots || [];
        for (var i = 0; i < hotspots.length; i++) {
          var spot = hotspots[i];
          var isSelected = spot.id === data.selectedHotspotId;
          var radius =
            spot.level === 'surge' ? 950 :
            spot.level === 'high' ? 760 :
            spot.level === 'moderate' ? 560 : 420;

          L.circle([spot.lat, spot.lng], {
            renderer: renderer,
            radius: isSelected ? radius * 1.18 : radius,
            color: isSelected ? '#FFFFFF' : spot.color,
            weight: isSelected ? 2 : 1,
            fillColor: spot.color,
            fillOpacity: spot.level === 'surge' ? 0.2 : 0.14,
            interactive: false
          }).addTo(heatLayer);

          var showLabel = isSelected || currentZoom >= 13 || spot.level === 'surge';
          var bg = isSelected ? spot.color : 'rgba(13, 21, 38, 0.94)';
          var border = isSelected ? '#FFFFFF' : spot.color;
          var scoreColor = isSelected ? '#090D16' : spot.color;
          var labelColor = isSelected ? '#090D16' : '#F8FAFC';
          var labelHtml = showLabel
            ? '<span class="sp-pin-label" style="color:' + labelColor + ';">' + esc(spot.shortName) + '</span>'
            : '';
          var rainHtml = spot.isRainy ? '<span class="sp-pin-rain">&#x1F327;</span>' : '';

          var icon = L.divIcon({
            className: 'sp-pin-icon',
            iconSize: [0, 0],
            iconAnchor: [0, 0],
            html:
              '<div class="sp-pin-pill ' + (isSelected ? 'sp-pin-selected' : '') +
              (!showLabel ? ' sp-pin-compact' : '') +
              '" style="background:' + bg + ';border-color:' + border + ';">' +
              '<span class="sp-pin-score" style="color:' + scoreColor + ';">' + spot.score + '</span>' +
              labelHtml +
              rainHtml + '</div>'
          });

          (function (spotId) {
            var m = L.marker([spot.lat, spot.lng], {
              icon: icon,
              zIndexOffset: isSelected ? 1000 : spot.level === 'surge' ? 400 : 100
            });
            m.on('click', function () {
              if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'select', id: spotId }));
              }
            });
            m.addTo(markerLayer);
          })(spot.id);
        }

        // 2. Live empty taxis (Canvas layer)
        taxiLayer.clearLayers();
        if (data.showTaxis && data.taxis && data.taxis.length) {
          for (var j = 0; j < data.taxis.length; j++) {
            var pair = data.taxis[j];
            L.circleMarker([pair[0], pair[1]], {
              renderer: renderer,
              radius: 3.2,
              stroke: false,
              fillColor: '#FACC15',
              fillOpacity: 0.78,
              interactive: false
            }).addTo(taxiLayer);
          }
        }

        // 3. Driver GPS / base marker
        driverLayer.clearLayers();
        if (data.userLocation) {
          var driverIcon = L.divIcon({
            className: 'sp-pin-icon',
            iconSize: [0, 0],
            iconAnchor: [0, 0],
            html: '<div class="sp-driver-dot"><div class="sp-driver-dot-inner"></div></div>'
          });
          var dm = L.marker([data.userLocation[0], data.userLocation[1]], {
            icon: driverIcon,
            interactive: true,
            zIndexOffset: 800
          });
          dm.on('click', function () {
            map.flyTo([data.userLocation[0], data.userLocation[1]], 14, { duration: 0.5 });
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'mapInteract' }));
            }
          });
          dm.addTo(driverLayer);
        }
      };

      map.on('dragstart', function () {
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'mapInteract' }));
        }
      });

      map.on('zoomend', function () {
        if (lastData) {
          window.__spUpdate(lastData);
        }
      });

      window.__spFlyTo = function (lat, lng, minZoom) {
        var targetZoom = Math.max(map.getZoom(), minZoom || 13);
        map.flyTo([lat, lng], targetZoom, { duration: 0.45 });
      };

      window.__spZoomIn = function () { map.zoomIn(); };
      window.__spZoomOut = function () { map.zoomOut(); };
      window.__spRecenter = function () { map.flyTo(SG_CENTER, 11, { duration: 0.5 }); };
      window.__spFocusDriver = function (lat, lng) { map.flyTo([lat, lng], 14, { duration: 0.5 }); };

      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ready' }));
      }
    })();
  </script>
</body>
</html>`;

export function HotspotMap({
  hotspots,
  taxis,
  userLocation,
  selectedHotspotId,
  onSelectHotspot,
  onMapInteract,
  showTaxis,
}: HotspotMapProps) {
  const webViewRef = useRef<WebViewHandle | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const didInitialFocusRef = useRef(false);

  // Evenly sample up to 300 taxis across all of Singapore for crisp 60fps Canvas rendering
  const sampledTaxis = useMemo<[number, number][]>(() => {
    if (!showTaxis || taxis.length === 0) return [];
    const maxDots = 300;
    const step = Math.max(1, Math.floor(taxis.length / maxDots));
    const list: [number, number][] = [];
    for (let i = 0; i < taxis.length; i += step) {
      list.push([taxis[i].latitude, taxis[i].longitude]);
    }
    return list;
  }, [taxis, showTaxis]);

  const payloadJson = useMemo(() => {
    const compactHotspots = hotspots.map((spot) => ({
      id: spot.id,
      shortName: spot.shortName,
      lat: spot.latitude,
      lng: spot.longitude,
      score: spot.score,
      level: spot.level,
      color: LEVEL_META[spot.level].color,
      isRainy: spot.isRainy,
    }));

    return JSON.stringify({
      hotspots: compactHotspots,
      taxis: sampledTaxis,
      showTaxis,
      userLocation: [userLocation.latitude, userLocation.longitude],
      selectedHotspotId,
    });
  }, [hotspots, sampledTaxis, showTaxis, userLocation, selectedHotspotId]);

  const pushStateToMap = useCallback(() => {
    if (!webViewRef.current) return;
    webViewRef.current.injectJavaScript(
      `window.__spUpdate && window.__spUpdate(${payloadJson}); true;`
    );
  }, [payloadJson]);

  useEffect(() => {
    if (mapReady) {
      pushStateToMap();
    }
  }, [mapReady, pushStateToMap]);

  // Smoothly pan to selected hotspot when user changes selection
  useEffect(() => {
    if (!mapReady || !selectedHotspotId || !webViewRef.current) return;
    if (!didInitialFocusRef.current) {
      didInitialFocusRef.current = true;
      return;
    }
    const spot = SINGAPORE_HOTSPOTS.find((h) => h.id === selectedHotspotId);
    if (spot) {
      webViewRef.current.injectJavaScript(
        `window.__spFlyTo && window.__spFlyTo(${spot.latitude}, ${spot.longitude}, 13); true;`
      );
    }
  }, [mapReady, selectedHotspotId]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data) as {
        type?: string;
        id?: string;
      };
      if (msg.type === 'ready') {
        setMapReady(true);
      } else if (msg.type === 'select' && msg.id) {
        onSelectHotspot(msg.id);
      } else if (msg.type === 'mapInteract') {
        onMapInteract?.();
      }
    } catch {
      // Ignore malformed messages
    }
  };

  const handleZoomIn = () => {
    webViewRef.current?.injectJavaScript('window.__spZoomIn && window.__spZoomIn(); true;');
  };

  const handleZoomOut = () => {
    webViewRef.current?.injectJavaScript('window.__spZoomOut && window.__spZoomOut(); true;');
  };

  const handleFocusDriver = () => {
    onMapInteract?.();
    webViewRef.current?.injectJavaScript(
      `window.__spFocusDriver && window.__spFocusDriver(${userLocation.latitude}, ${userLocation.longitude}); true;`
    );
  };

  const handleRecenterIsland = () => {
    onMapInteract?.();
    webViewRef.current?.injectJavaScript('window.__spRecenter && window.__spRecenter(); true;');
  };

  return (
    <View style={styles.container}>
      <NativeWebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html: LEAFLET_HTML, baseUrl: 'https://www.onemap.gov.sg' }}
        style={styles.webview}
        onMessage={handleMessage}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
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
  },
  webview: {
    flex: 1,
    backgroundColor: COLORS.bg,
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
    elevation: 4,
  },
});
