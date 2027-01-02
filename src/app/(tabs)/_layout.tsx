import React, { Suspense } from 'react';
import { StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { TabSkeleton } from '../../components/TabSkeleton';
import { COLORS } from '../../constants/theme';

export default function TabsLayout() {
  return (
    <View style={styles.root}>
      <Suspense fallback={<TabSkeleton variant="generic" />}>
        <Tabs
          screenOptions={{
            headerShown: false,
            sceneStyle: { backgroundColor: COLORS.bg },
            animation: 'fade',
            tabBarStyle: {
              backgroundColor: COLORS.surface,
              borderTopColor: COLORS.border,
              borderTopWidth: 1,
              height: 64,
              paddingBottom: 8,
              paddingTop: 6,
            },
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.textMuted,
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '700',
            },
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'SurgePulse — Radar Map',
              tabBarLabel: 'Radar Map',
              tabBarIcon: ({ color, size }) => (
                <Ionicons
                  name="map"
                  size={size}
                  color={typeof color === 'string' ? color : COLORS.textMuted}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="hotspots"
            options={{
              title: 'SurgePulse — Hotspots',
              tabBarLabel: 'Hotspots',
              tabBarIcon: ({ color, size }) => (
                <Ionicons
                  name="flame"
                  size={size}
                  color={typeof color === 'string' ? color : COLORS.textMuted}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="predictors"
            options={{
              title: 'SurgePulse — Predictors',
              tabBarLabel: 'Predictors',
              tabBarIcon: ({ color, size }) => (
                <Ionicons
                  name="thunderstorm"
                  size={size}
                  color={typeof color === 'string' ? color : COLORS.textMuted}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="settings"
            options={{
              title: 'SurgePulse — Sources',
              tabBarLabel: 'Sources',
              tabBarIcon: ({ color, size }) => (
                <Ionicons
                  name="options"
                  size={size}
                  color={typeof color === 'string' ? color : COLORS.textMuted}
                />
              ),
            }}
          />
        </Tabs>
      </Suspense>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
});
