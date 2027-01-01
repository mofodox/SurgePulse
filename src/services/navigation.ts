import { Linking, Platform } from 'react-native';
import { NavApp } from '../types/crowd';

export async function navigateToSpot(
  latitude: number,
  longitude: number,
  label: string,
  app: NavApp
): Promise<void> {
  const encodedLabel = encodeURIComponent(label);

  let primaryUrl = '';
  let fallbackUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;

  if (app === 'waze') {
    primaryUrl =
      Platform.OS === 'web'
        ? `https://waze.com/ul?ll=${latitude},${longitude}&navigate=yes`
        : `waze://?ll=${latitude},${longitude}&navigate=yes`;
    fallbackUrl = `https://waze.com/ul?ll=${latitude},${longitude}&navigate=yes`;
  } else if (app === 'apple' && Platform.OS === 'ios') {
    primaryUrl = `maps://?daddr=${latitude},${longitude}&q=${encodedLabel}&dirflg=d`;
  } else {
    primaryUrl =
      Platform.OS === 'android'
        ? `google.navigation:q=${latitude},${longitude}`
        : `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;
  }

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      window.open(primaryUrl || fallbackUrl, '_blank', 'noopener,noreferrer');
    } else {
      await Linking.openURL(primaryUrl || fallbackUrl);
    }
    return;
  }

  try {
    const canOpen = await Linking.canOpenURL(primaryUrl);
    if (canOpen) {
      await Linking.openURL(primaryUrl);
      return;
    }
  } catch {
    // Fallback to web maps URL
  }
  await Linking.openURL(fallbackUrl);
}
