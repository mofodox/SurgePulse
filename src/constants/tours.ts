import AsyncStorage from '@react-native-async-storage/async-storage';
import type { TourDefinition } from 'guideway';

export const TOUR_IDS = {
  radar: 'radar-tour',
  hotspots: 'hotspots-tour',
  predictors: 'predictors-tour',
  sources: 'sources-tour',
} as const;

export type TabTourId = (typeof TOUR_IDS)[keyof typeof TOUR_IDS];

const SEEN_PREFIX = '@surgepulse_tour_seen_v1:';

export async function hasSeenTabTour(tourId: TabTourId): Promise<boolean> {
  try {
    const val = await AsyncStorage.getItem(`${SEEN_PREFIX}${tourId}`);
    return val === '1';
  } catch {
    return false;
  }
}

export async function markTabTourSeen(tourId: TabTourId): Promise<void> {
  try {
    await AsyncStorage.setItem(`${SEEN_PREFIX}${tourId}`, '1');
  } catch {
    // Ignore storage errors
  }
}

export async function resetAllTabTours(): Promise<void> {
  try {
    const keys = Object.values(TOUR_IDS).map((id) => `${SEEN_PREFIX}${id}`);
    await AsyncStorage.multiRemove(keys);
  } catch {
    // Ignore storage errors
  }
}

export const SURGEPULSE_TOURS: TourDefinition[] = [
  {
    id: TOUR_IDS.radar,
    steps: [
      {
        id: 'radar-top-spots',
        title: 'Hottest Spots Quick-Jump',
        body: 'Tap any chip here to jump straight to Singapore’s top-scoring zones right now, ranked #1 to #7 live.',
        placement: 'bottom',
        cutout: { shape: 'rounded', padding: 4, radius: 12 },
      },
      {
        id: 'radar-taxi-toggle',
        title: 'Empty Taxi Supply Radar',
        body: 'Toggle live Data.gov.sg empty taxis (yellow dots). Few empty taxis in a busy zone signals less competition and stronger PHV surge.',
        placement: 'bottom',
        cutout: { shape: 'rounded', padding: 6, radius: 12 },
      },
      {
        id: 'radar-score',
        title: 'How to Read Demand Score',
        body: 'Scores run 12–99: 82+ Red = SURGE, 65–81 Orange = BUSY, 45–64 Yellow = MODERATE, under 45 Green = QUIET. Live rain, low taxi supply & MRT crowd boost it.',
        placement: 'top',
        cutout: { shape: 'circle', padding: 6 },
      },
      {
        id: 'radar-surge',
        title: 'Estimated Surge & Trend',
        body: 'Shows the estimated industry surge (1.1x–2.6x) across Grab, Gojek, Tada & Ryde plus whether demand is Rising, Peaking, Steady, or Cooling.',
        placement: 'top',
        cutout: { shape: 'rounded', padding: 6, radius: 12 },
      },
      {
        id: 'radar-fare',
        title: 'How Base Fare Estimation Works',
        body: 'Starts from each spot’s typical Singapore 1.0x trip fare (~S$14–S$45), then dynamically scales with live surge and late-night rates (00:00–05:59, +25% base lift).',
        placement: 'top',
        cutout: { shape: 'pill', padding: 6 },
      },
      {
        id: 'radar-sheet-handle',
        title: 'Drag Down for Summary Bar',
        body: 'Drag down (or tap Hide) anytime to shrink this card into a compact summary bar with a one-tap Go button while keeping the full map visible.',
        placement: 'top',
        cutout: { shape: 'rounded', padding: 4, radius: 12 },
      },
    ],
  },
  {
    id: TOUR_IDS.hotspots,
    steps: [
      {
        id: 'hotspots-sort',
        title: 'Smart PHV Sorting',
        body: 'Use Best Earning/ETA to balance high crowd score against driving time so you don’t burn fuel driving across the island for a slightly higher score.',
        placement: 'bottom',
        cutout: { shape: 'rounded', padding: 6, radius: 12 },
      },
      {
        id: 'hotspots-filters',
        title: 'Filter All 55 SG Hotspots',
        body: 'Narrow down instantly to Surge Only, Rain Boost, Airport, CBD, Malls, Nightlife, Tourist, or Heartland hubs.',
        placement: 'bottom',
        cutout: { shape: 'rounded', padding: 4, radius: 12 },
      },
      {
        id: 'hotspots-first-card',
        title: 'Live Signals & One-Tap Nav',
        body: 'Each card shows live surge, dynamic fare range (~S$), empty taxis nearby, and exact driveway pick-up tips. Tap Google Maps or Waze to head straight there.',
        placement: 'bottom',
        cutout: { shape: 'rounded', padding: 4, radius: 18 },
      },
    ],
  },
  {
    id: TOUR_IDS.predictors,
    steps: [
      {
        id: 'predictors-rain',
        title: 'NEA 2-Hr Rain Surge Zones',
        body: 'Live Singapore rain forecasts — light rain adds +12 and heavy thundery showers add +20 to nearby hotspot scores. Tap any rainy area to navigate there early.',
        placement: 'bottom',
        cutout: { shape: 'rounded', padding: 6, radius: 14 },
      },
      {
        id: 'predictors-windows',
        title: 'SG Daily Crowd Windows',
        body: 'Clock-accurate SGT schedules showing active & upcoming waves (Changi arrivals, CBD rush, Spectra, Garden Rhapsody, Night Safari & Clarke Quay closing).',
        placement: 'top',
        cutout: { shape: 'rounded', padding: 6, radius: 16 },
      },
      {
        id: 'predictors-traffic',
        title: 'Live LTA Traffic Incidents',
        body: 'Real-time expressway accidents, breakdowns & roadworks sorted by severity and distance from you so you avoid jams. Expand to see more than the top 3.',
        placement: 'top',
        cutout: { shape: 'rounded', padding: 6, radius: 14 },
      },
    ],
  },
  {
    id: TOUR_IDS.sources,
    steps: [
      {
        id: 'sources-feeds',
        title: 'Live Singapore Data Feeds',
        body: 'Check real-time health of Data.gov.sg Taxis, NEA Weather, LTA MRT Crowd (shows MRT CLOSED off-hours), and LTA Traffic — tap Sync Now anytime.',
        placement: 'bottom',
        cutout: { shape: 'rounded', padding: 6, radius: 16 },
      },
      {
        id: 'sources-gps-refresh',
        title: 'Live GPS & Auto-Refresh',
        body: 'Keep Live Phone GPS enabled for accurate km/ETA estimates and set how often feeds refresh. You can also replay all guides & tours below anytime.',
        placement: 'top',
        cutout: { shape: 'rounded', padding: 6, radius: 16 },
      },
    ],
  },
];
