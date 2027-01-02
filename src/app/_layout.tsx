import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { TourProvider } from 'guideway';
import { OnboardingModal } from '../components/OnboardingModal';
import { TourTooltip } from '../components/TourTooltip';
import { COLORS } from '../constants/theme';
import { SURGEPULSE_TOURS } from '../constants/tours';
import { CrowdProvider } from '../context/CrowdContext';

function AppShell() {
  const insets = useSafeAreaInsets();

  return (
    <TourProvider
      tours={SURGEPULSE_TOURS}
      insets={insets}
      colorScheme="dark"
      tooltipComponent={TourTooltip}
      overlayTapBehavior="next"
      theme={{
        overlayColor: 'rgba(6, 10, 18, 0.80)',
        accent: COLORS.primary,
        tooltip: {
          backgroundColor: COLORS.surface,
          titleColor: COLORS.text,
          textColor: COLORS.textSecondary,
          borderRadius: 18,
          maxWidth: 320,
        },
      }}
    >
      {/* Isolated stacking context so Guideway spotlight & tooltip always paint above Leaflet & bottom sheets */}
      <View style={styles.appLayer}>
        <CrowdProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: COLORS.bg },
            }}
          >
            <Stack.Screen name="(tabs)" />
          </Stack>
          <OnboardingModal />
        </CrowdProvider>
      </View>
    </TourProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppShell />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  appLayer: {
    flex: 1,
    zIndex: 0,
    backgroundColor: COLORS.bg,
  },
});
