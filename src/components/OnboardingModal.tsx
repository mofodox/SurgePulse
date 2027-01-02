import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, LEVEL_META } from '../constants/theme';
import { useCrowd } from '../context/CrowdContext';
import { CrowdLevel } from '../types/crowd';
import logoSource from '../../assets/logo-gradient-compressed.png';

const TOTAL_STEPS = 3;

const LEVEL_PREVIEW: { level: CrowdLevel; range: string; surge: string }[] = [
  { level: 'surge', range: '82 – 99', surge: '1.6x – 2.6x' },
  { level: 'high', range: '65 – 81', surge: '1.1x – 1.6x' },
  { level: 'moderate', range: '45 – 64', surge: '1.0x – 1.3x' },
  { level: 'quiet', range: '12 – 44', surge: '1.0x Base' },
];

export function OnboardingModal() {
  const { settings, settingsLoaded, updateSettings, requestGpsLocation } = useCrowd();
  const [step, setStep] = useState(0);

  const visible = settingsLoaded && !settings.hasCompletedOnboarding;

  const handleFinish = async () => {
    await updateSettings({ hasCompletedOnboarding: true });
    if (settings.useLiveGps) {
      void requestGpsLocation();
    }
    setStep(0);
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1);
    } else {
      void handleFinish();
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep((s) => s - 1);
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={false}
      statusBarTranslucent
      onRequestClose={() => void handleFinish()}
    >
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {/* Top Bar */}
        <View style={styles.topBar}>
          <Text style={styles.stepCounter}>
            {step + 1} / {TOTAL_STEPS}
          </Text>
          <Pressable
            onPress={() => void handleFinish()}
            style={styles.skipBtn}
            accessibilityLabel="Skip onboarding"
          >
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

        {/* Slide Body */}
        <ScrollView
          contentContainerStyle={styles.scrollBody}
          showsVerticalScrollIndicator={false}
        >
          {step === 0 && (
            <View style={styles.slide}>
              <View style={styles.heroLogoRing}>
                <View style={styles.heroLogoInner}>
                  <Image
                    source={logoSource}
                    style={styles.heroLogoImg}
                    resizeMode="contain"
                    accessibilityLabel="SurgePulse logo"
                  />
                </View>
              </View>

              <Text style={styles.brandHeading}>
                Welcome to Surge<Text style={styles.brandAccent}>Pulse</Text>
              </Text>
              <Text style={styles.heroTagline}>
                Singapore’s live PHV crowd & surge radar — built to help you earn smarter on Grab, Gojek, Tada & Ryde.
              </Text>

              <View style={styles.featureList}>
                <View style={styles.featureItem}>
                  <View style={[styles.featureIcon, { backgroundColor: 'rgba(16, 185, 129, 0.16)' }]}>
                    <Ionicons name="map" size={19} color={COLORS.primary} />
                  </View>
                  <View style={styles.featureTextCol}>
                    <Text style={styles.featureTitle}>55 Curated Singapore Hotspots</Text>
                    <Text style={styles.featureDesc}>
                      Changi T1–T4, CBD, Orchard, MBS, heartland malls, supper belts & checkpoints with exact pick-up tips.
                    </Text>
                  </View>
                </View>

                <View style={styles.featureItem}>
                  <View style={[styles.featureIcon, { backgroundColor: COLORS.moderateSoft }]}>
                    <Ionicons name="car-sport" size={19} color={COLORS.moderate} />
                  </View>
                  <View style={styles.featureTextCol}>
                    <Text style={styles.featureTitle}>Live Empty Taxi Supply Radar</Text>
                    <Text style={styles.featureDesc}>
                      Real-time Data.gov.sg empty taxis overlaid on Singapore OneMap Night to spot low-supply surge zones.
                    </Text>
                  </View>
                </View>

                <View style={styles.featureItem}>
                  <View style={[styles.featureIcon, { backgroundColor: 'rgba(56, 189, 248, 0.16)' }]}>
                    <Ionicons name="navigate" size={19} color={COLORS.accent} />
                  </View>
                  <View style={styles.featureTextCol}>
                    <Text style={styles.featureTitle}>One-Tap Google Maps & Waze</Text>
                    <Text style={styles.featureDesc}>
                      Drag the map card down anytime for a compact summary bar, or launch driving directions in one tap.
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {step === 1 && (
            <View style={styles.slide}>
              <View style={styles.slideIconBadge}>
                <Ionicons name="flame" size={34} color={COLORS.high} />
              </View>

              <Text style={styles.slideTitle}>Read Demand Scores at a Glance</Text>
              <Text style={styles.heroTagline}>
                Every hotspot is scored from 12 to 99 using live rain, nearby empty taxis, LTA MRT crowd, and Singapore peak-hour curves.
              </Text>

              <View style={styles.levelStack}>
                {LEVEL_PREVIEW.map(({ level, range, surge }) => {
                  const meta = LEVEL_META[level];
                  return (
                    <View
                      key={level}
                      style={[
                        styles.levelCard,
                        { borderColor: meta.color, backgroundColor: meta.softBg },
                      ]}
                    >
                      <View style={styles.levelLeft}>
                        <View
                          style={[
                            styles.levelScorePill,
                            { backgroundColor: meta.color },
                          ]}
                        >
                          <Text style={styles.levelScoreText}>{range}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.levelName, { color: meta.color }]}>
                            {meta.label}
                          </Text>
                          <Text style={styles.levelDesc}>{meta.description}</Text>
                        </View>
                      </View>
                      <Text style={[styles.levelSurge, { color: meta.color }]}>
                        {surge}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.slide}>
              <View style={[styles.slideIconBadge, { backgroundColor: COLORS.rainSoft, borderColor: 'rgba(96, 165, 250, 0.45)' }]}>
                <Ionicons name="thunderstorm" size={34} color={COLORS.rain} />
              </View>

              <Text style={styles.slideTitle}>Beat the Surge Before It Peaks</Text>
              <Text style={styles.heroTagline}>
                Use the Predictors & Hotspots tabs to stage ahead of rain showers, daily crowd waves, and road jams.
              </Text>

              <View style={styles.featureList}>
                <View style={styles.featureItem}>
                  <View style={[styles.featureIcon, { backgroundColor: COLORS.rainSoft }]}>
                    <Ionicons name="rainy" size={19} color={COLORS.rain} />
                  </View>
                  <View style={styles.featureTextCol}>
                    <Text style={styles.featureTitle}>NEA 2-Hr Rain Surge Zones</Text>
                    <Text style={styles.featureDesc}>
                      Light rain adds +12 and heavy thundery showers add +20 automatically so you catch rain surges early.
                    </Text>
                  </View>
                </View>

                <View style={styles.featureItem}>
                  <View style={[styles.featureIcon, { backgroundColor: COLORS.highSoft }]}>
                    <Ionicons name="time" size={19} color={COLORS.high} />
                  </View>
                  <View style={styles.featureTextCol}>
                    <Text style={styles.featureTitle}>SG Daily Crowd Windows</Text>
                    <Text style={styles.featureDesc}>
                      Clock-accurate alerts for Changi arrivals, CBD rush, MBS Spectra, Night Safari, and Clarke Quay closing waves.
                    </Text>
                  </View>
                </View>

                <View style={styles.featureItem}>
                  <View style={[styles.featureIcon, { backgroundColor: COLORS.surgeSoft }]}>
                    <Ionicons name="warning" size={19} color={COLORS.surge} />
                  </View>
                  <View style={styles.featureTextCol}>
                    <Text style={styles.featureTitle}>Live LTA Traffic & Best Earning/ETA</Text>
                    <Text style={styles.featureDesc}>
                      Spot expressway accidents and sort hotspots by Best Earning/ETA so you don’t waste fuel crossing the island.
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.disclaimerBox}>
                <Ionicons name="information-circle-outline" size={16} color={COLORS.textSecondary} />
                <Text style={styles.disclaimerText}>
                  Surge multipliers & fare ranges (~S$) are industry estimates derived from live public signals — always check your PHV driver app before accepting trips.
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Bottom Navigation Footer */}
        <View style={styles.footer}>
          <View style={styles.dotsRow}>
            {[0, 1, 2].map((idx) => (
              <Pressable
                key={idx}
                onPress={() => setStep(idx)}
                hitSlop={8}
                accessibilityLabel={`Go to step ${idx + 1}`}
              >
                <View
                  style={[
                    styles.dot,
                    idx === step && styles.dotActive,
                  ]}
                />
              </Pressable>
            ))}
          </View>

          <View style={styles.btnRow}>
            {step > 0 && (
              <Pressable
                onPress={handleBack}
                style={({ pressed }) => [
                  styles.backBtn,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Ionicons name="arrow-back" size={16} color={COLORS.text} />
                <Text style={styles.backBtnText}>Back</Text>
              </Pressable>
            )}

            <Pressable
              onPress={handleNext}
              style={({ pressed }) => [
                styles.nextBtn,
                pressed && { opacity: 0.9 },
              ]}
            >
              <Text style={styles.nextBtnText}>
                {step === TOTAL_STEPS - 1 ? 'Start Driving' : 'Next'}
              </Text>
              <Ionicons
                name={step === TOTAL_STEPS - 1 ? 'navigate' : 'arrow-forward'}
                size={16}
                color="#052E16"
              />
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  stepCounter: {
    color: COLORS.textMuted,
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  skipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  skipText: {
    color: COLORS.textSecondary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  scrollBody: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 14,
  },
  slide: {
    alignItems: 'center',
    gap: 14,
  },
  heroLogoRing: {
    width: 104,
    height: 104,
    borderRadius: 30,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  heroLogoInner: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroLogoImg: {
    width: 108,
    height: 108,
  },
  slideIconBadge: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: COLORS.highSoft,
    borderWidth: 1.5,
    borderColor: 'rgba(249, 115, 22, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  brandHeading: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.6,
    textAlign: 'center',
  },
  brandAccent: {
    color: COLORS.primary,
  },
  slideTitle: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  heroTagline: {
    color: COLORS.textSecondary,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 340,
  },
  featureList: {
    width: '100%',
    gap: 10,
    marginTop: 6,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 13,
  },
  featureIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  featureTextCol: {
    flex: 1,
    gap: 3,
  },
  featureTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
  },
  featureDesc: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  levelStack: {
    width: '100%',
    gap: 10,
    marginTop: 6,
  },
  levelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderWidth: 1,
    borderRadius: 15,
    padding: 12,
  },
  levelLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  levelScorePill: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    minWidth: 62,
    alignItems: 'center',
  },
  levelScoreText: {
    color: '#090D16',
    fontSize: 11.5,
    fontWeight: '900',
  },
  levelName: {
    fontSize: 13,
    fontWeight: '900',
  },
  levelDesc: {
    color: COLORS.textSecondary,
    fontSize: 11.5,
    marginTop: 1,
  },
  levelSurge: {
    fontSize: 12,
    fontWeight: '900',
  },
  disclaimerBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: 'rgba(17, 24, 39, 0.7)',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: 12,
    padding: 11,
    marginTop: 2,
  },
  disclaimerText: {
    flex: 1,
    color: COLORS.textMuted,
    fontSize: 11,
    lineHeight: 16,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    gap: 14,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  dotActive: {
    width: 24,
    backgroundColor: COLORS.primary,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  backBtnText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
  },
  nextBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
  },
  nextBtnText: {
    color: '#052E16',
    fontSize: 15,
    fontWeight: '900',
  },
});
