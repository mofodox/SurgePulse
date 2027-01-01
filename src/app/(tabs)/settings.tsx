import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SINGAPORE_HOTSPOTS } from '../../constants/singaporeHotspots';
import { COLORS } from '../../constants/theme';
import { useCrowd } from '../../context/CrowdContext';
import { NavApp } from '../../types/crowd';

const SIM_BASES = [
  'orchard-ion',
  'mbs',
  'changi-t3',
  'jurong-east',
  'tampines',
  'woodlands-ciq',
];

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

  const [ltaKeyInput, setLtaKeyInput] = useState(settings.ltaApiKey);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 2600);
  };

  const handleSaveLtaKey = async () => {
    await updateSettings({ ltaApiKey: ltaKeyInput.trim() });
    showToast('LTA DataMall key saved — syncing feeds...');
    await refreshData();
  };

  const statusColor = (s: string) => {
    if (s === 'live') return COLORS.primary;
    if (s === 'fallback' || s === 'unconfigured') return COLORS.moderate;
    return COLORS.textMuted;
  };

  const statusLabel = (s: string) => {
    if (s === 'live') return 'LIVE';
    if (s === 'fallback') return 'FALLBACK';
    if (s === 'unconfigured') return 'OPTIONAL KEY';
    if (s === 'loading') return 'SYNCING';
    return 'SIMULATED';
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Data Sources & Setup</Text>
          <Text style={styles.subtitle}>
            Configure live Singapore APIs, GPS & navigation app
          </Text>
        </View>
        <Pressable onPress={refreshData} style={styles.syncBtn}>
          <Ionicons name="refresh" size={15} color="#052E16" />
          <Text style={styles.syncBtnText}>
            {isRefreshing ? 'Syncing...' : 'Sync Now'}
          </Text>
        </Pressable>
      </View>

      {savedToast && (
        <View style={styles.toast}>
          <Ionicons name="checkmark-circle" size={16} color={COLORS.primary} />
          <Text style={styles.toastText}>{savedToast}</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* 1. Live Singapore Data Feeds Status */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Live Public Data Feeds (Singapore)</Text>
          <Text style={styles.cardDesc}>
            Combines Data.gov.sg live feeds with SG peak-hour demand models.
          </Text>

          <View style={styles.modeRow}>
            {(
              [
                { key: 'hybrid', label: 'Hybrid Live + Smart AI' },
                { key: 'simulated', label: 'Simulated Demo Only' },
              ] as const
            ).map((opt) => {
              const active = settings.dataMode === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => updateSettings({ dataMode: opt.key })}
                  style={[styles.modeBtn, active && styles.modeBtnActive]}
                >
                  <Text style={[styles.modeText, active && styles.modeTextActive]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.feedList}>
            <View style={styles.feedRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.feedName}>Data.gov.sg Taxi Availability</Text>
                <Text style={styles.feedSub}>
                  {apiStatus.totalTaxisIslandwide.toLocaleString()} empty taxis islandwide (free, no key)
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
                  Auto-detects rain & thunderstorm surge zones (free, no key)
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
                  Optional AccountKey for real-time MRT station crowd (Web proxy + Mobile)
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
          </View>

          <View style={styles.inputRow}>
            <TextInput
              value={ltaKeyInput}
              onChangeText={setLtaKeyInput}
              placeholder="Optional: Paste LTA DataMall AccountKey"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry
              style={styles.input}
            />
            <Pressable onPress={handleSaveLtaKey} style={styles.saveSmallBtn}>
              <Text style={styles.saveSmallText}>Save</Text>
            </Pressable>
          </View>
        </View>

        {/* 2. Preferred Navigation App */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Preferred Navigation App</Text>
          <Text style={styles.cardDesc}>
            One-tap primary “Go” button launches your favorite driving app.
          </Text>
          <View style={styles.navRow}>
            {(
              [
                { key: 'google', label: 'Google Maps', icon: 'map-outline' },
                { key: 'waze', label: 'Waze', icon: 'navigate-circle-outline' },
                { key: 'apple', label: 'Apple Maps', icon: 'compass-outline' },
              ] as { key: NavApp; label: string; icon: any }[]
            ).map((nav) => {
              const active = settings.preferredNavApp === nav.key;
              return (
                <Pressable
                  key={nav.key}
                  onPress={() => updateSettings({ preferredNavApp: nav.key })}
                  style={[styles.navBtn, active && styles.navBtnActive]}
                >
                  <Ionicons
                    name={nav.icon}
                    size={18}
                    color={active ? COLORS.primary : COLORS.textSecondary}
                  />
                  <Text style={[styles.navText, active && styles.navTextActive]}>
                    {nav.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 3. Location & GPS */}
        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Use Live Phone GPS</Text>
              <Text style={styles.cardDesc}>
                Current source:{' '}
                {locationSource === 'gps'
                  ? 'Live Singapore GPS'
                  : 'Simulated SG Base Location'}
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

          <Text style={styles.subLabel}>Fallback / Simulated Driver Location</Text>
          <View style={styles.simGrid}>
            {SIM_BASES.map((id) => {
              const spot = SINGAPORE_HOTSPOTS.find((h) => h.id === id);
              if (!spot) return null;
              const active = settings.simulatedLocationId === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => updateSettings({ simulatedLocationId: id })}
                  style={[styles.simChip, active && styles.simChipActive]}
                >
                  <Text style={[styles.simText, active && styles.simTextActive]}>
                    {spot.shortName}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 4. Auto-Refresh Interval */}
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
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  syncBtnText: {
    color: '#052E16',
    fontSize: 12,
    fontWeight: '900',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderBottomWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  toastText: {
    color: COLORS.primary,
    fontSize: 12.5,
    fontWeight: '700',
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
  modeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderColor: COLORS.primary,
  },
  modeText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  modeTextActive: {
    color: COLORS.primary,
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
  inputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 9,
    color: COLORS.text,
    fontSize: 13,
  },
  saveSmallBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: 10,
  },
  saveSmallText: {
    color: '#052E16',
    fontSize: 12.5,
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
  subLabel: {
    color: COLORS.textSecondary,
    fontSize: 11.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 4,
  },
  simGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  simChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  simChipActive: {
    borderColor: COLORS.accent,
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
  },
  simText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  simTextActive: {
    color: COLORS.accent,
  },
});
