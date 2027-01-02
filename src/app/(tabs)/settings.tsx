import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { TabSkeleton } from '../../components/TabSkeleton';
import { COLORS } from '../../constants/theme';
import { useCrowd } from '../../context/CrowdContext';
import { formatLastUpdated } from '../../services/crowdEngine';

export default function SettingsScreen() {
  const {
    settings,
    apiStatus,
    locationSource,
    updateSettings,
    refreshData,
    requestGpsLocation,
    isRefreshing,
  } = useCrowd();

  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(timer);
  }, []);

  const statusColor = (s: string) => {
    if (s === 'live') return COLORS.primary;
    if (s === 'closed') return COLORS.accent;
    if (s === 'fallback') return COLORS.moderate;
    return COLORS.textMuted;
  };

  const statusLabel = (s: string) => {
    if (s === 'live') return 'LIVE';
    if (s === 'closed') return 'MRT CLOSED';
    if (s === 'fallback') return 'FALLBACK';
    if (s === 'unconfigured') return 'STANDBY';
    if (s === 'loading') return 'SYNCING';
    return 'LIVE';
  };

  if (!ready || (isRefreshing && apiStatus.lastUpdatedAt === null)) {
    return <TabSkeleton variant="settings" />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerTextCol}>
          <Text style={styles.title}>Data Sources & Setup</Text>
          <Text style={styles.subtitle}>
            Live Singapore feeds, GPS & auto-refresh
          </Text>
        </View>
        <Pressable onPress={refreshData} style={styles.syncBtn}>
          <Ionicons name="refresh" size={15} color="#052E16" />
          <Text style={styles.syncBtnText}>
            {isRefreshing ? 'Syncing...' : 'Sync Now'}
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* 1. Live Singapore Data Feeds Status */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Live Public Data Feeds (Singapore)</Text>
          <Text style={styles.cardDesc}>
            Combines live Singapore transport & weather feeds with peak-hour demand models.
          </Text>

          <View style={styles.modeBadge}>
            <View style={styles.modeDot} />
            <Text style={styles.modeBadgeText}>
              Hybrid Live + Smart AI •{' '}
              {isRefreshing
                ? 'Syncing...'
                : `Updated ${formatLastUpdated(apiStatus.lastUpdatedAt)}`}
            </Text>
          </View>

          <View style={styles.feedList}>
            <View style={styles.feedRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.feedName}>Data.gov.sg Taxi Availability</Text>
                <Text style={styles.feedSub}>
                  {apiStatus.totalTaxisIslandwide.toLocaleString()} empty taxis islandwide
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { borderColor: statusColor(apiStatus.taxiApi) },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: statusColor(apiStatus.taxiApi) },
                  ]}
                >
                  {statusLabel(apiStatus.taxiApi)}
                </Text>
              </View>
            </View>

            <View style={styles.feedRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.feedName}>NEA 2-Hour Weather Forecast</Text>
                <Text style={styles.feedSub}>
                  Auto-detects rain & thunderstorm surge zones
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { borderColor: statusColor(apiStatus.weatherApi) },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: statusColor(apiStatus.weatherApi) },
                  ]}
                >
                  {statusLabel(apiStatus.weatherApi)}
                </Text>
              </View>
            </View>

            <View style={styles.feedRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.feedName}>LTA DataMall MRT Crowd Density</Text>
                <Text style={styles.feedSub}>
                  {apiStatus.ltaApi === 'closed'
                    ? 'MRT off-hours — live crowd resumes ~05:30'
                    : 'Real-time MRT station crowd across 6 lines'}
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { borderColor: statusColor(apiStatus.ltaApi) },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: statusColor(apiStatus.ltaApi) },
                  ]}
                >
                  {statusLabel(apiStatus.ltaApi)}
                </Text>
              </View>
            </View>

            <View style={styles.feedRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.feedName}>LTA DataMall Live Traffic Incidents</Text>
                <Text style={styles.feedSub}>
                  Real-time accidents, breakdowns & roadworks
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { borderColor: statusColor(apiStatus.ltaTrafficApi) },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: statusColor(apiStatus.ltaTrafficApi) },
                  ]}
                >
                  {statusLabel(apiStatus.ltaTrafficApi)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* 2. Location & GPS */}
        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Use Live Phone GPS</Text>
              <Text style={styles.cardDesc}>
                Current source:{' '}
                {locationSource === 'gps'
                  ? 'Live Singapore GPS'
                  : 'Singapore Center (GPS inactive)'}
              </Text>
            </View>
            <Switch
              value={settings.useLiveGps}
              onValueChange={async (val) => {
                await updateSettings({ useLiveGps: val });
                if (val) await requestGpsLocation();
              }}
              trackColor={{ false: COLORS.border, true: COLORS.primaryDark }}
              thumbColor={settings.useLiveGps ? COLORS.primary : COLORS.textMuted}
            />
          </View>
        </View>

        {/* 3. Auto-Refresh Interval */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Auto-Refresh Interval</Text>
          <Text style={styles.cardDesc}>
            How often SurgePulse refreshes live taxi, weather, and MRT crowd feeds.
          </Text>
          <View style={styles.navRow}>
            {[1, 3, 5].map((mins) => {
              const active = settings.autoRefreshMinutes === mins;
              return (
                <Pressable
                  key={mins}
                  onPress={() => updateSettings({ autoRefreshMinutes: mins })}
                  style={[styles.navBtn, active && styles.navBtnActive]}
                >
                  <Text style={[styles.navText, active && styles.navTextActive]}>
                    Every {mins} min{mins > 1 ? 's' : ''}
                  </Text>
                </Pressable>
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
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  headerTextCol: {
    flex: 1,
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
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    flexShrink: 0,
  },
  syncBtnText: {
    color: '#052E16',
    fontSize: 12,
    fontWeight: '900',
  },
  scroll: {
    padding: 16,
    gap: 14,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 15,
    gap: 10,
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: 15.5,
    fontWeight: '800',
  },
  cardDesc: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  modeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  modeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  modeBadgeText: {
    color: COLORS.primary,
    fontSize: 12.5,
    fontWeight: '800',
  },
  feedList: {
    gap: 9,
    marginTop: 2,
  },
  feedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(9, 13, 22, 0.5)',
    padding: 10,
    borderRadius: 10,
  },
  feedName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  feedSub: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  statusBadge: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '900',
  },
  navRow: {
    flexDirection: 'row',
    gap: 8,
  },
  navBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  navBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
  },
  navText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  navTextActive: {
    color: COLORS.primary,
    fontWeight: '800',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
