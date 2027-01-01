import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';

export type SkeletonVariant = 'generic' | 'hotspots' | 'predictors' | 'settings';

interface TabSkeletonProps {
  variant?: SkeletonVariant;
  embedded?: boolean;
}

function ShimmerBox({
  pulse,
  style,
}: {
  pulse: Animated.Value;
  style?: ViewStyle;
}) {
  return <Animated.View style={[styles.block, style, { opacity: pulse }]} />;
}

export function TabSkeleton({
  variant = 'generic',
  embedded = false,
}: TabSkeletonProps) {
  const [pulse] = useState(() => new Animated.Value(0.42));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.88,
          duration: 650,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(pulse, {
          toValue: 0.36,
          duration: 650,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const content = (
    <View style={styles.body}>
      {!embedded && (
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <ShimmerBox pulse={pulse} style={styles.titleBar} />
            <ShimmerBox pulse={pulse} style={styles.subtitleBar} />
          </View>
          <ShimmerBox pulse={pulse} style={styles.headerPill} />
        </View>
      )}

      {variant === 'hotspots' && (
        <View style={styles.sectionPad}>
          {/* Search + Sort + Filter skeletons */}
          <ShimmerBox pulse={pulse} style={styles.searchBar} />
          <View style={styles.rowGap}>
            <ShimmerBox pulse={pulse} style={styles.sortPill} />
            <ShimmerBox pulse={pulse} style={styles.sortPill} />
            <ShimmerBox pulse={pulse} style={styles.sortPill} />
          </View>
          <View style={styles.rowGap}>
            <ShimmerBox pulse={pulse} style={styles.chipPill} />
            <ShimmerBox pulse={pulse} style={styles.chipPill} />
            <ShimmerBox pulse={pulse} style={styles.chipPill} />
            <ShimmerBox pulse={pulse} style={styles.chipPill} />
          </View>

          {/* 3 Hotspot Card skeletons */}
          {[0, 1, 2].map((idx) => (
            <View key={idx} style={styles.card}>
              <View style={styles.cardTop}>
                <ShimmerBox pulse={pulse} style={styles.circle} />
                <View style={styles.cardTitleCol}>
                  <ShimmerBox pulse={pulse} style={styles.cardTitle} />
                  <ShimmerBox pulse={pulse} style={styles.cardSub} />
                </View>
                <ShimmerBox pulse={pulse} style={styles.surgePill} />
              </View>
              <View style={styles.rowGap}>
                <ShimmerBox pulse={pulse} style={styles.miniChip} />
                <ShimmerBox pulse={pulse} style={styles.miniChip} />
                <ShimmerBox pulse={pulse} style={styles.miniChip} />
              </View>
              <ShimmerBox pulse={pulse} style={styles.signalBox} />
              <View style={styles.rowGap}>
                <ShimmerBox pulse={pulse} style={styles.navBtn} />
                <ShimmerBox pulse={pulse} style={styles.navBtn} />
              </View>
            </View>
          ))}
        </View>
      )}

      {variant === 'predictors' && (
        <View style={styles.sectionPad}>
          <ShimmerBox pulse={pulse} style={styles.sectionHeading} />
          <View style={styles.gridRow}>
            <ShimmerBox pulse={pulse} style={styles.rainCard} />
            <ShimmerBox pulse={pulse} style={styles.rainCard} />
          </View>

          <ShimmerBox
            pulse={pulse}
            style={{ ...styles.sectionHeading, marginTop: 8 }}
          />
          {[0, 1].map((idx) => (
            <View key={idx} style={styles.card}>
              <View style={styles.cardTop}>
                <ShimmerBox pulse={pulse} style={styles.squareIcon} />
                <View style={styles.cardTitleCol}>
                  <ShimmerBox pulse={pulse} style={styles.cardTitle} />
                  <ShimmerBox pulse={pulse} style={styles.cardSub} />
                </View>
                <ShimmerBox pulse={pulse} style={styles.surgePill} />
              </View>
              <ShimmerBox pulse={pulse} style={styles.signalBox} />
            </View>
          ))}

          <ShimmerBox
            pulse={pulse}
            style={{ ...styles.sectionHeading, marginTop: 8 }}
          />
          <View style={styles.card}>
            <ShimmerBox pulse={pulse} style={styles.cardTitle} />
            <ShimmerBox pulse={pulse} style={styles.cardSub} />
          </View>
        </View>
      )}

      {(variant === 'settings' || variant === 'generic') && (
        <View style={styles.sectionPad}>
          <View style={styles.card}>
            <ShimmerBox pulse={pulse} style={styles.cardTitle} />
            <ShimmerBox pulse={pulse} style={styles.cardSub} />
            <ShimmerBox pulse={pulse} style={styles.fullPill} />
            {[0, 1, 2, 3].map((idx) => (
              <ShimmerBox key={idx} pulse={pulse} style={styles.feedRow} />
            ))}
          </View>
          <View style={styles.card}>
            <ShimmerBox pulse={pulse} style={styles.cardTitle} />
            <ShimmerBox pulse={pulse} style={styles.cardSub} />
          </View>
          <View style={styles.card}>
            <ShimmerBox pulse={pulse} style={styles.cardTitle} />
            <View style={styles.rowGap}>
              <ShimmerBox pulse={pulse} style={styles.navBtn} />
              <ShimmerBox pulse={pulse} style={styles.navBtn} />
              <ShimmerBox pulse={pulse} style={styles.navBtn} />
            </View>
          </View>
        </View>
      )}
    </View>
  );

  if (embedded) {
    return content;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  body: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  block: {
    backgroundColor: '#1E2C45',
    borderRadius: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  headerLeft: {
    gap: 6,
    flex: 1,
  },
  titleBar: {
    width: 170,
    height: 20,
    borderRadius: 7,
  },
  subtitleBar: {
    width: 230,
    height: 12,
    borderRadius: 6,
  },
  headerPill: {
    width: 82,
    height: 32,
    borderRadius: 10,
  },
  sectionPad: {
    padding: 15,
    gap: 12,
  },
  searchBar: {
    height: 42,
    borderRadius: 12,
  },
  rowGap: {
    flexDirection: 'row',
    gap: 8,
  },
  sortPill: {
    flex: 1,
    height: 32,
    borderRadius: 10,
  },
  chipPill: {
    width: 72,
    height: 28,
    borderRadius: 999,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  circle: {
    width: 46,
    height: 46,
    borderRadius: 23,
  },
  squareIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
  },
  cardTitleCol: {
    flex: 1,
    gap: 6,
  },
  cardTitle: {
    width: '72%',
    height: 15,
    borderRadius: 6,
  },
  cardSub: {
    width: '48%',
    height: 11,
    borderRadius: 6,
  },
  surgePill: {
    width: 68,
    height: 24,
    borderRadius: 999,
  },
  miniChip: {
    width: 82,
    height: 24,
    borderRadius: 8,
  },
  signalBox: {
    height: 42,
    borderRadius: 10,
  },
  navBtn: {
    flex: 1,
    height: 38,
    borderRadius: 12,
  },
  sectionHeading: {
    width: 190,
    height: 16,
    borderRadius: 6,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 9,
  },
  rainCard: {
    flex: 1,
    height: 76,
    borderRadius: 14,
  },
  fullPill: {
    height: 36,
    borderRadius: 10,
  },
  feedRow: {
    height: 50,
    borderRadius: 10,
  },
});
