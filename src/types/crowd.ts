export type CrowdLevel = 'surge' | 'high' | 'moderate' | 'quiet';

export type DemandTrend = 'rising' | 'peaking' | 'steady' | 'cooling';

export type HotspotCategory =
  | 'cbd'
  | 'airport'
  | 'mall'
  | 'nightlife'
  | 'event'
  | 'tourist'
  | 'hub'
  | 'checkpoint';

export type NavApp = 'google' | 'waze' | 'apple';

export type DataMode = 'hybrid' | 'simulated';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface HotspotBase {
  id: string;
  name: string;
  shortName: string;
  district: string;
  neaArea: string;
  category: HotspotCategory;
  latitude: number;
  longitude: number;
  pickupTip: string;
  mrtCodes: string[];
  avgFareSgd: [number, number];
  /** Base hourly demand curve (0..23) on weekdays (0..100) */
  weekdayCurve: number[];
  /** Base hourly demand curve (0..23) on weekends (0..100) */
  weekendCurve: number[];
}

export interface WeatherAreaForecast {
  area: string;
  forecast: string;
  isRainy: boolean;
  isHeavyRain: boolean;
  latitude?: number;
  longitude?: number;
}

export interface LiveApiStatus {
  taxiApi: 'live' | 'fallback' | 'loading' | 'disabled';
  weatherApi: 'live' | 'fallback' | 'loading' | 'disabled';
  ltaApi: 'live' | 'closed' | 'unconfigured' | 'fallback' | 'disabled';
  ltaTrafficApi: 'live' | 'unconfigured' | 'fallback' | 'disabled';
  totalTaxisIslandwide: number;
  lastUpdatedAt: number | null;
  weatherValidPeriod: string | null;
}

export interface TrafficIncident {
  id: string;
  type: string;
  message: string;
  latitude: number;
  longitude: number;
}

export interface SurgeEvent {
  id: string;
  title: string;
  venue: string;
  hotspotId: string;
  category: 'show' | 'flight_wave' | 'rush' | 'nightlife' | 'supper' | 'attraction';
  timeWindowLabel: string;
  minutesToPeak: number;
  isActiveNow: boolean;
  surgeEstimate: string;
  tip: string;
}

export interface EnrichedHotspot extends HotspotBase {
  score: number; // 0..100 composite earning/crowd score
  level: CrowdLevel;
  trend: DemandTrend;
  estimatedSurge: string;
  estimatedFareSgd: [number, number];
  estimatedWaitLabel: string;
  estimatedWaitTier: 'fast' | 'moderate' | 'slow';
  isLateNightRate: boolean;
  nearbyTaxis: number;
  supplyStatus: 'scarce' | 'balanced' | 'crowded';
  weatherForecast: string;
  isRainy: boolean;
  isHeavyRain: boolean;
  mrtCrowdLevel: 'h' | 'm' | 'l' | null;
  distanceKm: number;
  etaMinutes: number;
  reasons: string[];
  activeEventTitle?: string;
}

export interface DriverSettings {
  preferredNavApp: NavApp;
  dataMode: DataMode;
  autoRefreshMinutes: number;
  useLiveGps: boolean;
  simulatedLocationId: string;
  hasCompletedOnboarding: boolean;
}
