import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { HotspotCard } from '../../components/HotspotCard';
import { TabSkeleton } from '../../components/TabSkeleton';
import { CATEGORY_LABELS, COLORS } from '../../constants/theme';
import { TOUR_IDS } from '../../constants/tours';
import { useCrowd } from '../../context/CrowdContext';
import { useSpotlightTarget, useTabTour } from '../../hooks/useTabTour';

type SortKey = 'score' | 'nearest' | 'smart';

const FILTER_KEYS = [
  'all',
  'surge',
  'rain',
  'airport',
  'cbd',
  'mall',
  'nightlife',
  'event',
  'tourist',
  'hub',
  'checkpoint',
] as const;

export default function HotspotsListScreen() {
  const router = useRouter();
  const {
    hotspots,
    apiStatus,
    settings,
    isRefreshing,
    refreshData,
    setSelectedHotspotId,
  } = useCrowd();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortKey>('smart');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 140);
    return () => clearTimeout(timer);
  }, []);

  const isInitialLoading = !ready || (isRefreshing && apiStatus.lastUpdatedAt === null);

  const sortRef = useSpotlightTarget('hotspots-sort', { enabled: !isInitialLoading });
  const filtersRef = useSpotlightTarget('hotspots-filters', { enabled: !isInitialLoading });
  const firstCardRef = useSpotlightTarget('hotspots-first-card', { enabled: !isInitialLoading });

  useTabTour(TOUR_IDS.hotspots, !isInitialLoading);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = hotspots.filter((spot) => {
      if (q) {
        const hay = `${spot.name} ${spot.district} ${spot.pickupTip}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filter === 'all') return true;
      if (filter === 'surge') return spot.level === 'surge' || spot.score >= 78;
      if (filter === 'rain') return spot.isRainy;
      return spot.category === filter;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'nearest') {
        return a.distanceKm - b.distanceKm;
      }
      if (sortBy === 'smart') {
        // PHV driver efficiency score: high crowd score penalized lightly by travel time
        const aVal = a.score - a.etaMinutes * 1.1;
        const bVal = b.score - b.etaMinutes * 1.1;
        return bVal - aVal;
      }
      return b.score - a.score;
    });
  }, [hotspots, query, filter, sortBy]);

  const handleOpenOnMap = (spotId: string) => {
    setSelectedHotspotId(spotId);
    router.push('/');
  };

  if (isInitialLoading) {
    return <TabSkeleton variant="hotspots" />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Hotspots Near Me</Text>
          <Text style={styles.subtitle}>
            {filtered.length} Singapore spots ranked for PHV earnings
          </Text>
        </View>
      </View>

      {/* Search & Sort Controls */}
      <View style={styles.controlsWrap}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color={COLORS.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search Orchard, Changi, MBS, CBD..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={16} color={COLORS.textMuted} />
            </Pressable>
          )}
        </View>

        <View ref={sortRef} collapsable={false} style={styles.sortRow}>
          {(
            [
              { key: 'smart', label: 'Best Earning/ETA', icon: 'flash-outline' },
              { key: 'score', label: 'Hottest Score', icon: 'flame-outline' },
              { key: 'nearest', label: 'Nearest', icon: 'navigate-outline' },
            ] as const
          ).map((item) => {
            const active = sortBy === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setSortBy(item.key)}
                style={[styles.sortBtn, active && styles.sortBtnActive]}
              >
                <Ionicons
                  name={item.icon}
                  size={13}
                  color={active ? COLORS.primary : COLORS.textSecondary}
                />
                <Text style={[styles.sortText, active && styles.sortTextActive]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View ref={filtersRef} collapsable={false}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {FILTER_KEYS.map((key) => {
              const active = filter === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => setFilter(key)}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                >
                  <Text
                    style={[styles.filterText, active && styles.filterTextActive]}
                  >
                    {CATEGORY_LABELS[key]}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* Ranked Hotspot Feed */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refreshData}
            tintColor={COLORS.primary}
          />
        }
        renderItem={({ item, index }) => (
          <View
            ref={index === 0 ? firstCardRef : undefined}
            collapsable={false}
          >
            <HotspotCard
              hotspot={item}
              rank={index + 1}
              preferredNavApp={settings.preferredNavApp}
              onCardPress={handleOpenOnMap}
            />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="search-outline" size={32} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No matching hotspots</Text>
            <Text style={styles.emptySub}>
              Try switching filters or clearing your search text.
            </Text>
          </View>
        }
      />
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
  controlsWrap: {
    gap: 9,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13.5,
  },
  sortRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
  },
  sortBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sortBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
  },
  sortText: {
    color: COLORS.textSecondary,
    fontSize: 11.5,
    fontWeight: '700',
  },
  sortTextActive: {
    color: COLORS.primary,
  },
  filterRow: {
    paddingHorizontal: 16,
    gap: 7,
  },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  filterText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  filterTextActive: {
    color: '#082F49',
    fontWeight: '800',
  },
  listContent: {
    padding: 14,
    gap: 12,
    paddingBottom: 28,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 6,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  emptySub: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
});
