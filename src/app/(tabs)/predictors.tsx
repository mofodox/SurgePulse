import React, { useMemo } from 'react';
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
import { COLORS } from '../../constants/theme';
import { useCrowd } from '../../context/CrowdContext';
import { navigateToSpot } from '../../services/navigation';

export default function PredictorsScreen() {
  const {
    hotspots,
    weatherForecasts,
    events,
    apiStatus,
    settings,
    isRefreshing,
    refreshData,
  } = useCrowd();

  const rainyAreas = useMemo(
    () =>
      weatherForecasts
        .filter((w) => w.isRainy)
        .sort((a, b) => Number(b.isHeavyRain) - Number(a.isHeavyRain)),
    [weatherForecasts]
  );

  const hotspotById = useMemo(() => {
    const map: Record<string, (typeof hotspots)[number]> = {};
    for (const h of hotspots) {
      map[h.id] = h;
    }
    return map;
  }, [hotspots]);

  const categoryIcon = (cat: string) => {
    switch (cat) {
      case 'concert':
        return 'musical-notes';
      case 'flight_wave':
        return 'airplane';
      case 'cruise':
        return 'boat';
      default:
        return 'calendar';
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Surge Predictors</Text>
          <Text style={styles.subtitle}>
            Live NEA rain alerts & upcoming crowd dispersals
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
        {/* Section 1: Rain Surge Alerts */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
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
                Skies are clear across Singapore right now — watch events & airport waves below.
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

        {/* Section 2: Upcoming Event & Flight Dispersals */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="flash" size={18} color={COLORS.high} />
              <Text style={styles.sectionTitle}>Upcoming Crowd Dispersals</Text>
            </View>
            <Text style={styles.metaTag}>Next 2 hrs</Text>
          </View>

          <View style={styles.cardStack}>
            {events.map((evt) => {
              const spot = hotspotById[evt.hotspotId];
              return (
                <View key={evt.id} style={styles.eventCard}>
                  <View style={styles.eventTop}>
                    <View style={styles.eventIconBox}>
                      <Ionicons
                        name={categoryIcon(evt.category)}
                        size={18}
                        color={COLORS.high}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.eventTitle}>{evt.title}</Text>
                      <Text style={styles.eventVenue}>
                        {evt.venue} • ~{evt.expectedCrowd.toLocaleString()} pax
                      </Text>
                    </View>
                    <View style={styles.countdownBadge}>
                      <Text style={styles.countdownText}>
                        in {evt.minutesToPeak}m
                      </Text>
                      <Text style={styles.countdownSub}>
                        {evt.dispersalTimeLabel}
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
          </View>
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
    alignItems: 'flex-end',
    backgroundColor: COLORS.surgeSoft,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.45)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
  },
  countdownText: {
    color: COLORS.surge,
    fontSize: 12.5,
    fontWeight: '900',
  },
  countdownSub: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '600',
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
