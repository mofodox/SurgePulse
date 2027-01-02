import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';
import * as Location from 'expo-location';
import {
  buildScheduledCrowdWindows,
  SINGAPORE_HOTSPOTS,
} from '../constants/singaporeHotspots';
import { computeEnrichedHotspots } from '../services/crowdEngine';
import {
  buildSimulatedWeather,
  fetchLtaMrtCrowd,
  fetchLtaTrafficIncidents,
  fetchSingaporeTaxis,
  fetchSingaporeWeather,
  generateSimulatedTaxis,
} from '../services/liveApis';
import {
  DEFAULT_SETTINGS,
  loadDriverSettings,
  saveDriverSettings,
} from '../services/storage';
import {
  Coordinates,
  DriverSettings,
  EnrichedHotspot,
  LiveApiStatus,
  SurgeEvent,
  TrafficIncident,
  WeatherAreaForecast,
} from '../types/crowd';

interface CrowdContextValue {
  hotspots: EnrichedHotspot[];
  taxis: Coordinates[];
  weatherForecasts: WeatherAreaForecast[];
  trafficIncidents: TrafficIncident[];
  events: SurgeEvent[];
  apiStatus: LiveApiStatus;
  settings: DriverSettings;
  userLocation: Coordinates;
  locationSource: 'gps' | 'simulated';
  selectedHotspotId: string | null;
  setSelectedHotspotId: (id: string | null) => void;
  isRefreshing: boolean;
  settingsLoaded: boolean;
  refreshData: () => Promise<void>;
  updateSettings: (partial: Partial<DriverSettings>) => Promise<void>;
  requestGpsLocation: () => Promise<void>;
}

const CROWD_CONTEXT_KEY = Symbol.for('surgepulse.CrowdContext');
const globalContextStore = globalThis as Record<
  symbol,
  React.Context<CrowdContextValue | null> | undefined
>;
const CrowdContext: React.Context<CrowdContextValue | null> =
  globalContextStore[CROWD_CONTEXT_KEY] ??
  (globalContextStore[CROWD_CONTEXT_KEY] =
    createContext<CrowdContextValue | null>(null));

function getSimulatedCoords(spotId: string): Coordinates {
  const spot = SINGAPORE_HOTSPOTS.find((h) => h.id === spotId) ?? SINGAPORE_HOTSPOTS[4];
  return { latitude: spot.latitude, longitude: spot.longitude };
}

export function CrowdProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<DriverSettings>(DEFAULT_SETTINGS);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  const [taxis, setTaxis] = useState<Coordinates[]>(() => generateSimulatedTaxis());
  const [forecastsByArea, setForecastsByArea] = useState<
    Record<string, WeatherAreaForecast>
  >(() => buildSimulatedWeather().forecastsByArea);
  const [allForecasts, setAllForecasts] = useState<WeatherAreaForecast[]>(
    () => buildSimulatedWeather().allForecasts
  );
  const [stationCrowd, setStationCrowd] = useState<Record<string, 'h' | 'm' | 'l'>>({});
  const [trafficIncidents, setTrafficIncidents] = useState<TrafficIncident[]>([]);
  const [now, setNow] = useState<Date>(() => new Date());

  const [apiStatus, setApiStatus] = useState<LiveApiStatus>({
    taxiApi: 'loading',
    weatherApi: 'loading',
    ltaApi: 'unconfigured',
    ltaTrafficApi: 'unconfigured',
    totalTaxisIslandwide: 2480,
    lastUpdatedAt: null,
    weatherValidPeriod: null,
  });

  const [gpsLocation, setGpsLocation] = useState<Coordinates | null>(null);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>('mbs');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Hydrate persisted settings
  useEffect(() => {
    let mounted = true;
    (async () => {
      const loadedSettings = await loadDriverSettings();
      if (!mounted) return;
      setSettings(loadedSettings);
      setSettingsLoaded(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const requestGpsLocation = useCallback(async () => {
    try {
      if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              const { latitude, longitude } = pos.coords;
              if (
                latitude >= 1.15 &&
                latitude <= 1.5 &&
                longitude >= 103.55 &&
                longitude <= 104.1
              ) {
                setGpsLocation({ latitude, longitude });
              }
            },
            () => {
              // Keep simulated Singapore location
            },
            { timeout: 4000 }
          );
        }
        return;
      }

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = loc.coords;
      if (
        latitude >= 1.15 &&
        latitude <= 1.5 &&
        longitude >= 103.55 &&
        longitude <= 104.1
      ) {
        setGpsLocation({ latitude, longitude });
      }
    } catch {
      // Gracefully fall back to simulated Singapore location
    }
  }, []);

  useEffect(() => {
    if (!settingsLoaded || !settings.useLiveGps) return;
    const timer = setTimeout(() => {
      void requestGpsLocation();
    }, 0);
    return () => clearTimeout(timer);
  }, [settingsLoaded, settings.useLiveGps, requestGpsLocation]);

  const refreshData = useCallback(async () => {
    setIsRefreshing(true);
    const currentNow = new Date();
    setNow(currentNow);

    if (settings.dataMode === 'simulated') {
      const simWeather = buildSimulatedWeather();
      const simTaxis = generateSimulatedTaxis();
      setTaxis(simTaxis);
      setForecastsByArea(simWeather.forecastsByArea);
      setAllForecasts(simWeather.allForecasts);
      setStationCrowd({});
      setTrafficIncidents([]);
      setApiStatus({
        taxiApi: 'disabled',
        weatherApi: 'disabled',
        ltaApi: 'disabled',
        ltaTrafficApi: 'disabled',
        totalTaxisIslandwide: 2480,
        lastUpdatedAt: currentNow.getTime(),
        weatherValidPeriod: simWeather.validPeriod,
      });
      setIsRefreshing(false);
      return;
    }

    const [taxiRes, weatherRes, ltaRes, trafficRes] = await Promise.all([
      fetchSingaporeTaxis(),
      fetchSingaporeWeather(),
      fetchLtaMrtCrowd(),
      fetchLtaTrafficIncidents(),
    ]);

    setTaxis(taxiRes.taxis);
    setForecastsByArea(weatherRes.forecastsByArea);
    setAllForecasts(weatherRes.allForecasts);
    setStationCrowd(ltaRes.stationCrowd);
    setTrafficIncidents(trafficRes.incidents);
    setApiStatus({
      taxiApi: taxiRes.status,
      weatherApi: weatherRes.status,
      ltaApi: ltaRes.status,
      ltaTrafficApi: trafficRes.status,
      totalTaxisIslandwide: taxiRes.totalCount,
      lastUpdatedAt: currentNow.getTime(),
      weatherValidPeriod: weatherRes.validPeriod,
    });
    setIsRefreshing(false);
  }, [settings.dataMode]);

  // Initial fetch & auto-refresh timer
  useEffect(() => {
    if (!settingsLoaded) return;
    const initialTimer = setTimeout(() => {
      void refreshData();
    }, 0);
    const intervalMs = Math.max(1, settings.autoRefreshMinutes) * 60_000;
    const timer = setInterval(() => {
      void refreshData();
    }, intervalMs);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(timer);
    };
  }, [settingsLoaded, settings.autoRefreshMinutes, refreshData]);

  const userLocation = useMemo<Coordinates>(() => {
    if (settings.useLiveGps && gpsLocation) {
      return gpsLocation;
    }
    return getSimulatedCoords(settings.simulatedLocationId);
  }, [settings.useLiveGps, settings.simulatedLocationId, gpsLocation]);

  const locationSource: 'gps' | 'simulated' =
    settings.useLiveGps && gpsLocation ? 'gps' : 'simulated';

  const events = useMemo(() => buildScheduledCrowdWindows(now), [now]);

  const hotspots = useMemo(
    () =>
      computeEnrichedHotspots({
        hotspots: SINGAPORE_HOTSPOTS,
        userLocation,
        taxis,
        forecastsByArea,
        stationCrowd,
        events,
        now,
      }),
    [userLocation, taxis, forecastsByArea, stationCrowd, events, now]
  );

  const updateSettings = useCallback(
    async (partial: Partial<DriverSettings>) => {
      const next = { ...settings, ...partial };
      setSettings(next);
      await saveDriverSettings(next);
    },
    [settings]
  );

  const value = useMemo<CrowdContextValue>(
    () => ({
      hotspots,
      taxis,
      weatherForecasts: allForecasts,
      trafficIncidents,
      events,
      apiStatus,
      settings,
      userLocation,
      locationSource,
      selectedHotspotId,
      setSelectedHotspotId,
      isRefreshing,
      settingsLoaded,
      refreshData,
      updateSettings,
      requestGpsLocation,
    }),
    [
      hotspots,
      taxis,
      allForecasts,
      trafficIncidents,
      events,
      apiStatus,
      settings,
      userLocation,
      locationSource,
      selectedHotspotId,
      isRefreshing,
      settingsLoaded,
      refreshData,
      updateSettings,
      requestGpsLocation,
    ]
  );

  return <CrowdContext.Provider value={value}>{children}</CrowdContext.Provider>;
}

export function useCrowd() {
  const ctx = useContext(CrowdContext);
  if (!ctx) {
    throw new Error('useCrowd must be used inside CrowdProvider');
  }
  return ctx;
}
