import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { DustyMauveBackground } from '../../components/DustyMauveBackground';
import { AnimatedEntrance } from '../../components/AnimatedEntrance';
import { ScreenSkeleton } from '../../components/Skeleton';
import { Card } from '../../components/Card';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useAppState } from '../../context/AppStateContext';
import { useInitialSkeleton } from '../../hooks/useInitialSkeleton';
import { Colors, Radii, Spacing, Typography } from '../../theme/tokens';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const { userName, skinType, scans, user, signOut } = useAppState();
  const loading = useInitialSkeleton(260);
  const latestScan = scans[0];

  const handleSignOut = async () => {
    await signOut();
    router.replace('/');
  };

  if (loading) {
    return <ScreenSkeleton cardCount={3} />;
  }

  const openLatestScan = () => {
    if (!latestScan) return;
    if (latestScan.label === 'Normal') {
      router.push({
        pathname: '/normal-result' as never,
        params: {
          uri: latestScan.imageUri ?? '',
          confidence: String(latestScan.confidence),
        },
      } as never);
    } else {
      router.push({
        pathname: '/result' as never,
        params: {
          uri: latestScan.imageUri ?? '',
          label: latestScan.label,
          confidence: String(latestScan.confidence),
          regions: (latestScan.regions ?? []).join(','),
        },
      } as never);
    }
  };

  return (
    <DustyMauveBackground>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Greeting Card */}
        <AnimatedEntrance delay={0}>
          <Card style={styles.greetingCard}>
            <View style={styles.statusRow}>
              <View style={styles.statusLeft}>
                <View style={styles.statusDot} />
                <Image
                  source={require('../../../assets/logo-wordmark.png')}
                  style={styles.statusWordmark}
                  resizeMode="contain"
                  accessibilityLabel="AcneScan"
                />
                <Text style={styles.statusText}>· Offline AI</Text>
              </View>
              <Pressable
                onPress={handleSignOut}
                hitSlop={8}
                style={styles.signOutPill}
                accessibilityLabel={user ? 'Sign out' : 'Go to login'}
              >
                <Feather
                  name={user ? 'log-out' : 'log-in'}
                  size={13}
                  color={Colors.onSurfaceMuted}
                />
                <Text style={styles.signOutText}>
                  {user ? 'Sign out' : 'Sign in'}
                </Text>
              </Pressable>
            </View>
            <Text style={styles.greetingTitle}>
              {getGreeting()}, {userName}
            </Text>
            <Text style={styles.subtitle}>
              Check your skin calmly in natural light.
            </Text>
          </Card>
        </AnimatedEntrance>

        {/* 2. Quick Skin Check Card */}
        <AnimatedEntrance delay={60}>
          <Card style={styles.quickCheckCard}>
            <View style={styles.quickCheckRow}>
              <View style={styles.quickCheckTextCol}>
                <Text style={styles.cardHeading}>Quick skin check</Text>
                <Text style={styles.cardBody}>
                  Take a front-facing photo for an instant on-device scan.
                </Text>
              </View>
              <View style={styles.circleBadge}>
                <Image
                  source={require('../../../assets/logo-mark.png')}
                  style={styles.quickCheckLogo}
                  resizeMode="contain"
                  accessibilityLabel="AcneScan logo"
                />
              </View>
            </View>

            <PrimaryButton
              title="Start Scan"
              onPress={() => router.push('/capture' as never)}
              icon={<Feather name="camera" size={18} color={Colors.onPrimary} />}
            />
          </Card>
        </AnimatedEntrance>

        {/* 3. Last Scan Section */}
        <AnimatedEntrance delay={120}>
          <View style={styles.sectionHeaderPill}>
            <Text style={styles.sectionHeaderText}>Last scan</Text>
            <Pressable
              onPress={() => router.push('/(tabs)/history')}
              hitSlop={8}
            >
              <Text style={styles.seeAllLink}>See all</Text>
            </Pressable>
          </View>

          {latestScan ? (
            <Pressable
              onPress={openLatestScan}
              style={({ pressed }) => pressed && styles.cardPressed}
            >
              <Card style={[styles.lastScanCard, { marginTop: Spacing.md }]}>
                <View style={styles.lastScanRow}>
                  {latestScan.imageUri ? (
                    <Image
                      source={{ uri: latestScan.imageUri }}
                      style={styles.thumbnailImage}
                    />
                  ) : (
                    <View style={styles.thumbnailPlaceholder}>
                      <Feather name="user" size={24} color={Colors.primary} />
                    </View>
                  )}

                  <View style={styles.lastScanInfo}>
                    <View style={styles.resultPill}>
                      <Text style={styles.resultPillText}>
                        {latestScan.label}
                      </Text>
                    </View>
                    <Text style={styles.confidenceText}>
                      Confidence: {latestScan.confidence}%
                    </Text>
                  </View>

                  <Text style={styles.dateText}>{latestScan.date}</Text>
                </View>
              </Card>
            </Pressable>
          ) : (
            <Card style={[styles.lastScanCard, { marginTop: Spacing.md }]}>
              <Text style={styles.cardBody}>
                No scans yet. Start your first offline scan above.
              </Text>
            </Card>
          )}
        </AnimatedEntrance>

        {/* 4. Skin Type Shortcut Card */}
        <AnimatedEntrance delay={180}>
          <Pressable
            onPress={() => router.push('/skin-type' as never)}
            style={({ pressed }) => pressed && styles.cardPressed}
          >
            <Card style={styles.shortcutCard}>
              <View style={styles.shortcutRow}>
                <View style={styles.squareBadge}>
                  <Feather name="droplet" size={20} color={Colors.onSurface} />
                </View>
                <View style={styles.shortcutTextCol}>
                  <Text style={styles.shortcutTitle}>Skin type</Text>
                  <Text style={styles.shortcutSub}>
                    {skinType} · Tap to update
                  </Text>
                </View>
                <Feather
                  name="chevron-right"
                  size={20}
                  color={Colors.onSurfaceMuted}
                />
              </View>
            </Card>
          </Pressable>
        </AnimatedEntrance>

        {/* 5. Tip of the Day Card */}
        <AnimatedEntrance delay={240}>
          <Card style={styles.tipCard}>
            <View style={styles.tipRow}>
              <View style={styles.circleBadge}>
                <MaterialCommunityIcons
                  name="lightbulb-outline"
                  size={22}
                  color={Colors.onSurface}
                />
              </View>
              <View style={styles.tipTextCol}>
                <Text style={styles.cardHeading}>Tip of the day</Text>
                <Text style={styles.cardBody}>
                  Use lukewarm water instead of hot water when washing your face
                  to keep your skin barrier calm.
                </Text>
              </View>
            </View>
          </Card>
        </AnimatedEntrance>

        {/* 6. Trust & Disclaimer Card */}
        <AnimatedEntrance delay={280}>
          <Card style={styles.trustCard}>
            <View style={styles.trustRow}>
              <Feather name="lock" size={15} color={Colors.primary} />
              <Text style={styles.trustText}>
                Your photos stay on your phone
              </Text>
            </View>
            <View style={styles.trustRow}>
              <Feather name="info" size={15} color={Colors.primary} />
              <Text style={styles.trustText}>
                General guidance only, not a medical diagnosis
              </Text>
            </View>
          </Card>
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
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  thumbnailImage: {
    width: 56,
    height: 56,
    borderRadius: Radii.md,
    backgroundColor: Colors.surfaceHigh,
  },
  greetingCard: {
    gap: Spacing.xs + 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs + 2,
    marginBottom: 2,
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs + 2,
  },
  signOutPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.full,
    backgroundColor: Colors.surfaceHigh,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  signOutText: {
    ...Typography.labelSm,
    color: Colors.onSurfaceMuted,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: Radii.full,
    backgroundColor: Colors.primary,
  },
  statusWordmark: {
    width: 78,
    height: 14,
  },
  statusText: {
    ...Typography.labelSm,
    color: Colors.onSurfaceMuted,
  },
  greetingTitle: {
    ...Typography.headlineLg,
  },
  subtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
  },
  quickCheckCard: {
    gap: Spacing.md,
  },
  quickCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  quickCheckTextCol: {
    flex: 1,
    gap: Spacing.xs,
  },
  cardHeading: {
    ...Typography.headlineMd,
  },
  cardBody: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
  },
  circleBadge: {
    width: 48,
    height: 48,
    borderRadius: Radii.full,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickCheckLogo: {
    width: 32,
    height: 32,
  },
  sectionHeaderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radii.lg,
    paddingHorizontal: Spacing.md + 4,
    paddingVertical: 12,
  },
  sectionHeaderText: {
    ...Typography.titleMd,
  },
  seeAllLink: {
    ...Typography.labelMd,
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
  lastScanCard: {
    padding: Spacing.md,
  },
  lastScanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  thumbnailPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: Radii.md,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lastScanInfo: {
    flex: 1,
    alignItems: 'flex-start',
    gap: 6,
  },
  resultPill: {
    backgroundColor: Colors.surfaceHigh,
    borderRadius: Radii.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  resultPillText: {
    ...Typography.labelMd,
  },
  confidenceText: {
    ...Typography.monoMd,
    color: Colors.onSurfaceMuted,
    fontSize: 13,
  },
  dateText: {
    ...Typography.bodySm,
    color: Colors.onSurfaceMuted,
  },
  shortcutCard: {
    padding: Spacing.md,
  },
  shortcutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  squareBadge: {
    width: 44,
    height: 44,
    borderRadius: Radii.md,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutTextCol: {
    flex: 1,
    gap: 2,
  },
  shortcutTitle: {
    ...Typography.titleMd,
  },
  shortcutSub: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
  },
  tipCard: {
    padding: Spacing.lg,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  tipTextCol: {
    flex: 1,
    gap: Spacing.xs,
  },
  trustCard: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  trustText: {
    ...Typography.bodySm,
    color: Colors.onSurface,
    flex: 1,
  },
});
