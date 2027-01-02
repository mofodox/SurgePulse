import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, LEVEL_META } from '../constants/theme';
import { useSpotlightTarget } from '../hooks/useTabTour';
import { navigateToSpot } from '../services/navigation';
import { EnrichedHotspot, NavApp } from '../types/crowd';
import { ScoreBadge } from './ScoreBadge';

interface HotspotCardProps {
  hotspot: EnrichedHotspot;
  preferredNavApp: NavApp;
  onCardPress?: (hotspotId: string) => void;
  compact?: boolean;
  embedded?: boolean;
  rank?: number;
  enableTourTargets?: boolean;
}

const TREND_CONFIG = {
  rising: { icon: 'trending-up' as const, label: 'Rising', color: COLORS.surge },
  peaking: { icon: 'flame' as const, label: 'Peaking', color: COLORS.high },
  steady: { icon: 'remove-outline' as const, label: 'Steady', color: COLORS.accent },
  cooling: { icon: 'trending-down' as const, label: 'Cooling', color: COLORS.textMuted },
};

export function HotspotCard({
  hotspot,
  preferredNavApp,
  onCardPress,
  compact = false,
  embedded = false,
  rank,
  enableTourTargets = false,
}: HotspotCardProps) {
  const meta = LEVEL_META[hotspot.level];
  const trend = TREND_CONFIG[hotspot.trend];

  const scoreRef = useSpotlightTarget('radar-score', { enabled: enableTourTargets });
  const surgeRef = useSpotlightTarget('radar-surge', { enabled: enableTourTargets });
  const fareRef = useSpotlightTarget('radar-fare', { enabled: enableTourTargets });

  const handlePrimaryNav = () => {
    navigateToSpot(hotspot.latitude, hotspot.longitude, hotspot.name, preferredNavApp);
  };

  const handleSecondaryNav = () => {
    const altApp: NavApp = preferredNavApp === 'waze' ? 'google' : 'waze';
    navigateToSpot(hotspot.latitude, hotspot.longitude, hotspot.name, altApp);
  };

  return (
    <Pressable
      onPress={() => onCardPress?.(hotspot.id)}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        embedded && styles.cardEmbedded,
        !embedded && {
          borderColor:
            hotspot.level === 'surge' ? 'rgba(239,68,68,0.45)' : COLORS.border,
        },
        pressed && onCardPress ? { opacity: 0.92 } : null,
      ]}
    >
      {/* Top Row: Score + Name + Surge */}
      <View style={styles.topRow}>
        <View style={styles.leftHead}>
          {rank !== undefined && (
            <View style={styles.rankBadge}>
              <Text style={styles.rankText}>#{rank}</Text>
            </View>
          )}
          <View ref={scoreRef} collapsable={false}>
            <ScoreBadge score={hotspot.score} level={hotspot.level} size={compact ? 'md' : 'md'} />
          </View>
          <View style={styles.titleBlock}>
            <Text style={styles.name} numberOfLines={1}>
              {hotspot.name}
            </Text>
            <View style={styles.subMetaRow}>
              <Text style={styles.district}>{hotspot.district}</Text>
              <Text style={styles.dot}>•</Text>
              <Text style={styles.distance}>
                {hotspot.distanceKm} km ({hotspot.etaMinutes} min)
              </Text>
            </View>
          </View>
        </View>

        <View ref={surgeRef} collapsable={false} style={styles.rightHead}>
          <View style={[styles.surgePill, { backgroundColor: meta.softBg, borderColor: meta.color }]}>
            <Text style={[styles.surgeText, { color: meta.color }]}>
              {hotspot.estimatedSurge}
            </Text>
          </View>
          <View style={styles.trendRow}>
            <Ionicons name={trend.icon} size={13} color={trend.color} />
            <Text style={[styles.trendText, { color: trend.color }]}>{trend.label}</Text>
          </View>
        </View>
      </View>

      {/* Signal Chips: Weather, Nearby Taxis, Avg Fare, MRT */}
      <View style={styles.chipsRow}>
        <View
          style={[
            styles.chip,
            hotspot.isRainy && {
              backgroundColor: COLORS.rainSoft,
              borderColor: 'rgba(96, 165, 250, 0.45)',
            },
          ]}
        >
          <Ionicons
            name={hotspot.isRainy ? 'rainy' : 'partly-sunny-outline'}
            size={12}
            color={hotspot.isRainy ? COLORS.rain : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.chipText,
              hotspot.isRainy && { color: COLORS.rain, fontWeight: '700' },
            ]}
            numberOfLines={1}
          >
            {hotspot.weatherForecast}
          </Text>
        </View>

        <View
          style={[
            styles.chip,
            hotspot.supplyStatus === 'scarce' && {
              backgroundColor: 'rgba(16, 185, 129, 0.16)',
              borderColor: 'rgba(16, 185, 129, 0.4)',
            },
          ]}
        >
          <Ionicons
            name="car-outline"
            size={12}
            color={
              hotspot.supplyStatus === 'scarce' ? COLORS.primary : COLORS.textSecondary
            }
          />
          <Text
            style={[
              styles.chipText,
              hotspot.supplyStatus === 'scarce' && {
                color: COLORS.primary,
                fontWeight: '700',
              },
            ]}
          >
            {hotspot.nearbyTaxis} empty taxis
          </Text>
        </View>

        <View ref={fareRef} collapsable={false} style={styles.chip}>
          <Ionicons name="cash-outline" size={12} color={COLORS.primary} />
          <Text style={[styles.chipText, { color: COLORS.text, fontWeight: '700' }]}>
            ~S${hotspot.estimatedFareSgd[0]}-S${hotspot.estimatedFareSgd[1]}
          </Text>
        </View>

        <View
          style={[
            styles.chip,
            hotspot.estimatedWaitTier === 'fast' && {
              backgroundColor: 'rgba(16, 185, 129, 0.14)',
              borderColor: 'rgba(16, 185, 129, 0.38)',
            },
          ]}
        >
          <Ionicons
            name="time-outline"
            size={12}
            color={
              hotspot.estimatedWaitTier === 'fast'
                ? COLORS.primary
                : hotspot.estimatedWaitTier === 'moderate'
                  ? COLORS.moderate
                  : COLORS.textSecondary
            }
          />
          <Text
            style={[
              styles.chipText,
              hotspot.estimatedWaitTier === 'fast' && {
                color: COLORS.primary,
                fontWeight: '700',
              },
              hotspot.estimatedWaitTier === 'moderate' && {
                color: COLORS.moderate,
                fontWeight: '700',
              },
            ]}
          >
            {hotspot.estimatedWaitLabel} wait
          </Text>
        </View>

        {hotspot.mrtCrowdLevel && (
          <View style={styles.chip}>
            <Ionicons name="train-outline" size={12} color={COLORS.accent} />
            <Text style={[styles.chipText, { color: COLORS.accent }]}>
              MRT {hotspot.mrtCrowdLevel === 'h' ? 'High' : hotspot.mrtCrowdLevel === 'm' ? 'Med' : 'Low'}
            </Text>
          </View>
        )}
      </View>

      {/* Why it's hot + Pickup tip */}
      <View style={styles.insightBox}>
        <Text style={styles.reasonText} numberOfLines={compact ? 1 : 2}>
          <Text style={styles.reasonLead}>Signal: </Text>
          {hotspot.reasons.join(' • ')}
        </Text>
        <Text style={styles.pickupTip} numberOfLines={1}>
          <Ionicons name="location-outline" size={12} color={COLORS.primary} /> Pick-up:{' '}
          {hotspot.pickupTip}
        </Text>
      </View>

      {/* Action Buttons: One-Tap Navigation */}
      <View style={styles.actionsRow}>
        <Pressable
          onPress={handlePrimaryNav}
          style={({ pressed }) => [
            styles.primaryNavBtn,
            pressed && { opacity: 0.85 },
          ]}
        >
          <Ionicons name="navigate" size={15} color="#06120E" />
          <Text style={styles.primaryNavText}>
            Go ({preferredNavApp === 'waze' ? 'Waze' : preferredNavApp === 'apple' ? 'Apple Maps' : 'Google Maps'})
          </Text>
        </Pressable>

        <Pressable
          onPress={handleSecondaryNav}
          style={({ pressed }) => [
            styles.secondaryBtn,
            pressed && { opacity: 0.85 },
          ]}
        >
          <Ionicons
            name="compass-outline"
            size={15}
            color={preferredNavApp === 'waze' ? COLORS.gmaps : COLORS.waze}
          />
          <Text
            style={[
              styles.secondaryBtnText,
              { color: preferredNavApp === 'waze' ? COLORS.gmaps : COLORS.waze },
            ]}
          >
            {preferredNavApp === 'waze' ? 'Google Maps' : 'Waze'}
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  cardCompact: {
    padding: 12,
    gap: 8,
    backgroundColor: COLORS.surfaceGlass,
  },
  cardEmbedded: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderRadius: 0,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  leftHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  rankBadge: {
    backgroundColor: COLORS.surfaceElevated,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rankText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '800',
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
  },
  subMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexWrap: 'wrap',
  },
  district: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  dot: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  distance: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  rightHead: {
    alignItems: 'flex-end',
    gap: 4,
  },
  surgePill: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  surgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  trendText: {
    fontSize: 11,
    fontWeight: '700',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  chipText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    maxWidth: 140,
  },
  insightBox: {
    backgroundColor: 'rgba(9, 13, 22, 0.55)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 3,
  },
  reasonLead: {
    color: COLORS.text,
    fontWeight: '700',
  },
  reasonText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  pickupTip: {
    color: COLORS.primary,
    fontSize: 11.5,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  primaryNavBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 11,
    borderRadius: 12,
  },
  primaryNavText: {
    color: '#052E16',
    fontSize: 13,
    fontWeight: '800',
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 11,
    borderRadius: 12,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
});
