import { Platform } from 'react-native';
import { Coordinates, TrafficIncident, WeatherAreaForecast } from '../types/crowd';

export interface TaxiApiResult {
  status: 'live' | 'fallback';
  taxis: Coordinates[];
  totalCount: number;
  timestamp: string | null;
}

export interface WeatherApiResult {
  status: 'live' | 'fallback';
  forecastsByArea: Record<string, WeatherAreaForecast>;
  allForecasts: WeatherAreaForecast[];
  validPeriod: string | null;
}

export interface LtaCrowdApiResult {
  status: 'live' | 'closed' | 'unconfigured' | 'fallback';
  stationCrowd: Record<string, 'h' | 'm' | 'l'>;
}

export interface LtaTrafficApiResult {
  status: 'live' | 'unconfigured' | 'fallback';
  incidents: TrafficIncident[];
}

const FETCH_TIMEOUT_MS = 7000;

async function fetchWithTimeout(
  url: string,
  options?: RequestInit,
  timeoutMs = FETCH_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function classifyRain(forecast: string): { isRainy: boolean; isHeavyRain: boolean } {
  const lower = forecast.toLowerCase();
  const isHeavyRain =
    lower.includes('heavy') || lower.includes('thundery') || lower.includes('thunder');
  const isRainy =
    isHeavyRain ||
    lower.includes('rain') ||
    lower.includes('shower') ||
    lower.includes('drizzle');
  return { isRainy, isHeavyRain };
}

/**
 * Fetches live available taxis across Singapore from Data.gov.sg (no API key needed).
 */
export async function fetchSingaporeTaxis(): Promise<TaxiApiResult> {
  try {
    const res = await fetchWithTimeout(
      'https://api.data.gov.sg/v1/transport/taxi-availability'
    );
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = await res.json();
    const feature = json?.features?.[0];
    const coords: [number, number][] = feature?.geometry?.coordinates ?? [];
    const taxis: Coordinates[] = coords
      .filter((pair) => Array.isArray(pair) && pair.length >= 2)
      .map(([lng, lat]) => ({ latitude: lat, longitude: lng }));

    return {
      status: 'live',
      taxis,
      totalCount: feature?.properties?.taxi_count ?? taxis.length,
      timestamp: feature?.properties?.timestamp ?? null,
    };
  } catch {
    return {
      status: 'fallback',
      taxis: generateSimulatedTaxis(),
      totalCount: 2480,
      timestamp: null,
    };
  }
}

/**
 * Fetches live 2-hour area weather forecasts from Singapore NEA via Data.gov.sg (no API key needed).
 */
export async function fetchSingaporeWeather(): Promise<WeatherApiResult> {
  try {
    const res = await fetchWithTimeout(
      'https://api.data.gov.sg/v1/environment/2-hour-weather-forecast'
    );
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = await res.json();
    const areaMeta: Record<string, { latitude: number; longitude: number }> = {};
    for (const meta of json?.area_metadata ?? []) {
      if (meta?.name && meta?.label_location) {
        areaMeta[meta.name] = {
          latitude: meta.label_location.latitude,
          longitude: meta.label_location.longitude,
        };
      }
    }

    const latest = json?.items?.[0];
    const rawForecasts: { area: string; forecast: string }[] = latest?.forecasts ?? [];
    const forecastsByArea: Record<string, WeatherAreaForecast> = {};
    const allForecasts: WeatherAreaForecast[] = [];

    for (const item of rawForecasts) {
      const { isRainy, isHeavyRain } = classifyRain(item.forecast);
      const entry: WeatherAreaForecast = {
        area: item.area,
        forecast: item.forecast,
        isRainy,
        isHeavyRain,
        latitude: areaMeta[item.area]?.latitude,
        longitude: areaMeta[item.area]?.longitude,
      };
      forecastsByArea[item.area.toLowerCase()] = entry;
      allForecasts.push(entry);
    }

    let validPeriod: string | null = null;
    if (latest?.valid_period?.start && latest?.valid_period?.end) {
      const start = new Date(latest.valid_period.start).toLocaleTimeString('en-SG', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const end = new Date(latest.valid_period.end).toLocaleTimeString('en-SG', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      validPeriod = `${start} – ${end}`;
    }

    return {
      status: 'live',
      forecastsByArea,
      allForecasts,
      validPeriod,
    };
  } catch {
    return buildSimulatedWeather();
  }
}

/**
 * Fetches live MRT station crowd density from LTA DataMall automatically using
 * developer-configured environment variables (no user API key entry needed).
 * - On Web: calls same-origin `/api/lta-crowd` (uses server `LTA_API_KEY`).
 * - On iOS/Android: uses hosted `${EXPO_PUBLIC_API_BASE_URL}/api/lta-crowd` if configured,
 *   otherwise falls back to direct LTA DataMall with `EXPO_PUBLIC_LTA_API_KEY` for local dev.
 */
export async function fetchLtaMrtCrowd(): Promise<LtaCrowdApiResult> {
  const apiBaseUrl = (process.env.EXPO_PUBLIC_API_BASE_URL ?? '').trim().replace(/\/+$/, '');
  const fallbackClientKey = (process.env.EXPO_PUBLIC_LTA_API_KEY ?? '').trim();

  // 1. Web (always same-origin proxy) or Mobile with hosted API proxy URL
  if (Platform.OS === 'web' || apiBaseUrl.length > 0) {
    const endpoint = Platform.OS === 'web' ? '/api/lta-crowd' : `${apiBaseUrl}/api/lta-crowd`;
    try {
      const res = await fetchWithTimeout(endpoint, { method: 'GET' });
      if (!res.ok) {
        return { status: 'fallback', stationCrowd: {} };
      }
      const json = (await res.json()) as {
        status?: 'live' | 'closed' | 'unconfigured' | 'fallback';
        stationCrowd?: Record<string, 'h' | 'm' | 'l'>;
      };
      return {
        status: json.status ?? 'fallback',
        stationCrowd: json.stationCrowd ?? {},
      };
    } catch {
      return { status: 'fallback', stationCrowd: {} };
    }
  }

  // 2. Mobile direct mode (local dev without a hosted API server)
  if (!fallbackClientKey) {
    return { status: 'unconfigured', stationCrowd: {} };
  }

  const lines = ['NSL', 'EWL', 'CCL', 'DTL', 'NEL', 'TEL'];
  const stationCrowd: Record<string, 'h' | 'm' | 'l'> = {};
  let anyHttpOk = false;
  let hasActiveCrowd = false;

  await Promise.all(
    lines.map(async (line) => {
      try {
        const res = await fetchWithTimeout(
          `https://datamall2.mytransport.sg/ltaodataservice/PCDRealTime?TrainLine=${line}`,
          {
            headers: {
              AccountKey: fallbackClientKey,
              accept: 'application/json',
            },
          }
        );
        if (!res.ok) return;
        anyHttpOk = true;
        const json = await res.json();
        const items: { Station: string; CrowdLevel: string }[] = json?.value ?? [];
        for (const item of items) {
          const level = item.CrowdLevel?.toLowerCase();
          if (level === 'h' || level === 'm' || level === 'l') {
            stationCrowd[item.Station] = level;
            hasActiveCrowd = true;
          }
        }
      } catch {
        // Ignore transient network issues per line
      }
    })
  );

  return {
    status: hasActiveCrowd ? 'live' : anyHttpOk ? 'closed' : 'fallback',
    stationCrowd,
  };
}

/**
 * Fetches live Singapore traffic incidents (accidents, breakdowns, heavy traffic, roadworks)
 * from LTA DataMall automatically via server proxy on Web / hosted API, or direct on mobile dev.
 */
export async function fetchLtaTrafficIncidents(): Promise<LtaTrafficApiResult> {
  const apiBaseUrl = (process.env.EXPO_PUBLIC_API_BASE_URL ?? '').trim().replace(/\/+$/, '');
  const fallbackClientKey = (process.env.EXPO_PUBLIC_LTA_API_KEY ?? '').trim();

  if (Platform.OS === 'web' || apiBaseUrl.length > 0) {
    const endpoint =
      Platform.OS === 'web' ? '/api/lta-traffic' : `${apiBaseUrl}/api/lta-traffic`;
    try {
      const res = await fetchWithTimeout(endpoint, { method: 'GET' });
      if (!res.ok) {
        return { status: 'fallback', incidents: [] };
      }
      const json = (await res.json()) as {
        status?: 'live' | 'unconfigured' | 'fallback';
        incidents?: TrafficIncident[];
      };
      return {
        status: json.status ?? 'fallback',
        incidents: Array.isArray(json.incidents) ? json.incidents : [],
      };
    } catch {
      return { status: 'fallback', incidents: [] };
    }
  }

  if (!fallbackClientKey) {
    return { status: 'unconfigured', incidents: [] };
  }

  try {
    const res = await fetchWithTimeout(
      'https://datamall2.mytransport.sg/ltaodataservice/TrafficIncidents',
      {
        headers: {
          AccountKey: fallbackClientKey,
          accept: 'application/json',
        },
      }
    );
    if (!res.ok) {
      return { status: 'fallback', incidents: [] };
    }
    const json = (await res.json()) as {
      value?: {
        Type?: string;
        Latitude?: number;
        Longitude?: number;
        Message?: string;
      }[];
    };
    const incidents: TrafficIncident[] = (json?.value ?? [])
      .filter(
        (item) =>
          typeof item.Latitude === 'number' &&
          typeof item.Longitude === 'number' &&
          typeof item.Message === 'string'
      )
      .map((item, idx) => ({
        id: `inc-${idx}-${item.Latitude}-${item.Longitude}`,
        type: item.Type ?? 'Misc.',
        message: item.Message ?? '',
        latitude: item.Latitude as number,
        longitude: item.Longitude as number,
      }));

    return { status: 'live', incidents };
  } catch {
    return { status: 'fallback', incidents: [] };
  }
}

export function buildSimulatedWeather(): WeatherApiResult {
  const sampleAreas: { area: string; forecast: string }[] = [
    { area: 'Downtown Core', forecast: 'Thundery Showers' },
    { area: 'Orchard', forecast: 'Moderate Rain' },
    { area: 'Singapore River', forecast: 'Light Showers' },
    { area: 'Kallang', forecast: 'Light Rain' },
    { area: 'Changi', forecast: 'Partly Cloudy' },
    { area: 'Tampines', forecast: 'Partly Cloudy' },
    { area: 'Jurong East', forecast: 'Heavy Thundery Showers' },
    { area: 'Bukit Merah', forecast: 'Light Showers' },
    { area: 'Outram', forecast: 'Moderate Rain' },
    { area: 'Rochor', forecast: 'Light Showers' },
    { area: 'Woodlands', forecast: 'Cloudy' },
    { area: 'Queenstown', forecast: 'Moderate Rain' },
    { area: 'Novena', forecast: 'Light Rain' },
    { area: 'Geylang', forecast: 'Partly Cloudy' },
    { area: 'Serangoon', forecast: 'Fair' },
  ];

  const forecastsByArea: Record<string, WeatherAreaForecast> = {};
  const allForecasts: WeatherAreaForecast[] = [];

  for (const item of sampleAreas) {
    const { isRainy, isHeavyRain } = classifyRain(item.forecast);
    const entry: WeatherAreaForecast = {
      area: item.area,
      forecast: item.forecast,
      isRainy,
      isHeavyRain,
    };
    forecastsByArea[item.area.toLowerCase()] = entry;
    allForecasts.push(entry);
  }

  return {
    status: 'fallback',
    forecastsByArea,
    allForecasts,
    validPeriod: 'Simulated 2-hr window',
  };
}

export function generateSimulatedTaxis(): Coordinates[] {
  // Deterministic realistic cluster of empty taxis across Singapore
  const clusters: { lat: number; lng: number; count: number; spread: number }[] = [
    { lat: 1.285, lng: 103.852, count: 22, spread: 0.018 }, // CBD
    { lat: 1.304, lng: 103.832, count: 14, spread: 0.015 }, // Orchard
    { lat: 1.358, lng: 103.989, count: 18, spread: 0.016 }, // Changi
    { lat: 1.333, lng: 103.742, count: 16, spread: 0.022 }, // Jurong East
    { lat: 1.353, lng: 103.945, count: 15, spread: 0.02 }, // Tampines
    { lat: 1.438, lng: 103.782, count: 14, spread: 0.024 }, // Woodlands
    { lat: 1.35, lng: 103.872, count: 16, spread: 0.02 }, // Serangoon / AMK
    { lat: 1.318, lng: 103.892, count: 12, spread: 0.018 }, // Paya Lebar
  ];

  const taxis: Coordinates[] = [];
  let seed = 42;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (const c of clusters) {
    for (let i = 0; i < c.count; i++) {
      taxis.push({
        latitude: c.lat + (nextRand() - 0.5) * c.spread,
        longitude: c.lng + (nextRand() - 0.5) * c.spread,
      });
    }
  }
  return taxis;
}
