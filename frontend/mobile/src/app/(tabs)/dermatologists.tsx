import React from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { DustyMauveBackground } from '../../components/DustyMauveBackground';
import { AnimatedEntrance } from '../../components/AnimatedEntrance';
import { ScreenSkeleton } from '../../components/Skeleton';
import { Card } from '../../components/Card';
import { useInitialSkeleton } from '../../hooks/useInitialSkeleton';
import { Colors, Radii, Spacing, Typography } from '../../theme/tokens';

const CLINICS = [
  {
    id: 'clinic-1',
    doctor: 'Dr. Priya Nair',
    clinic: 'ClearView Dermatology',
    location: 'Seattle, WA',
    phone: 'tel:+12065550142',
    query: 'ClearView Dermatology Seattle WA',
  },
  {
    id: 'clinic-2',
    doctor: 'Dr. Marcus Chen',
    clinic: 'Pacific Skin Clinic',
    location: 'Bellevue, WA',
    phone: 'tel:+14255550189',
    query: 'Pacific Skin Clinic Bellevue WA',
  },
  {
    id: 'clinic-3',
    doctor: 'Dr. Elena Alvarez',
    clinic: 'Harbor Skin & Care',
    location: 'Tacoma, WA',
    phone: 'tel:+12535550164',
    query: 'Harbor Skin & Care Tacoma WA',
  },
];

export default function DermatologistsScreen() {
  const loading = useInitialSkeleton(240);

  if (loading) {
    return <ScreenSkeleton cardCount={3} />;
  }
  const handleCall = (phoneUrl: string) => {
    Linking.openURL(phoneUrl);
  };

  const handleMap = (query: string) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      query
    )}`;
    Linking.openURL(url);
  };

  return (
    <DustyMauveBackground>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Header Card */}
        <AnimatedEntrance delay={0}>
          <Card style={styles.headerCard}>
            <Text style={styles.headerTitle}>Dermatologists</Text>
            <Text style={styles.headerSubtitle}>
              Sample clinics for in-person skin advice.
            </Text>
          </Card>
        </AnimatedEntrance>

        {/* 2. Clinic Cards */}
        <View style={styles.list}>
          {CLINICS.map((item, index) => (
            <AnimatedEntrance key={item.id} delay={60 + index * 60}>
              <Card style={styles.clinicCard}>
                <View style={styles.clinicTopRow}>
                  <View style={styles.doctorBadge}>
                    <Feather name="user" size={22} color={Colors.onSurface} />
                  </View>
                  <View style={styles.clinicInfo}>
                    <Text style={styles.doctorName}>{item.doctor}</Text>
                    <Text style={styles.clinicName}>{item.clinic}</Text>
                    <Text style={styles.locationText}>{item.location}</Text>
                  </View>
                </View>

                <View style={styles.actionsRow}>
                  <Pressable
                    onPress={() => handleCall(item.phone)}
                    style={({ pressed }) => [
                      styles.pillButton,
                      pressed && styles.pillButtonPressed,
                    ]}
                  >
                    <Feather name="phone" size={16} color={Colors.onPrimary} />
                    <Text style={styles.pillButtonText}>Call</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => handleMap(item.query)}
                    style={({ pressed }) => [
                      styles.pillButton,
                      pressed && styles.pillButtonPressed,
                    ]}
                  >
                    <Feather
                      name="map-pin"
                      size={16}
                      color={Colors.onPrimary}
                    />
                    <Text style={styles.pillButtonText}>Map</Text>
                  </Pressable>
                </View>
              </Card>
            </AnimatedEntrance>
          ))}
        </View>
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
    gap: Spacing.xs,
  },
  headerTitle: {
    ...Typography.headlineLg,
  },
  headerSubtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
  },
  list: {
    gap: Spacing.md,
  },
  clinicCard: {
    gap: Spacing.md,
  },
  clinicTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  doctorBadge: {
    width: 48,
    height: 48,
    borderRadius: Radii.full,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clinicInfo: {
    flex: 1,
    gap: 2,
  },
  doctorName: {
    ...Typography.headlineMd,
  },
  clinicName: {
    ...Typography.bodyMd,
  },
  locationText: {
    ...Typography.bodySm,
    color: Colors.onSurfaceMuted,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm + 4,
  },
  pillButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radii.full,
    paddingVertical: 12,
  },
  pillButtonPressed: {
    backgroundColor: Colors.primaryContainer,
  },
  pillButtonText: {
    ...Typography.labelLg,
    color: Colors.onPrimary,
  },
});
