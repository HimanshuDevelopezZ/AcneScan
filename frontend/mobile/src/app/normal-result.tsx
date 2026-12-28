import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { DustyMauveBackground } from '../components/DustyMauveBackground';
import { AnimatedEntrance } from '../components/AnimatedEntrance';
import { TaskHeader } from '../components/TaskHeader';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import { TrustPill } from '../components/TrustPill';
import { useAppState } from '../context/AppStateContext';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';

const NORMAL_TIPS = [
  'Wash gently morning and night with lukewarm water',
  'Keep skin hydrated with a light, oil-free routine',
  'Protect your face from strong midday sun',
];

export default function NormalResultScreen() {
  const { pendingPhoto } = useAppState();
  const { uri: paramUri, confidence = '92' } = useLocalSearchParams<{
    uri?: string;
    confidence?: string;
  }>();
  const uri =
    paramUri !== undefined ? paramUri || undefined : pendingPhoto?.uri;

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
        {/* 1. Scanned Photo with Confidence-Boosting Vector Badge */}
        <AnimatedEntrance delay={0}>
          <View style={styles.photoCard}>
            {uri ? (
              <Image source={{ uri }} style={styles.photoImage} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Feather name="user" size={52} color={Colors.primary} />
              </View>
            )}
            <View style={styles.clearBadgeOverlay}>
              <MaterialCommunityIcons
                name="shield-check"
                size={16}
                color={Colors.success}
              />
              <Text style={styles.clearBadgeText}>Clear & Balanced</Text>
            </View>
          </View>
        </AnimatedEntrance>

        {/* 2. Outcome Highlight Card with Confidence Vector */}
        <AnimatedEntrance delay={70}>
          <Card variant="highlight" style={styles.outcomeCard}>
            <View style={styles.outcomeTopRow}>
              <Text style={styles.outcomeEyebrow}>Scan outcome</Text>
              <View style={styles.confidencePillDark}>
                <Text style={styles.confidenceTextLight}>
                  Confidence: {confidence}%
                </Text>
              </View>
            </View>

            <View style={styles.outcomeTitleRow}>
              <View style={styles.confidenceVectorCircle}>
                <MaterialCommunityIcons
                  name="shimmer"
                  size={26}
                  color={Colors.success}
                />
              </View>
              <View style={styles.outcomeTitleCol}>
                <Text style={styles.outcomeTitle}>Normal</Text>
                <Text style={styles.outcomeSub}>Great skin day!</Text>
              </View>
            </View>

            <Text style={styles.outcomeBody}>
              Your skin looks clear and balanced today. Keep up your gentle
              daily routine!
            </Text>
          </Card>
        </AnimatedEntrance>

        {/* 3. Basic Skincare Tips Card */}
        <Card style={styles.tipsCard}>
          <Text style={styles.tipsHeading}>Basic skincare tips</Text>
          <View style={styles.tipsList}>
            {NORMAL_TIPS.map((tip) => (
              <View key={tip} style={styles.tipRow}>
                <View style={styles.tipIcon}>
                  <Feather name="check" size={13} color={Colors.primary} />
                </View>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* 4. Action & Disclaimer */}
        <AnimatedEntrance delay={200}>
          <PrimaryButton
            title="Done"
            onPress={() => router.replace('/(tabs)')}
            icon={<Feather name="check" size={18} color={Colors.onPrimary} />}
          />
        </AnimatedEntrance>

        <AnimatedEntrance delay={240}>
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
  clearBadgeOverlay: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(240, 237, 233, 0.94)',
    borderRadius: Radii.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    zIndex: 10,
  },
  clearBadgeText: {
    ...Typography.labelMd,
    color: Colors.success,
  },
  outcomeCard: {
    gap: Spacing.sm,
  },
  outcomeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  confidenceVectorCircle: {
    width: 52,
    height: 52,
    borderRadius: Radii.full,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outcomeTitleCol: {
    flex: 1,
    gap: 2,
  },
  outcomeSub: {
    ...Typography.labelMd,
    color: Colors.success,
  },
  outcomeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  outcomeEyebrow: {
    ...Typography.labelMd,
    color: Colors.onSurfaceMuted,
  },
  confidencePillDark: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  confidenceTextLight: {
    ...Typography.monoMd,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.onPrimary,
  },
  outcomeTitle: {
    ...Typography.headlineLg,
  },
  outcomeBody: {
    ...Typography.bodyMd,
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
  tipIcon: {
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
});
