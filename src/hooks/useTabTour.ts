import React, { useCallback, useEffect, useRef } from 'react';
import type { ScrollView, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useTour, useTourTarget } from 'guideway';
import {
  hasSeenTabTour,
  markTabTourSeen,
  type TabTourId,
} from '../constants/tours';
import { useCrowd } from '../context/CrowdContext';

type ViewRef = React.RefObject<React.ComponentRef<typeof View> | null>;
type ScrollViewRef = React.RefObject<React.ComponentRef<typeof ScrollView> | null>;

interface SpotlightTargetOptions {
  scrollRef?: ScrollViewRef;
  index?: number;
  enabled?: boolean;
}

/**
 * React Native 0.88-typed wrapper around Guideway's `useTourTarget`.
 * Passes an empty id when `enabled === false` so disabled targets never delete
 * another active component's registration for the same stepId.
 */
export function useSpotlightTarget(
  stepId: string,
  options?: SpotlightTargetOptions
): ViewRef {
  const isEnabled = options?.enabled ?? true;
  return useTourTarget(
    isEnabled ? stepId : '',
    options as Parameters<typeof useTourTarget>[1]
  ) as unknown as ViewRef;
}

/**
 * Automatically starts a tab's Guideway spotlight tour ONCE on the user's
 * first visit to that tab (after initial welcome onboarding is complete).
 */
export function useTabTour(tourId: TabTourId, ready = true) {
  const { settings, settingsLoaded } = useCrowd();
  const tour = useTour();
  const tourRef = useRef(tour);

  useEffect(() => {
    tourRef.current = tour;
  }, [tour]);

  useFocusEffect(
    useCallback(() => {
      if (!settingsLoaded || !settings.hasCompletedOnboarding || !ready) {
        return;
      }

      let cancelled = false;
      let timer: ReturnType<typeof setTimeout> | undefined;

      (async () => {
        if (tourRef.current.isActive) return;
        const seen = await hasSeenTabTour(tourId);
        if (cancelled || seen || tourRef.current.isActive) return;

        await markTabTourSeen(tourId);
        timer = setTimeout(() => {
          if (!cancelled && !tourRef.current.isActive) {
            tourRef.current.start(tourId);
          }
        }, 420);
      })();

      return () => {
        cancelled = true;
        if (timer) clearTimeout(timer);
      };
    }, [tourId, ready, settingsLoaded, settings.hasCompletedOnboarding])
  );
}
