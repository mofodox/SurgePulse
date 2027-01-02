import AsyncStorage from '@react-native-async-storage/async-storage';
import { DriverSettings } from '../types/crowd';

const SETTINGS_KEY = '@sg_crowd_checker_settings_v1';

export const DEFAULT_SETTINGS: DriverSettings = {
  preferredNavApp: 'google',
  dataMode: 'hybrid',
  autoRefreshMinutes: 3,
  useLiveGps: true,
  simulatedLocationId: 'orchard-ion',
  hasCompletedOnboarding: false,
};

export async function loadDriverSettings(): Promise<DriverSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return {
      ...DEFAULT_SETTINGS,
      ...JSON.parse(raw),
      dataMode: 'hybrid',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveDriverSettings(settings: DriverSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}
