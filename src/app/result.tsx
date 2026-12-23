import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { DustyMauveBackground } from '../components/DustyMauveBackground';
import { AnimatedEntrance } from '../components/AnimatedEntrance';
import { SkinScribbleOverlay } from '../components/SkinScribbleOverlay';
import { TaskHeader } from '../components/TaskHeader';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import { TrustPill } from '../components/TrustPill';
import { useAppState } from '../context/AppStateContext';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';

const BLACKHEAD_TIPS = [
  'Wash gently twice a day with lukewarm water.',
  'Avoid squeezing or picking blackheads to prevent marks.',
  'Keep skin balanced with light, oil-free hydration.',
];

const WHITEHEAD_TIPS = [
  'Cleanse gently morning and night without harsh scrubbing.',
  'Avoid popping whiteheads so the skin barrier stays calm.',
  'Use lightweight, non-comedogenic hydration.',
];

export default function ResultScreen() {
  const { pendingPhoto, scans } = useAppState();
  const {
    uri: paramUri,
    label = 'Blackheads',
    confidence = '87',
    regions: regionsParam,
  } = useLocalSearchParams<{
    uri?: string;
    label?: string;
    confidence?: string;
    regions?: string;
  }>();

  const uri = pendingPhoto?.uri || scans[0]?.imageUri || paramUri;
  const detectedRegions = regionsParam
    ? regionsParam.split(',').filter(Boolean)
    : scans[0]?.regions ?? ['forehead', 'nose'];

  const tips =
    label.toLowerCase() === 'whiteheads' ? WHITEHEAD_TIPS : BLACKHEAD_TIPS;

  const numericConfidence = Math.min(
    100,
    Math.max(0, Number.parseInt(confidence, 10) || 87)
  );

  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: numericConfidence,
      duration: 650,
      delay: 150,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [numericConfidence, progressAnim]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <DustyMauveBackground>
      <TaskHeader
        title="Scan Result"
        onBack={() => router.replace('/(tabs)')}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Scanned Photo with Scribble Art Overlay */}
        <AnimatedEntrance delay={0}>
          <View style={styles.photoCard}>
            {uri ? (
              <Image source={{ uri }} style={styles.photoImage} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Feather name="user" size={52} color={Colors.primary} />
              </View>
            )}
            <SkinScribbleOverlay regions={detectedRegions} />
          </View>
        </AnimatedEntrance>

        {/* 2. Detection Card with Result-Based Vector */}
        <AnimatedEntrance delay={70}>
          <Card style={styles.detectionCard}>
            <View style={styles.detectionTopRow}>
              <Text style={styles.detectionEyebrow}>Detected pattern</Text>
              <View style={styles.confidencePill}>
                <Text style={styles.confidenceText}>
                  Confidence: {numericConfidence}%
                </Text>
              </View>
            </View>

            <View style={styles.detectionTitleRow}>
              <View style={styles.resultVectorBadge}>
                <MaterialCommunityIcons
                  name={
                    label.toLowerCase() === 'whiteheads'
                      ? 'circle-double'
                      : 'dots-hexagon'
                  }
                  size={26}
                  color={Colors.primary}
                />
              </View>
              <View style={styles.detectionTitleCol}>
                <Text style={styles.detectionLabel}>{label}</Text>
                <Text style={styles.detectionSub}>
                  {label.toLowerCase() === 'whiteheads'
                    ? 'Closed pore bumps · Gentle care keeps skin calm'
                    : 'Open pore congestion · Consistent routine helps clear'}
                </Text>
              </View>
            </View>

            <View style={styles.progressTrack}>
              <Animated.View
                style={[
                  styles.progressFill,
                  { width: progressWidth },
                ]}
              />
            </View>
          </Card>
        </AnimatedEntrance>

        {/* 3. Tips for You Card */}
        <AnimatedEntrance delay={140}>
          <Card style={styles.tipsCard}>
            <Text style={styles.tipsHeading}>Tips for you</Text>
            <View style={styles.tipsList}>
              {tips.map((tip) => (
                <View key={tip} style={styles.tipRow}>
                  <View style={styles.tipDot}>
                    <MaterialCommunityIcons
                      name="sprout-outline"
                      size={14}
                      color={Colors.primary}
                    />
                  </View>
                  <Text style={styles.tipText}>{tip}</Text>
                </View>
              ))}
            </View>
          </Card>
        </AnimatedEntrance>

        {/* 4. Action Buttons */}
        <AnimatedEntrance delay={200}>
          <View style={styles.actions}>
            <PrimaryButton
              title="View Skincare Tips"
              onPress={() => router.replace('/(tabs)/tips')}
              icon={
                <MaterialCommunityIcons
                  name="sprout-outline"
                  size={19}
                  color={Colors.onPrimary}
                />
              }
            />
            <PrimaryButton
              title="Find Dermatologists"
              onPress={() => router.replace('/(tabs)/dermatologists')}
              icon={
                <MaterialCommunityIcons
                  name="medical-bag"
                  size={18}
                  color={Colors.onPrimary}
                />
              }
            />
          </View>
        </AnimatedEntrance>

        {/* 5. Disclaimer Pill */}
        <AnimatedEntrance delay={250}>
          <TrustPill
            icon="info"
            text="General guidance only, not a medical diagnosis"
          />
        </AnimatedEntrance>
      </ScrollView>
    </DustyMauveBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
  },
  photoCard: {
    height: 260,
    borderRadius: Radii.lg,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceHigh,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  photoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  photoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detectionCard: {
    gap: Spacing.sm + 2,
  },
  detectionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  detectionEyebrow: {
    ...Typography.labelMd,
    color: Colors.onSurfaceMuted,
  },
  confidencePill: {
    backgroundColor: Colors.surfaceHigh,
    borderRadius: Radii.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  confidenceText: {
    ...Typography.monoMd,
    fontSize: 12,
    lineHeight: 16,
  },
  detectionLabel: {
    ...Typography.headlineLg,
  },
  detectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  resultVectorBadge: {
    width: 52,
    height: 52,
    borderRadius: Radii.full,
    backgroundColor: Colors.surfaceHigh,
    borderWidth: 1.5,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detectionTitleCol: {
    flex: 1,
    gap: 2,
  },
  detectionSub: {
    ...Typography.bodySm,
    color: Colors.onSurfaceMuted,
  },
  progressTrack: {
    height: 8,
    borderRadius: Radii.full,
    backgroundColor: Colors.outlineVariant,
    overflow: 'hidden',
    marginTop: 2,
  },
  progressFill: {
    height: '100%',
    borderRadius: Radii.full,
    backgroundColor: Colors.primary,
  },
  tipsCard: {
    gap: Spacing.sm + 4,
  },
  tipsHeading: {
    ...Typography.titleLg,
  },
  tipsList: {
    gap: Spacing.sm + 2,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm + 2,
  },
  tipDot: {
    width: 24,
    height: 24,
    borderRadius: Radii.full,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  tipText: {
    ...Typography.bodyMd,
    flex: 1,
  },
  actions: {
    gap: Spacing.sm + 4,
  },
});
