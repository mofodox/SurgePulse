import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { TooltipRenderProps } from 'guideway';
import { COLORS } from '../constants/theme';

export function TourTooltip({
  step,
  stepIndex,
  totalSteps,
  progress,
  isFirst,
  isLast,
  next,
  back,
  skip,
}: TooltipRenderProps) {
  return (
    <View style={styles.card}>
      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.max(10, Math.round(progress * 100))}%` },
          ]}
        />
      </View>

      {/* Header row */}
      <View style={styles.headerRow}>
        <View style={styles.badge}>
          <Ionicons name="compass" size={12} color={COLORS.primary} />
          <Text style={styles.badgeText}>
            TIP {stepIndex + 1} OF {totalSteps}
          </Text>
        </View>
        <Pressable onPress={skip} hitSlop={8}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </View>

      {step.title ? <Text style={styles.title}>{step.title}</Text> : null}
      {typeof step.body === 'string' ? (
        <Text style={styles.body}>{step.body}</Text>
      ) : (
        step.body ?? null
      )}

      {/* Actions */}
      <View style={styles.actions}>
        {!isFirst ? (
          <Pressable
            onPress={back}
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.85 }]}
          >
            <Ionicons name="arrow-back" size={14} color={COLORS.text} />
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        ) : (
          <View />
        )}

        <Pressable
          onPress={next}
          style={({ pressed }) => [styles.nextBtn, pressed && { opacity: 0.9 }]}
        >
          <Text style={styles.nextText}>{isLast ? 'Got it' : 'Next'}</Text>
          <Ionicons
            name={isLast ? 'checkmark' : 'arrow-forward'}
            size={14}
            color="#052E16"
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.5)',
    padding: 15,
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.6,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 14,
  },
  progressTrack: {
    height: 3,
    borderRadius: 999,
    backgroundColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 999,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  skipText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  body: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    gap: 8,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  backText: {
    color: COLORS.text,
    fontSize: 12.5,
    fontWeight: '700',
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
  },
  nextText: {
    color: '#052E16',
    fontSize: 13,
    fontWeight: '900',
  },
});
