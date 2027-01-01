import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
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
          title: 'Radar Map',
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
          title: 'Hotspots',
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
          title: 'Predictors',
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
          title: 'Sources',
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
  );
}
