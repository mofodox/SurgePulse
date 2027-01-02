import {
  Coordinates,
  CrowdLevel,
  DemandTrend,
  EnrichedHotspot,
  HotspotBase,
  SurgeEvent,
  WeatherAreaForecast,
} from '../types/crowd';

const EARTH_RADIUS_KM = 6371;

export function haversineKm(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function estimateDriveMinutes(distanceKm: number): number {
  // Average Singapore city driving speed ~28 km/h including traffic lights
  return Math.max(2, Math.round((distanceKm / 28) * 60));
}

export function formatLastUpdated(
  timestampMs: number | null,
  includeSeconds = false
): string {
  if (!timestampMs) return 'Syncing...';
  const sgt = new Date(timestampMs + 8 * 60 * 60_000);
  const hours = String(sgt.getUTCHours()).padStart(2, '0');
  const mins = String(sgt.getUTCMinutes()).padStart(2, '0');
  const secs = String(sgt.getUTCSeconds()).padStart(2, '0');
  return includeSeconds ? `${hours}:${mins}:${secs}` : `${hours}:${mins}`;
}

export function scoreToLevel(score: number): CrowdLevel {
  if (score >= 82) return 'surge';
  if (score >= 65) return 'high';
  if (score >= 45) return 'moderate';
  return 'quiet';
}

export function scoreToSurgeRange(score: number): [number, number] {
  if (score >= 90) return [2.0, 2.6];
  if (score >= 82) return [1.6, 2.1];
  if (score >= 70) return [1.3, 1.6];
  if (score >= 55) return [1.1, 1.3];
  return [1.0, 1.0];
}

export function scoreToSurgeLabel(score: number): string {
  const [min, max] = scoreToSurgeRange(score);
  if (min === 1.0 && max === 1.0) return '1.0x Base';
  return `${min.toFixed(1)}x – ${max.toFixed(1)}x`;
}

export function computeEstimatedFareRange(
  baseFareSgd: [number, number],
  score: number,
  sgtHour: number
): { estimatedFareSgd: [number, number]; isLateNightRate: boolean } {
  const [surgeMin, surgeMax] = scoreToSurgeRange(score);
  const isLateNightRate = sgtHour >= 0 && sgtHour < 6;

  // Singapore late-night (12 AM – 6 AM) lifts base fares ~25%, moderating slightly when surge is already high
  const nightBoostMin = isLateNightRate ? (surgeMin > 1.0 ? 1.15 : 1.25) : 1.0;
  const nightBoostMax = isLateNightRate ? (surgeMax > 1.0 ? 1.12 : 1.25) : 1.0;

  // Blend upper surge multiplier (65%) since baseMax already reflects longer-distance trips
  const effMin = Math.min(2.35, surgeMin * nightBoostMin);
  const effMax = Math.min(2.35, (1 + (surgeMax - 1) * 0.65) * nightBoostMax);

  const minFare = Math.round(baseFareSgd[0] * effMin);
  const maxFare = Math.max(minFare + 6, Math.round(baseFareSgd[1] * effMax));

  return {
    estimatedFareSgd: [minFare, maxFare],
    isLateNightRate,
  };
}

/**
 * Estimates PHV driver waiting time for the next job ping based on:
 * 1. Composite demand score (12..99)
 * 2. Live nearby empty vehicle competition (Data.gov.sg empty taxis within 1.5km)
 * 3. Live rain urgency (rain speeds up rider bookings)
 */
export function computeEstimatedJobWait(
  score: number,
  nearbyTaxis: number,
  isRainy: boolean,
  isHeavyRain: boolean
): { estimatedWaitLabel: string; estimatedWaitTier: 'fast' | 'moderate' | 'slow' } {
  // Base expected wait minutes from demand score
  let minWait = 12;
  let maxWait = 20;

  if (score >= 90) {
    minWait = 1;
    maxWait = 2;
  } else if (score >= 82) {
    minWait = 1;
    maxWait = 3;
  } else if (score >= 70) {
    minWait = 3;
    maxWait = 6;
  } else if (score >= 58) {
    minWait = 5;
    maxWait = 9;
  } else if (score >= 45) {
    minWait = 8;
    maxWait = 13;
  } else {
    minWait = 13;
    maxWait = 22;
  }

  // Competition penalty when many empty vehicles are already staged nearby
  if (nearbyTaxis >= 120) {
    minWait += 3;
    maxWait += 5;
  } else if (nearbyTaxis >= 50) {
    minWait += 2;
    maxWait += 3;
  } else if (nearbyTaxis >= 25) {
    minWait += 1;
    maxWait += 2;
  } else if (nearbyTaxis <= 8 && score >= 60) {
    // Low supply in a busy zone = near-instant match
    minWait = Math.max(1, minWait - 1);
    maxWait = Math.max(2, maxWait - 1);
  }

  // Rain urgency trims wait times
  if (isHeavyRain) {
    minWait = Math.max(1, Math.round(minWait * 0.7));
    maxWait = Math.max(minWait + 1, Math.round(maxWait * 0.72));
  } else if (isRainy) {
    minWait = Math.max(1, Math.round(minWait * 0.85));
    maxWait = Math.max(minWait + 1, Math.round(maxWait * 0.85));
  }

  const estimatedWaitTier: 'fast' | 'moderate' | 'slow' =
    maxWait <= 5 ? 'fast' : maxWait <= 11 ? 'moderate' : 'slow';

  const estimatedWaitLabel =
    minWait >= 15 ? '~15+ min' : `~${minWait}–${maxWait} min`;

  return { estimatedWaitLabel, estimatedWaitTier };
}

interface ComputeParams {
  hotspots: HotspotBase[];
  userLocation: Coordinates;
  taxis: Coordinates[];
  forecastsByArea: Record<string, WeatherAreaForecast>;
  stationCrowd: Record<string, 'h' | 'm' | 'l'>;
  events: SurgeEvent[];
  now: Date;
}

export function computeEnrichedHotspots(params: ComputeParams): EnrichedHotspot[] {
  const {
    hotspots,
    userLocation,
    taxis,
    forecastsByArea,
    stationCrowd,
    events,
    now,
  } = params;

  // Evaluate hour & weekday/weekend in Singapore Time (UTC+8)
  const sgtDate = new Date(now.getTime() + 8 * 60 * 60_000);
  const hour = sgtDate.getUTCHours();
  const nextHour = (hour + 1) % 24;
  const day = sgtDate.getUTCDay();
  const isWeekend = day === 0 || day === 6 || (day === 5 && hour >= 18);

  return hotspots
    .map((spot) => {
      const curve = isWeekend ? spot.weekendCurve : spot.weekdayCurve;
      const baseDemand = curve[hour] ?? 55;
      const nextDemand = curve[nextHour] ?? 55;

      // 1. Nearby available taxis within 1.5km radius
      let nearbyTaxis = 0;
      for (const taxi of taxis) {
        if (
          Math.abs(taxi.latitude - spot.latitude) <= 0.016 &&
          Math.abs(taxi.longitude - spot.longitude) <= 0.016
        ) {
          if (haversineKm(spot, taxi) <= 1.5) {
            nearbyTaxis += 1;
          }
        }
      }

      // 2. Weather lookup
      const weather = forecastsByArea[spot.neaArea.toLowerCase()];
      const weatherForecast = weather?.forecast ?? 'Partly Cloudy';
      const isRainy = weather?.isRainy ?? false;
      const isHeavyRain = weather?.isHeavyRain ?? false;

      // 3. LTA MRT crowd lookup (highest crowd among nearby station codes)
      let mrtCrowdLevel: 'h' | 'm' | 'l' | null = null;
      for (const code of spot.mrtCodes) {
        const lvl = stationCrowd[code];
        if (lvl === 'h') {
          mrtCrowdLevel = 'h';
          break;
        }
        if (lvl === 'm') {
          mrtCrowdLevel = 'm';
        } else if (lvl === 'l' && !mrtCrowdLevel) {
          mrtCrowdLevel = 'l';
        }
      }

      // 4. Active or imminent Singapore crowd window at this hotspot
      const matchingEvent = events.find(
        (e) => e.hotspotId === spot.id && (e.isActiveNow || e.minutesToPeak <= 45)
      );

      // Composite score calculation
      let score = baseDemand;
      const reasons: string[] = [];

      // Weather boost
      if (isHeavyRain) {
        score += 20;
        reasons.push(`${weatherForecast} surge boost`);
      } else if (isRainy) {
        score += 12;
        reasons.push(`${weatherForecast} demand lift`);
      }

      // Supply gap adjustment (low empty taxis near high demand = strong PHV surge!)
      let supplyStatus: 'scarce' | 'balanced' | 'crowded' = 'balanced';
      if (nearbyTaxis <= 8) {
        supplyStatus = 'scarce';
        if (baseDemand >= 55) {
          score += 10;
          reasons.push(`Low taxi supply (${nearbyTaxis} empty nearby)`);
        }
      } else if (nearbyTaxis >= 35) {
        supplyStatus = 'crowded';
        score -= 5;
      }

      // LTA MRT station crowd boost
      if (mrtCrowdLevel === 'h') {
        score += 10;
        reasons.push('MRT station high crowd');
      } else if (mrtCrowdLevel === 'm') {
        score += 4;
      }

      // Scheduled Singapore crowd window boost (only when active now or starting within 45 mins)
      if (matchingEvent) {
        const eventBoost = matchingEvent.isActiveNow ? 14 : 10;
        score += eventBoost;
        reasons.push(
          matchingEvent.isActiveNow
            ? `${matchingEvent.title} (Active now)`
            : `${matchingEvent.title} in ${matchingEvent.minutesToPeak}m`
        );
      }

      // Clamp 12..99
      score = Math.max(12, Math.min(99, Math.round(score)));

      // Determine trend
      let trend: DemandTrend = 'steady';
      const delta = nextDemand - baseDemand;
      if (matchingEvent && matchingEvent.minutesToPeak <= 45) {
        trend = 'rising';
      } else if (score >= 85 && delta >= -4) {
        trend = 'peaking';
      } else if (delta >= 6) {
        trend = 'rising';
      } else if (delta <= -8) {
        trend = 'cooling';
      }

      if (reasons.length === 0) {
        if (score >= 75) {
          reasons.push(isWeekend ? 'Weekend peak crowd flow' : 'Peak hour rider demand');
        } else if (score >= 55) {
          reasons.push('Steady commuter & mall traffic');
        } else {
          reasons.push('Off-peak window — light demand');
        }
      }

      const distanceKm = Number(haversineKm(userLocation, spot).toFixed(1));
      const etaMinutes = estimateDriveMinutes(distanceKm);
      const { estimatedFareSgd, isLateNightRate } = computeEstimatedFareRange(
        spot.avgFareSgd,
        score,
        hour
      );
      const { estimatedWaitLabel, estimatedWaitTier } = computeEstimatedJobWait(
        score,
        nearbyTaxis,
        isRainy,
        isHeavyRain
      );

      return {
        ...spot,
        score,
        level: scoreToLevel(score),
        trend,
        estimatedSurge: scoreToSurgeLabel(score),
        estimatedFareSgd,
        estimatedWaitLabel,
        estimatedWaitTier,
        isLateNightRate,
        nearbyTaxis,
        supplyStatus,
        weatherForecast,
        isRainy,
        isHeavyRain,
        mrtCrowdLevel,
        distanceKm,
        etaMinutes,
        reasons: reasons.slice(0, 3),
        activeEventTitle: matchingEvent?.title,
      };
    })
    .sort((a, b) => b.score - a.score);
}
