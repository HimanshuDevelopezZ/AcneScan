import React, { useCallback, useEffect, useState } from 'react';
import {
  Linking,
  Pressable,
  RefreshControl,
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
import { PrimaryButton } from '../../components/PrimaryButton';
import { supabase } from '../../lib/supabase';
import { Colors, Radii, Spacing, Typography } from '../../theme/tokens';

type ClinicRow = {
  id: string;
  doctor_name: string;
  clinic_name: string;
  location: string;
  phone_url: string;
  map_query: string;
};

function formatPhoneUrl(raw: string): string {
  const trimmed = raw.trim();
  return trimmed.toLowerCase().startsWith('tel:')
    ? trimmed
    : `tel:${trimmed.replace(/\s+/g, '')}`;
}

export default function DermatologistsScreen() {
  const [clinics, setClinics] = useState<ClinicRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchClinics = useCallback(async (isRefresh = false) => {
    if (!supabase) {
      setClinics([]);
      setErrorMessage(
        'Database not configured yet. Add your Supabase keys in frontend/mobile/.env.'
      );
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMessage(null);

    try {
      const { data, error } = await supabase
        .from('dermatologist_clinics')
        .select('id, doctor_name, clinic_name, location, phone_url, map_query')
        .eq('is_active', true)
        .order('doctor_name', { ascending: true });

      if (error) {
        console.warn('[AcneScan] failed to load clinics:', error.message);
        setErrorMessage('Could not load clinics right now. Pull to retry.');
        setClinics([]);
      } else {
        setClinics((data ?? []) as ClinicRow[]);
      }
    } catch (err) {
      console.warn('[AcneScan] clinics fetch error:', err);
      setErrorMessage('Could not load clinics right now. Pull to retry.');
      setClinics([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchClinics(false);
  }, [fetchClinics]);

  if (loading) {
    return <ScreenSkeleton cardCount={3} />;
  }

  const handleCall = (phoneUrl: string) => {
    Linking.openURL(formatPhoneUrl(phoneUrl));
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
        contentContainerStyle={[
          styles.scrollContent,
          clinics.length === 0 && styles.scrollContentEmpty,
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchClinics(true)}
            tintColor={Colors.primary}
          />
        }
      >
        {/* 1. Header Card */}
        <AnimatedEntrance delay={0}>
          <Card style={styles.headerCard}>
            <Text style={styles.headerTitle}>Dermatologists</Text>
            <Text style={styles.headerSubtitle}>
              Verified clinics for in-person skin advice.
            </Text>
          </Card>
        </AnimatedEntrance>

        {/* 2. Error / Empty / Clinic Cards */}
        {errorMessage ? (
          <AnimatedEntrance delay={70} style={styles.emptyWrapper}>
            <Card style={styles.emptyCard}>
              <View style={styles.emptyBadge}>
                <Feather
                  name="alert-circle"
                  size={28}
                  color={Colors.onSurface}
                />
              </View>
              <Text style={styles.emptyTitle}>Unable to load clinics</Text>
              <Text style={styles.emptyBody}>{errorMessage}</Text>
              <PrimaryButton
                title="Try Again"
                onPress={() => fetchClinics(false)}
                style={styles.retryButton}
              />
            </Card>
          </AnimatedEntrance>
        ) : clinics.length === 0 ? (
          <AnimatedEntrance delay={70} style={styles.emptyWrapper}>
            <Card style={styles.emptyCard}>
              <View style={styles.emptyBadge}>
                <Feather name="map-pin" size={28} color={Colors.onSurface} />
              </View>
              <Text style={styles.emptyTitle}>No clinics listed yet</Text>
              <Text style={styles.emptyBody}>
                Dermatologist clinics added to the database will appear here
                automatically.
              </Text>
            </Card>
          </AnimatedEntrance>
        ) : (
          <View style={styles.list}>
            {clinics.map((item, index) => (
              <AnimatedEntrance key={item.id} delay={60 + index * 60}>
                <Card style={styles.clinicCard}>
                  <View style={styles.clinicTopRow}>
                    <View style={styles.doctorBadge}>
                      <Feather name="user" size={22} color={Colors.onSurface} />
                    </View>
                    <View style={styles.clinicInfo}>
                      <Text style={styles.doctorName}>{item.doctor_name}</Text>
                      <Text style={styles.clinicName}>{item.clinic_name}</Text>
                      <Text style={styles.locationText}>{item.location}</Text>
                    </View>
                  </View>

                  <View style={styles.actionsRow}>
                    <Pressable
                      onPress={() => handleCall(item.phone_url)}
                      style={({ pressed }) => [
                        styles.pillButton,
                        pressed && styles.pillButtonPressed,
                      ]}
                    >
                      <Feather name="phone" size={16} color={Colors.onPrimary} />
                      <Text style={styles.pillButtonText}>Call</Text>
                    </Pressable>

                    <Pressable
                      onPress={() => handleMap(item.map_query)}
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
        )}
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
  scrollContentEmpty: {
    flexGrow: 1,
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
  emptyWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  emptyBadge: {
    width: 60,
    height: 60,
    borderRadius: Radii.full,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  emptyTitle: {
    ...Typography.headlineMd,
    textAlign: 'center',
  },
  emptyBody: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
    textAlign: 'center',
  },
  retryButton: {
    width: '100%',
    marginTop: Spacing.xs,
  },
});
