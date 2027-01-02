import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DraggableHotspotSheet } from '../../components/DraggableHotspotSheet';
import { HotspotMap } from '../../components/HotspotMap';
import { COLORS, LEVEL_META } from '../../constants/theme';
import { TOUR_IDS } from '../../constants/tours';
import { useCrowd } from '../../context/CrowdContext';
import { useSpotlightTarget, useTabTour } from '../../hooks/useTabTour';
import { formatLastUpdated } from '../../services/crowdEngine';
import logoSource from '../../../assets/logo-gradient-compressed.png';

export default function RadarMapScreen() {
  const {
    hotspots,
    taxis,
    userLocation,
    selectedHotspotId,
    setSelectedHotspotId,
    apiStatus,
    settings,
    isRefreshing,
    refreshData,
  } = useCrowd();

  const [showTaxis, setShowTaxis] = useState(true);
  const [isSheetHidden, setIsSheetHidden] = useState(false);
  const [prevSelectedId, setPrevSelectedId] = useState(selectedHotspotId);

  if (selectedHotspotId !== prevSelectedId) {
    setPrevSelectedId(selectedHotspotId);
    if (isSheetHidden) {
      setIsSheetHidden(false);
    }
  }

  const handleSelectHotspot = (id: string) => {
    setSelectedHotspotId(id);
    setIsSheetHidden(false);
  };

  const topSpotsRef = useSpotlightTarget('radar-top-spots');
  const taxiToggleRef = useSpotlightTarget('radar-taxi-toggle');

  useTabTour(TOUR_IDS.radar, true);

  const selectedHotspot = useMemo(
    () => hotspots.find((h) => h.id === selectedHotspotId) ?? hotspots[0],
    [hotspots, selectedHotspotId]
  );

  const surgeCount = useMemo(
    () => hotspots.filter((h) => h.level === 'surge').length,
    [hotspots]
  );
  const rainCount = useMemo(
    () => hotspots.filter((h) => h.isRainy).length,
    [hotspots]
  );

  const isAnyLive = apiStatus.taxiApi === 'live' || apiStatus.weatherApi === 'live';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Top Cockpit Header */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Image
              source={logoSource}
              style={styles.logoImage}
              resizeMode="contain"
              accessibilityLabel="SurgePulse logo"
            />
          </View>
          <View style={styles.brandCol}>
            <View style={styles.titleRow}>
              <Text style={styles.appTitle}>
                Surge<Text style={styles.appTitleAccent}>Pulse</Text>
              </Text>
              <View
                style={[
                  styles.liveBadge,
                  {
                    backgroundColor: isAnyLive
                      ? 'rgba(16, 185, 129, 0.16)'
                      : 'rgba(250, 204, 21, 0.16)',
                    borderColor: isAnyLive ? COLORS.primary : COLORS.moderate,
                  },
                ]}
              >
                <View
                  style={[
                    styles.liveDot,
                    { backgroundColor: isAnyLive ? COLORS.primary : COLORS.moderate },
                  ]}
                />
                <Text
                  style={[
                    styles.liveText,
                    { color: isAnyLive ? COLORS.primary : COLORS.moderate },
                  ]}
                >
                  {isAnyLive ? 'LIVE SG' : 'DEMO'}
                </Text>
              </View>
            </View>
            <Text style={styles.subText} numberOfLines={1}>
              {surgeCount} surge • {rainCount} rainy •{' '}
              {isRefreshing
                ? 'Syncing...'
                : `Updated ${formatLastUpdated(apiStatus.lastUpdatedAt)}`}
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <View ref={taxiToggleRef} collapsable={false}>
            <Pressable
              onPress={() => setShowTaxis((v) => !v)}
              style={[
                styles.iconBtn,
                showTaxis && {
                  borderColor: COLORS.moderate,
                  backgroundColor: COLORS.moderateSoft,
                },
              ]}
              accessibilityLabel="Toggle nearby taxis"
            >
              <Ionicons
                name="car-sport-outline"
                size={18}
                color={showTaxis ? COLORS.moderate : COLORS.textSecondary}
              />
            </Pressable>
          </View>

          <Pressable
            onPress={refreshData}
            style={styles.iconBtn}
            accessibilityLabel="Refresh live crowd data"
          >
            {isRefreshing ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <Ionicons name="refresh" size={18} color={COLORS.text} />
            )}
          </Pressable>
        </View>
      </View>

      {/* Top 6 Hottest Spots Quick-Jump Strip */}
      <View ref={topSpotsRef} collapsable={false} style={styles.quickStripWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickStrip}
        >
          {hotspots.slice(0, 7).map((spot, idx) => {
            const meta = LEVEL_META[spot.level];
            const active = !isSheetHidden && spot.id === selectedHotspot?.id;
            return (
              <Pressable
                key={spot.id}
                onPress={() => handleSelectHotspot(spot.id)}
                style={[
                  styles.quickChip,
                  active && {
                    borderColor: meta.color,
                    backgroundColor: meta.softBg,
                  },
                ]}
              >
                <Text style={[styles.quickRank, { color: meta.color }]}>
                  #{idx + 1}
                </Text>
                <Text style={styles.quickName} numberOfLines={1}>
                  {spot.shortName}
                </Text>
                <Text style={[styles.quickScore, { color: meta.color }]}>
                  {spot.score}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Main Interactive Map Area */}
      <View style={styles.mapWrap}>
        <HotspotMap
          hotspots={hotspots}
          taxis={taxis}
          userLocation={userLocation}
          selectedHotspotId={isSheetHidden ? null : (selectedHotspot?.id ?? null)}
          onSelectHotspot={handleSelectHotspot}
          onMapInteract={() => setIsSheetHidden(true)}
          showTaxis={showTaxis}
        />

        {/* Legend Pill */}
        <View style={styles.legendBar} pointerEvents="none">
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.surge }]} />
            <Text style={styles.legendText}>Surge 82+</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.high }]} />
            <Text style={styles.legendText}>Busy</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: COLORS.moderate }]} />
            <Text style={styles.legendText}>Mod</Text>
          </View>
          {showTaxis && (
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  { backgroundColor: '#FACC15', width: 6, height: 6 },
                ]}
              />
              <Text style={styles.legendText}>Empty Taxis</Text>
            </View>
          )}
        </View>

        {/* Draggable Bottom Sheet (Hidden on map interaction, unhides when tapping a hotspot) */}
        {!isSheetHidden && selectedHotspot && (
          <DraggableHotspotSheet
            hotspot={selectedHotspot}
            preferredNavApp={settings.preferredNavApp}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  brandRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginRight: 8,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(16, 185, 129, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
  },
  logoImage: {
    width: 48,
    height: 48,
  },
  brandCol: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  appTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  appTitleAccent: {
    color: COLORS.primary,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 999,
    borderWidth: 1,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  subText: {
    color: COLORS.textSecondary,
    fontSize: 11.5,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickStripWrap: {
    backgroundColor: COLORS.bg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  quickStrip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 7,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickRank: {
    fontSize: 11,
    fontWeight: '900',
  },
  quickName: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
    maxWidth: 96,
  },
  quickScore: {
    fontSize: 11.5,
    fontWeight: '900',
  },
  mapWrap: {
    flex: 1,
    position: 'relative',
  },
  legendBar: {
    position: 'absolute',
    left: 12,
    top: 12,
    zIndex: 500,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(9, 13, 22, 0.85)',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    color: COLORS.textSecondary,
    fontSize: 10.5,
    fontWeight: '700',
  },
});
