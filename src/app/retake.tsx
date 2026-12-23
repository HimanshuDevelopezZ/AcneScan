import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { DustyMauveBackground } from '../components/DustyMauveBackground';
import { TaskHeader } from '../components/TaskHeader';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';

const LIGHTING_TIPS = [
  {
    id: 'light',
    title: 'Face a window or soft light',
    body: 'Natural daylight gives the clearest skin detail.',
    icon: <Feather name="sun" size={20} color={Colors.onSurface} />,
  },
  {
    id: 'shadows',
    title: 'Avoid strong shadows',
    body: 'Do not stand with a bright lamp directly behind you.',
    icon: (
      <MaterialCommunityIcons
        name="contrast-circle"
        size={21}
        color={Colors.onSurface}
      />
    ),
  },
  {
    id: 'steady',
    title: 'Hold steady inside the oval',
    body: 'Clean your camera lens and keep your face centered.',
    icon: <Feather name="maximize" size={20} color={Colors.onSurface} />,
  },
];

export default function RetakeScreen() {
  return (
    <DustyMauveBackground>
      <TaskHeader
        title="Photo Check"
        onBack={() => router.replace('/(tabs)')}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Alert Highlight Card */}
        <Card variant="highlight" style={styles.alertCard}>
          <View style={styles.alertBadge}>
            <Feather name="grid" size={22} color={Colors.onSurface} />
          </View>
          <Text style={styles.alertTitle}>Image is not clear</Text>
          <Text style={styles.alertBody}>
            We could not read your skin clearly. Try again with even lighting so
            the offline AI can scan accurately.
          </Text>
        </Card>

        {/* 2. Section Pill */}
        <View style={styles.sectionPill}>
          <Text style={styles.sectionPillText}>Tips for good lighting</Text>
        </View>

        {/* 3. Tip Cards */}
        <View style={styles.tipsList}>
          {LIGHTING_TIPS.map((tip) => (
            <Card key={tip.id} style={styles.tipCard}>
              <View style={styles.tipRow}>
                <View style={styles.tipIconBadge}>{tip.icon}</View>
                <View style={styles.tipTextCol}>
                  <Text style={styles.tipTitle}>{tip.title}</Text>
                  <Text style={styles.tipBody}>{tip.body}</Text>
                </View>
              </View>
            </Card>
          ))}
        </View>
      </ScrollView>

      {/* 4. Bottom Action */}
      <View style={styles.footer}>
        <PrimaryButton
          title="Retake"
          onPress={() => router.replace('/capture' as never)}
          icon={<Feather name="camera" size={18} color={Colors.onPrimary} />}
        />
      </View>
    </DustyMauveBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
  },
  alertCard: {
    alignItems: 'center',
    gap: Spacing.xs + 2,
  },
  alertBadge: {
    width: 48,
    height: 48,
    borderRadius: Radii.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  alertTitle: {
    ...Typography.headlineMd,
    textAlign: 'center',
  },
  alertBody: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
    textAlign: 'center',
  },
  sectionPill: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radii.lg,
    paddingHorizontal: Spacing.md + 4,
    paddingVertical: 12,
  },
  sectionPillText: {
    ...Typography.titleMd,
  },
  tipsList: {
    gap: Spacing.sm + 4,
  },
  tipCard: {
    padding: Spacing.md,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  tipIconBadge: {
    width: 42,
    height: 42,
    borderRadius: Radii.full,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipTextCol: {
    flex: 1,
    gap: 2,
  },
  tipTitle: {
    ...Typography.titleMd,
  },
  tipBody: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
  },
  footer: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
  },
});
