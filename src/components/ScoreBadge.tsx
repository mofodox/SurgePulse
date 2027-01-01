import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LEVEL_META } from '../constants/theme';
import { CrowdLevel } from '../types/crowd';

interface ScoreBadgeProps {
  score: number;
  level: CrowdLevel;
  size?: 'sm' | 'md' | 'lg';
}

export function ScoreBadge({ score, level, size = 'md' }: ScoreBadgeProps) {
  const meta = LEVEL_META[level];
  const dims = size === 'lg' ? 58 : size === 'sm' ? 38 : 48;
  const fontSize = size === 'lg' ? 20 : size === 'sm' ? 13 : 17;
  const subSize = size === 'lg' ? 9 : 8;

  return (
    <View
      style={[
        styles.circle,
        {
          width: dims,
          height: dims,
          borderRadius: dims / 2,
          backgroundColor: meta.softBg,
          borderColor: meta.color,
        },
      ]}
    >
      <Text style={[styles.score, { fontSize, color: meta.color }]}>{score}</Text>
      {size !== 'sm' && (
        <Text style={[styles.label, { fontSize: subSize, color: meta.color }]}>
          {meta.shortLabel}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: {
    fontWeight: '800',
    lineHeight: 20,
  },
  label: {
    fontWeight: '700',
    letterSpacing: 0.4,
    marginTop: 1,
  },
});
