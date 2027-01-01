import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';
import { CrowdProvider } from '../context/CrowdContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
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
      </CrowdProvider>
    </SafeAreaProvider>
  );
}
