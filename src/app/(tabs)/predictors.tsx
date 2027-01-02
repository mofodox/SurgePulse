import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { TabSkeleton } from '../../components/TabSkeleton';
import { COLORS } from '../../constants/theme';
import { TOUR_IDS } from '../../constants/tours';
import { useCrowd } from '../../context/CrowdContext';
import { useSpotlightTarget, useTabTour } from '../../hooks/useTabTour';
import { haversineKm } from '../../services/crowdEngine';
import { navigateToSpot } from '../../services/navigation';

function getIncidentStyle(type: string): {
  color: string;
  softBg: string;
  icon: keyof typeof Ionicons.glyphMap;
  priority: number;
} {
  const lower = type.toLowerCase();
  if (lower.includes('accident') || lower.includes('road block') || lower.includes('heavy')) {
    return {
      color: COLORS.surge,
      softBg: COLORS.surgeSoft,
      icon: 'warning',
      priority: 1,
    };
  }
  if (lower.includes('breakdown') || lower.includes('obstacle') || lower.includes('unattended')) {
    return {
      color: COLORS.high,
      softBg: COLORS.highSoft,
      icon: 'car-outline',
      priority: 2,
    };
  }
  return {
    color: COLORS.moderate,
    softBg: COLORS.moderateSoft,
    icon: 'construct-outline',
    priority: 3,
  };
}

function formatCountdown(minutes: number): string {
  if (minutes < 60) return `in ${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem > 0 ? `in ${hrs}h ${rem}m` : `in ${hrs}h`;
}

export default function PredictorsScreen() {
  const {
    hotspots,
    weatherForecasts,
    trafficIncidents,
    events,
    apiStatus,
    settings,
    userLocation,
    isRefreshing,
    refreshData,
  } = useCrowd();

  const [showAllWindows, setShowAllWindows] = useState(false);
  const [showAllIncidents, setShowAllIncidents] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(timer);
  }, []);

  const isLoading = !ready || (isRefreshing && apiStatus.lastUpdatedAt === null);

  const rainRef = useSpotlightTarget('predictors-rain', {
    enabled: !isLoading,
  });
  const windowsRef = useSpotlightTarget('predictors-windows', {
    enabled: !isLoading,
  });
  const trafficRef = useSpotlightTarget('predictors-traffic', {
    enabled: !isLoading,
  });

  useTabTour(TOUR_IDS.predictors, !isLoading);

  const rainyAreas = useMemo(
    () =>
      weatherForecasts
        .filter((w) => w.isRainy)
        .sort((a, b) => Number(b.isHeavyRain) - Number(a.isHeavyRain)),
    [weatherForecasts]
  );

  const sortedIncidents = useMemo(() => {
    return trafficIncidents
      .map((inc) => ({
        ...inc,
        distanceKm: Number(haversineKm(userLocation, inc).toFixed(1)),
        meta: getIncidentStyle(inc.type),
      }))
      .sort((a, b) => {
        if (a.meta.priority !== b.meta.priority) {
          return a.meta.priority - b.meta.priority;
        }
        return a.distanceKm - b.distanceKm;
      });
  }, [trafficIncidents, userLocation]);

  const hotspotById = useMemo(() => {
    const map: Record<string, (typeof hotspots)[number]> = {};
    for (const h of hotspots) {
      map[h.id] = h;
    }
    return map;
  }, [hotspots]);

  const categoryIcon = (cat: string): keyof typeof Ionicons.glyphMap => {
    switch (cat) {
      case 'show':
        return 'sparkles';
      case 'flight_wave':
        return 'airplane';
      case 'rush':
        return 'briefcase';
      case 'nightlife':
        return 'wine';
      case 'supper':
        return 'restaurant';
      case 'attraction':
        return 'paw';
      default:
        return 'time';
    }
  };

  if (isLoading) {
    return <TabSkeleton variant="predictors" />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Surge Predictors</Text>
          <Text style={styles.subtitle}>
            Live NEA rain, SG daily crowd windows & LTA road alerts
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refreshData}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Section 1: Live NEA Rain Surge Zones */}
        <View style={styles.section}>
          <View ref={rainRef} collapsable={false} style={styles.sectionHead}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="rainy" size={18} color={COLORS.rain} />
              <Text style={styles.sectionTitle}>NEA 2-Hr Rain Surge Zones</Text>
            </View>
            <Text style={styles.metaTag}>
              {apiStatus.weatherValidPeriod ?? 'Live Feed'}
            </Text>
          </View>

          {rainyAreas.length === 0 ? (
            <View style={styles.calmCard}>
              <Ionicons name="sunny-outline" size={20} color={COLORS.moderate} />
              <Text style={styles.calmText}>
                Skies are clear across Singapore right now — watch live road alerts & upcoming crowd windows below.
              </Text>
            </View>
          ) : (
            <View style={styles.rainGrid}>
              {rainyAreas.slice(0, 8).map((area) => {
                const matchingSpot = hotspots.find(
                  (h) => h.neaArea.toLowerCase() === area.area.toLowerCase()
                );
                return (
                  <Pressable
                    key={area.area}
                    onPress={() => {
                      if (matchingSpot) {
                        navigateToSpot(
                          matchingSpot.latitude,
                          matchingSpot.longitude,
                          matchingSpot.name,
                          settings.preferredNavApp
                        );
                      }
                    }}
                    style={[
                      styles.rainCard,
                      area.isHeavyRain && {
                        borderColor: COLORS.rain,
                        backgroundColor: 'rgba(96, 165, 250, 0.14)',
                      },
                    ]}
                  >
                    <View style={styles.rainCardTop}>
                      <Text style={styles.rainArea} numberOfLines={1}>
                        {area.area}
                      </Text>
                      <Ionicons
                        name={area.isHeavyRain ? 'thunderstorm' : 'rainy'}
                        size={15}
                        color={COLORS.rain}
                      />
                    </View>
                    <Text style={styles.rainDesc} numberOfLines={1}>
                      {area.forecast}
                    </Text>
                    <Text style={styles.rainBoost}>
                      {area.isHeavyRain ? '+20 Surge Boost' : '+12 Rain Lift'}
                      {matchingSpot ? ` • Go →` : ''}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* Section 2: Clock-Accurate Singapore Daily Crowd Windows */}
        <View style={styles.section}>
          <View ref={windowsRef} collapsable={false} style={styles.sectionHead}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="time" size={18} color={COLORS.high} />
              <Text style={styles.sectionTitle}>SG Daily Crowd Windows</Text>
            </View>
            <Text style={styles.metaTag}>Active & next 4 hrs (SGT)</Text>
          </View>

          {events.length === 0 ? (
            <View style={styles.calmCard}>
              <Ionicons name="moon-outline" size={20} color={COLORS.accent} />
              <Text style={styles.calmText}>
                Quiet off-peak window right now — check Changi Airport & 24h supper hotspots on the Radar Map.
              </Text>
            </View>
          ) : (
            <View style={styles.cardStack}>
              {(showAllWindows ? events : events.slice(0, 2)).map((evt) => {
                const spot = hotspotById[evt.hotspotId];
                return (
                  <View
                    key={evt.id}
                    style={[
                      styles.eventCard,
                      evt.isActiveNow && {
                        borderColor: 'rgba(16, 185, 129, 0.55)',
                      },
                    ]}
                  >
                    <View style={styles.eventTop}>
                      <View
                        style={[
                          styles.eventIconBox,
                          evt.isActiveNow && {
                            backgroundColor: 'rgba(16, 185, 129, 0.18)',
                          },
                        ]}
                      >
                        <Ionicons
                          name={categoryIcon(evt.category)}
                          size={18}
                          color={evt.isActiveNow ? COLORS.primary : COLORS.high}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.eventTitle}>{evt.title}</Text>
                        <Text style={styles.eventVenue}>
                          {evt.venue} • {evt.timeWindowLabel}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.countdownBadge,
                          evt.isActiveNow && {
                            backgroundColor: 'rgba(16, 185, 129, 0.18)',
                            borderColor: 'rgba(16, 185, 129, 0.55)',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.countdownText,
                            evt.isActiveNow && { color: COLORS.primary },
                          ]}
                        >
                          {evt.isActiveNow
                            ? 'ACTIVE'
                            : formatCountdown(evt.minutesToPeak)}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.eventTip}>💡 {evt.tip}</Text>

                    <View style={styles.eventFoot}>
                      <View style={styles.surgeChip}>
                        <Text style={styles.surgeChipText}>
                          Est. Surge: {evt.surgeEstimate}
                        </Text>
                      </View>
                      {spot && (
                        <Pressable
                          onPress={() =>
                            navigateToSpot(
                              spot.latitude,
                              spot.longitude,
                              spot.name,
                              settings.preferredNavApp
                            )
                          }
                          style={styles.goSmallBtn}
                        >
                          <Ionicons name="navigate" size={13} color="#052E16" />
                          <Text style={styles.goSmallText}>
                            Stage ({spot.etaMinutes}m)
                          </Text>
                        </Pressable>
                      )}
                    </View>
                  </View>
                );
              })}

              {events.length > 2 && (
                <Pressable
                  onPress={() => setShowAllWindows((prev) => !prev)}
                  style={({ pressed }) => [
                    styles.expandBtn,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Text style={styles.expandBtnText}>
                    {showAllWindows
                      ? 'Show fewer crowd windows'
                      : `Show ${events.length - 2} more crowd window${
                          events.length - 2 > 1 ? 's' : ''
                        }`}
                  </Text>
                  <Ionicons
                    name={showAllWindows ? 'chevron-up' : 'chevron-down'}
                    size={15}
                    color={COLORS.accent}
                  />
                </Pressable>
              )}
            </View>
          )}
        </View>

        {/* Section 3: Live LTA Traffic Incidents */}
        <View style={styles.section}>
          <View ref={trafficRef} collapsable={false} style={styles.sectionHead}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="warning" size={18} color={COLORS.surge} />
              <Text style={styles.sectionTitle}>Live LTA Traffic Incidents</Text>
            </View>
            <Text style={styles.metaTag}>
              {apiStatus.ltaTrafficApi === 'live'
                ? `${sortedIncidents.length} active`
                : apiStatus.ltaTrafficApi === 'unconfigured'
                  ? 'Standby'
                  : 'Reconnecting'}
            </Text>
          </View>

          {sortedIncidents.length === 0 ? (
            <View style={styles.calmCard}>
              <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.primary} />
              <Text style={styles.calmText}>
                {apiStatus.ltaTrafficApi === 'live'
                  ? 'Roads are clear across Singapore — no active LTA traffic incidents reported right now.'
                  : 'Waiting for live LTA DataMall traffic incident feed.'}
              </Text>
            </View>
          ) : (
            <View style={styles.cardStack}>
              {(showAllIncidents
                ? sortedIncidents
                : sortedIncidents.slice(0, 3)
              ).map((inc) => (
                <View key={inc.id} style={styles.incidentCard}>
                  <View style={styles.incidentTop}>
                    <View
                      style={[
                        styles.incidentTypePill,
                        {
                          backgroundColor: inc.meta.softBg,
                          borderColor: inc.meta.color,
                        },
                      ]}
                    >
                      <Ionicons
                        name={inc.meta.icon}
                        size={12}
                        color={inc.meta.color}
                      />
                      <Text
                        style={[
                          styles.incidentTypeText,
                          { color: inc.meta.color },
                        ]}
                      >
                        {inc.type}
                      </Text>
                    </View>
                    <Text style={styles.incidentDist}>
                      {inc.distanceKm} km away
                    </Text>
                  </View>
                  <Text style={styles.incidentMsg}>{inc.message}</Text>
                </View>
              ))}

              {sortedIncidents.length > 3 && (
                <Pressable
                  onPress={() => setShowAllIncidents((prev) => !prev)}
                  style={({ pressed }) => [
                    styles.expandBtn,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <Text style={styles.expandBtnText}>
                    {showAllIncidents
                      ? 'Show fewer incidents'
                      : `Show ${sortedIncidents.length - 3} more incident${
                          sortedIncidents.length - 3 > 1 ? 's' : ''
                        }`}
                  </Text>
                  <Ionicons
                    name={showAllIncidents ? 'chevron-up' : 'chevron-down'}
                    size={15}
                    color={COLORS.accent}
                  />
                </Pressable>
              )}
            </View>
          )}
        </View>
      </ScrollView>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  title: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '900',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  scroll: {
    padding: 16,
    gap: 22,
    paddingBottom: 32,
  },
  section: {
    gap: 10,
  },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
  },
  metaTag: {
    color: COLORS.textMuted,
    fontSize: 11.5,
    fontWeight: '700',
  },
  calmCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 14,
  },
  calmText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  rainGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  rainCard: {
    width: '48.3%',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 11,
    gap: 4,
  },
  rainCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rainArea: {
    color: COLORS.text,
    fontSize: 13.5,
    fontWeight: '800',
    flex: 1,
  },
  rainDesc: {
    color: COLORS.rain,
    fontSize: 12,
    fontWeight: '700',
  },
  rainBoost: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  cardStack: {
    gap: 10,
  },
  incidentCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 12,
    gap: 7,
  },
  incidentTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  incidentTypePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  incidentTypeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  incidentDist: {
    color: COLORS.accent,
    fontSize: 11.5,
    fontWeight: '700',
  },
  incidentMsg: {
    color: COLORS.text,
    fontSize: 12.5,
    lineHeight: 18,
  },
  expandBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 10,
  },
  expandBtnText: {
    color: COLORS.accent,
    fontSize: 12.5,
    fontWeight: '700',
  },
  eventCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 13,
    gap: 9,
  },
  eventTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  eventIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.highSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventTitle: {
    color: COLORS.text,
    fontSize: 14.5,
    fontWeight: '800',
  },
  eventVenue: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  countdownBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surgeSoft,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.45)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
  },
  countdownText: {
    color: COLORS.surge,
    fontSize: 11.5,
    fontWeight: '900',
  },
  eventTip: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    backgroundColor: 'rgba(9, 13, 22, 0.5)',
    padding: 9,
    borderRadius: 9,
  },
  eventFoot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  surgeChip: {
    backgroundColor: COLORS.highSoft,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  surgeChipText: {
    color: COLORS.high,
    fontSize: 11.5,
    fontWeight: '800',
  },
  goSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  goSmallText: {
    color: '#052E16',
    fontSize: 12,
    fontWeight: '800',
  },
});
