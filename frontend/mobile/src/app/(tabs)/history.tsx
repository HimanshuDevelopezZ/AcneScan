import React from 'react';
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { DustyMauveBackground } from '../../components/DustyMauveBackground';
import { AnimatedEntrance } from '../../components/AnimatedEntrance';
import { ScreenSkeleton } from '../../components/Skeleton';
import { Card } from '../../components/Card';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScanRecord, useAppState } from '../../context/AppStateContext';
import { useInitialSkeleton } from '../../hooks/useInitialSkeleton';
import { Colors, Radii, Spacing, Typography } from '../../theme/tokens';

export default function HistoryScreen() {
  const { scans, deleteScan, user, historyLoading, refreshHistory } =
    useAppState();
  const loading = useInitialSkeleton(240);

  if (loading || (historyLoading && scans.length === 0)) {
    return <ScreenSkeleton cardCount={3} />;
  }

  const openScanResult = (scan: ScanRecord) => {
    if (scan.label === 'Normal') {
      router.push({
        pathname: '/normal-result' as never,
        params: {
          uri: scan.imageUri ?? '',
          confidence: String(scan.confidence),
        },
      } as never);
    } else {
      router.push({
        pathname: '/result' as never,
        params: {
          uri: scan.imageUri ?? '',
          label: scan.label,
          confidence: String(scan.confidence),
          regions: (scan.regions ?? []).join(','),
        },
      } as never);
    }
  };

  return (
    <DustyMauveBackground>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          scans.length === 0 && styles.scrollContentEmpty,
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          user ? (
            <RefreshControl
              refreshing={historyLoading}
              onRefresh={refreshHistory}
              tintColor={Colors.primary}
            />
          ) : undefined
        }
      >
        {/* 1. Header Card */}
        <AnimatedEntrance delay={0}>
          <Card style={styles.headerCard}>
            <View style={styles.headerRow}>
              <View style={styles.headerTextCol}>
                <Text style={styles.headerTitle}>Scan History</Text>
                <Text style={styles.headerSubtitle}>
                  {user
                    ? `Synced to ${user.email} · Photos stay on device`
                    : 'Guest mode · Results stay only on this session'}
                </Text>
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{scans.length}</Text>
              </View>
            </View>
          </Card>
        </AnimatedEntrance>

        {/* 2. List or Empty State */}
        {scans.length === 0 ? (
          <AnimatedEntrance delay={70} style={styles.emptyWrapper}>
            <Card style={styles.emptyCard}>
              <View style={styles.emptyBadge}>
                <Feather name="clock" size={28} color={Colors.onSurface} />
              </View>
              <Text style={styles.emptyTitle}>No scans yet</Text>
              <Text style={styles.emptyBody}>
                Take your first offline skin scan to see your results and track
                changes over time.
              </Text>
              <PrimaryButton
                title="Start Scan"
                onPress={() => router.push('/capture' as never)}
                icon={
                  <Feather name="camera" size={18} color={Colors.onPrimary} />
                }
                style={styles.emptyButton}
              />
            </Card>
          </AnimatedEntrance>
        ) : (
          <View style={styles.list}>
            {scans.map((scan, index) => (
              <AnimatedEntrance key={scan.id} delay={60 + index * 55}>
                <Pressable onPress={() => openScanResult(scan)}>
                  <Card style={styles.itemCard}>
                    <View style={styles.itemRow}>
                      {scan.imageUri ? (
                        <Image
                          source={{ uri: scan.imageUri }}
                          style={styles.thumbnail}
                        />
                      ) : (
                        <View style={styles.thumbnailPlaceholder}>
                          <Feather
                            name="user"
                            size={22}
                            color={Colors.primary}
                          />
                        </View>
                      )}

                      <View style={styles.itemInfo}>
                        <View style={styles.statusPill}>
                          <Text style={styles.statusPillText}>{scan.label}</Text>
                        </View>
                        <Text style={styles.confidenceText}>
                          Confidence: {scan.confidence}%
                        </Text>
                        <Text style={styles.dateText}>{scan.date}</Text>
                      </View>

                      <Pressable
                        onPress={() => deleteScan(scan.id)}
                        hitSlop={10}
                        style={({ pressed }) => [
                          styles.deleteButton,
                          pressed && styles.deletePressed,
                        ]}
                        accessibilityLabel={`Delete ${scan.label} scan from ${scan.date}`}
                      >
                        <Feather
                          name="trash-2"
                          size={18}
                          color={Colors.onSurfaceMuted}
                        />
                      </Pressable>
                    </View>
                  </Card>
                </Pressable>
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
    padding: Spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  headerTextCol: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    ...Typography.headlineLg,
  },
  headerSubtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
  },
  countBadge: {
    width: 44,
    height: 44,
    borderRadius: Radii.full,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    ...Typography.titleLg,
  },
  list: {
    gap: Spacing.sm + 4,
  },
  itemCard: {
    padding: Spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: Radii.md,
    backgroundColor: Colors.surfaceHigh,
  },
  thumbnailPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: Radii.md,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    flex: 1,
    alignItems: 'flex-start',
    gap: 6,
  },
  statusPill: {
    backgroundColor: Colors.surfaceHigh,
    borderRadius: Radii.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  statusPillText: {
    ...Typography.labelMd,
  },
  dateText: {
    ...Typography.bodySm,
    color: Colors.onSurfaceMuted,
  },
  confidenceText: {
    ...Typography.monoMd,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.onSurface,
  },
  deleteButton: {
    width: 38,
    height: 38,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deletePressed: {
    backgroundColor: Colors.surfaceHigh,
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
  emptyButton: {
    width: '100%',
    marginTop: Spacing.xs,
  },
});
