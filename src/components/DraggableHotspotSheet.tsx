import React, { useCallback, useMemo, useState } from 'react';
import {
  Animated,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, LEVEL_META } from '../constants/theme';
import { useSpotlightTarget } from '../hooks/useTabTour';
import { navigateToSpot } from '../services/navigation';
import { EnrichedHotspot, NavApp } from '../types/crowd';
import { HotspotCard } from './HotspotCard';
import { ScoreBadge } from './ScoreBadge';

interface DraggableHotspotSheetProps {
  hotspot: EnrichedHotspot;
  preferredNavApp: NavApp;
}

const TREND_ICON = {
  rising: { icon: 'trending-up' as const, color: COLORS.surge, label: 'Rising' },
  peaking: { icon: 'flame' as const, color: COLORS.high, label: 'Peaking' },
  steady: { icon: 'remove-outline' as const, color: COLORS.accent, label: 'Steady' },
  cooling: { icon: 'trending-down' as const, color: COLORS.textMuted, label: 'Cooling' },
};

export function DraggableHotspotSheet({
  hotspot,
  preferredNavApp,
}: DraggableHotspotSheetProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [dragY] = useState(() => new Animated.Value(0));

  const handleRef = useSpotlightTarget('radar-sheet-handle');
  const collapsedScoreRef = useSpotlightTarget('radar-score', { enabled: isCollapsed });
  const collapsedSurgeRef = useSpotlightTarget('radar-surge', { enabled: isCollapsed });
  const collapsedFareRef = useSpotlightTarget('radar-fare', { enabled: isCollapsed });

  const snapBack = useCallback(() => {
    Animated.spring(dragY, {
      toValue: 0,
      useNativeDriver: false,
      bounciness: 5,
      speed: 18,
    }).start();
  }, [dragY]);

  const toggleCollapsed = useCallback(() => {
    setIsCollapsed((prev) => !prev);
    dragY.setValue(0);
  }, [dragY]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dy) > 8 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderMove: (_, gesture) => {
          if (!isCollapsed) {
            const clamped = Math.max(-16, Math.min(160, gesture.dy));
            dragY.setValue(clamped);
          } else {
            const clamped = Math.max(-110, Math.min(16, gesture.dy));
            dragY.setValue(clamped);
          }
        },
        onPanResponderRelease: (_, gesture) => {
          if (!isCollapsed && (gesture.dy > 38 || gesture.vy > 0.35)) {
            setIsCollapsed(true);
            dragY.setValue(0);
          } else if (isCollapsed && (gesture.dy < -28 || gesture.vy < -0.35)) {
            setIsCollapsed(false);
            dragY.setValue(0);
          } else {
            snapBack();
          }
        },
        onPanResponderTerminate: () => {
          snapBack();
        },
      }),
    [dragY, isCollapsed, snapBack]
  );

  const meta = LEVEL_META[hotspot.level];
  const trend = TREND_ICON[hotspot.trend];

  const handleQuickNav = () => {
    navigateToSpot(hotspot.latitude, hotspot.longitude, hotspot.name, preferredNavApp);
  };

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.sheetOuter,
        Platform.OS === 'web' && styles.webDraggable,
        {
          borderColor:
            hotspot.level === 'surge'
              ? 'rgba(239, 68, 68, 0.5)'
              : COLORS.border,
          transform: [{ translateY: dragY }],
        },
      ]}
    >
      {/* Drag Handle Bar (supports both drag up/down and tap to toggle) */}
      <View ref={handleRef} collapsable={false} style={styles.handleZone}>
        <Pressable
          onPress={toggleCollapsed}
          style={styles.handlePressable}
          accessibilityLabel={
            isCollapsed ? 'Expand hotspot details' : 'Hide hotspot details'
          }
        >
          <View style={styles.grabberPill} />
          <View style={styles.handleRight}>
            <Text style={styles.handleHint}>
              {isCollapsed ? 'Details' : 'Hide'}
            </Text>
            <Ionicons
              name={isCollapsed ? 'chevron-up' : 'chevron-down'}
              size={14}
              color={COLORS.textSecondary}
            />
          </View>
        </Pressable>
      </View>

      {isCollapsed ? (
        /* Collapsed ("Hidden") Compact Summary Bar */
        <View style={styles.summaryRow}>
          <Pressable
            onPress={toggleCollapsed}
            style={styles.summaryMain}
          >
            <View ref={collapsedScoreRef} collapsable={false}>
              <ScoreBadge score={hotspot.score} level={hotspot.level} size="sm" />
            </View>
            <View style={styles.summaryTextCol}>
              <Text style={styles.summaryName} numberOfLines={1}>
                {hotspot.name}
              </Text>
              <View style={styles.summaryMetaLine}>
                <Text style={styles.summaryDistance}>
                  {hotspot.distanceKm} km ({hotspot.etaMinutes}m)
                </Text>
                <Text style={styles.summaryDot}>•</Text>
                <Text style={styles.summarySub}>
                  {hotspot.nearbyTaxis} taxis
                </Text>
                <Text style={styles.summaryDot}>•</Text>
                <Text
                  style={[
                    styles.summarySub,
                    hotspot.estimatedWaitTier === 'fast' && {
                      color: COLORS.primary,
                      fontWeight: '700',
                    },
                  ]}
                >
                  {hotspot.estimatedWaitLabel} wait
                </Text>
                <Text style={styles.summaryDot}>•</Text>
                <Ionicons name={trend.icon} size={12} color={trend.color} />
                <Text style={[styles.summaryTrend, { color: trend.color }]}>
                  {trend.label}
                </Text>
                {hotspot.isRainy && (
                  <>
                    <Text style={styles.summaryDot}>•</Text>
                    <Ionicons name="rainy" size={12} color={COLORS.rain} />
                  </>
                )}
              </View>
            </View>

            <View style={styles.summaryRightCol}>
              <View
                ref={collapsedSurgeRef}
                collapsable={false}
                style={[
                  styles.summarySurgePill,
                  { backgroundColor: meta.softBg, borderColor: meta.color },
                ]}
              >
                <Text style={[styles.summarySurgeText, { color: meta.color }]}>
                  {hotspot.estimatedSurge}
                </Text>
              </View>
              <View ref={collapsedFareRef} collapsable={false}>
                <Text style={styles.summaryFare}>
                  ~S${hotspot.estimatedFareSgd[0]}-S${hotspot.estimatedFareSgd[1]}
                </Text>
              </View>
            </View>
          </Pressable>

          <Pressable
            onPress={handleQuickNav}
            style={({ pressed }) => [
              styles.summaryGoBtn,
              pressed && { opacity: 0.85 },
            ]}
            accessibilityLabel="Navigate to hotspot"
          >
            <Ionicons name="navigate" size={16} color="#052E16" />
          </Pressable>
        </View>
      ) : (
        /* Expanded Full Hotspot Details */
        <View style={styles.expandedBody}>
          <HotspotCard
            hotspot={hotspot}
            preferredNavApp={preferredNavApp}
            compact
            embedded
            enableTourTargets={!isCollapsed}
          />
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheetOuter: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 10,
    zIndex: 600,
    backgroundColor: 'rgba(13, 20, 34, 0.96)',
    borderRadius: 20,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.55,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
    overflow: 'hidden',
  },
  webDraggable: {
    userSelect: 'none',
    cursor: 'grab',
  } as object,
  handleZone: {
    width: '100%',
    paddingTop: 7,
    paddingBottom: 5,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(37, 50, 74, 0.5)',
  },
  handlePressable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 18,
    position: 'relative',
  },
  grabberPill: {
    width: 40,
    height: 4,
    borderRadius: 999,
    backgroundColor: COLORS.textMuted,
    opacity: 0.75,
  },
  handleRight: {
    position: 'absolute',
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  handleHint: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  expandedBody: {
    paddingHorizontal: 2,
    paddingBottom: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  summaryMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  summaryTextCol: {
    flex: 1,
    gap: 3,
  },
  summaryName: {
    color: COLORS.text,
    fontSize: 14.5,
    fontWeight: '800',
  },
  summaryRightCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  summarySurgePill: {
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  summarySurgeText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  summaryFare: {
    color: COLORS.textSecondary,
    fontSize: 11.5,
    fontWeight: '700',
  },
  summaryMetaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexWrap: 'wrap',
  },
  summaryDistance: {
    color: COLORS.accent,
    fontSize: 11.5,
    fontWeight: '700',
  },
  summaryDot: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  summarySub: {
    color: COLORS.textSecondary,
    fontSize: 11.5,
    fontWeight: '600',
  },
  summaryTrend: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  summaryGoBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
