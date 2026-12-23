import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { DustyMauveBackground } from '../../components/DustyMauveBackground';
import { AnimatedEntrance } from '../../components/AnimatedEntrance';
import { ScreenSkeleton } from '../../components/Skeleton';
import { Card } from '../../components/Card';
import { TrustPill } from '../../components/TrustPill';
import { useAppState } from '../../context/AppStateContext';
import { useInitialSkeleton } from '../../hooks/useInitialSkeleton';
import { Colors, Radii, Spacing, Typography } from '../../theme/tokens';

export default function TipsScreen() {
  const { skinType } = useAppState();
  const loading = useInitialSkeleton(240);

  if (loading) {
    return <ScreenSkeleton cardCount={3} />;
  }

  return (
    <DustyMauveBackground>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Header Card */}
        <AnimatedEntrance delay={0}>
          <Card style={styles.headerCard}>
            <View style={styles.headerTopRow}>
              <Text style={styles.headerTitle}>Skincare Tips</Text>
              <Pressable
                onPress={() => router.push('/skin-type' as never)}
                style={({ pressed }) => [
                  styles.skinChip,
                  pressed && styles.skinChipPressed,
                ]}
                accessibilityLabel={`Change skin type, currently ${skinType}`}
              >
                <Text style={styles.skinChipText}>{skinType}</Text>
                <Feather name="edit-2" size={12} color={Colors.onSurface} />
              </Pressable>
            </View>
            <Text style={styles.headerSubtitle}>
              Gentle habits for {skinType} skin. No products or brands promoted.
            </Text>
          </Card>
        </AnimatedEntrance>

        {/* 2. Daily Routine Card */}
        <AnimatedEntrance delay={60}>
          <Card style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconCircle}>
                <Feather name="clock" size={20} color={Colors.onSurface} />
              </View>
              <Text style={styles.sectionTitle}>Daily Routine</Text>
            </View>
            <Text style={styles.bodyText}>
              <Text style={styles.boldLabel}>Morning: </Text>
              Rinse gently with lukewarm water, apply light oil-free moisture,
              and finish with sun protection.
            </Text>
            <Text style={styles.bodyText}>
              <Text style={styles.boldLabel}>Night: </Text>
              Wash away sweat and oil with a mild cleanser, then apply a light,
              breathable layer on dry areas.
            </Text>
          </Card>
        </AnimatedEntrance>

        {/* 3. Do's and Don'ts Card */}
        <AnimatedEntrance delay={120}>
          <Card style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconCircle}>
                <Feather
                  name="check-square"
                  size={20}
                  color={Colors.onSurface}
                />
              </View>
              <Text style={styles.sectionTitle}>Do&apos;s and Don&apos;ts</Text>
            </View>
            <Text style={styles.bodyText}>
              <Text style={styles.boldLabel}>Do </Text>
              pat your face dry with a clean towel.
            </Text>
            <Text style={styles.bodyText}>
              <Text style={styles.boldLabel}>Don&apos;t </Text>
              squeeze spots or scrub with rough cloths.
            </Text>
          </Card>
        </AnimatedEntrance>

        {/* 4. Lifestyle Card */}
        <AnimatedEntrance delay={180}>
          <Card style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconCircle}>
                <Feather name="sun" size={20} color={Colors.onSurface} />
              </View>
              <Text style={styles.sectionTitle}>Lifestyle</Text>
            </View>
            <Text style={styles.bodyText}>
              Change pillowcases weekly, keep hands off your face during study
              or screen time, and stay hydrated.
            </Text>
          </Card>
        </AnimatedEntrance>

        {/* 5. When to See a Dermatologist Highlight Card */}
        <AnimatedEntrance delay={240}>
          <Card variant="highlight" style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.iconCircleLight}>
                <MaterialCommunityIcons
                  name="medical-bag"
                  size={20}
                  color={Colors.onSurface}
                />
              </View>
              <Text style={styles.sectionTitle}>
                When to See a Dermatologist
              </Text>
            </View>
            <Text style={styles.bodyText}>
              If breakouts become painful, deep, leave dark marks, or do not
              improve after 8 weeks of gentle care, consult a dermatologist.
            </Text>
          </Card>
        </AnimatedEntrance>

        {/* 6. Disclaimer Pill */}
        <AnimatedEntrance delay={280}>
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
    paddingTop: Spacing.md,
    paddingBottom: 104,
    gap: Spacing.md,
  },
  headerCard: {
    gap: Spacing.xs + 2,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  headerTitle: {
    ...Typography.headlineLg,
    flexShrink: 1,
  },
  skinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surfaceHigh,
    borderRadius: Radii.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  skinChipPressed: {
    opacity: 0.8,
  },
  skinChipText: {
    ...Typography.labelMd,
  },
  headerSubtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
  },
  sectionCard: {
    gap: Spacing.sm + 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 4,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: Radii.full,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleLight: {
    width: 40,
    height: 40,
    borderRadius: Radii.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    ...Typography.headlineMd,
    flex: 1,
  },
  bodyText: {
    ...Typography.bodyMd,
  },
  boldLabel: {
    ...Typography.labelLg,
  },
});
