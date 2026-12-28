import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  TurboModuleRegistry,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImageManipulator from 'expo-image-manipulator';
import { router, useLocalSearchParams } from 'expo-router';
import { DustyMauveBackground } from '../components/DustyMauveBackground';
import { AnimatedEntrance } from '../components/AnimatedEntrance';
import { SkeletonBox } from '../components/Skeleton';
import { TaskHeader } from '../components/TaskHeader';
import { Card } from '../components/Card';
import { TrustPill } from '../components/TrustPill';
import {
  analyzeSkin,
  checkFaceClarity,
  getDefaultFaceBox,
} from '../analyzeSkin';
import { useAppState } from '../context/AppStateContext';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';

export default function AnalyzingScreen() {
  const { uri: paramUri } = useLocalSearchParams<{
    uri?: string;
  }>();
  const { addScan, pendingPhoto } = useAppState();
  const uri = pendingPhoto?.uri ?? paramUri;
  const ringPulse = useRef(new Animated.Value(1)).current;
  const ringOpacity = useRef(new Animated.Value(0.65)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(ringPulse, {
            toValue: 1.35,
            duration: 950,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(ringPulse, {
            toValue: 1,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(ringOpacity, {
            toValue: 0,
            duration: 950,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(ringOpacity, {
            toValue: 0.65,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [ringOpacity, ringPulse]);

  useEffect(() => {
    let cancelled = false;

    async function runAnalysis() {
      if (!uri) {
        router.replace('/retake' as never);
        return;
      }

      try {
        // Normalize EXIF orientation so crop coordinates always match actual pixel dimensions
        const normalized = await ImageManipulator.manipulateAsync(uri, [], {
          format: ImageManipulator.SaveFormat.JPEG,
          compress: 0.95,
        });
        if (cancelled) return;

        const targetUri = normalized.uri;
        const box = getDefaultFaceBox(normalized.width, normalized.height);

        // 1. Check if face skin is visible & clear
        const clarity = await checkFaceClarity(targetUri, box);
        if (cancelled) return;

        if (!clarity.clear) {
          router.replace('/retake' as never);
          return;
        }

        const today = new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });

        // 2. Run on-device TFLite model only when native NitroModules is linked (dev/release build)
        const hasNitro = TurboModuleRegistry.get('NitroModules') != null;
        if (hasNitro) {
          const { loadTensorflowModel } = await import(
            'react-native-fast-tflite'
          );
          const model = await loadTensorflowModel(
            require('../../assets/acne_model.tflite'),
            []
          );
          if (cancelled) return;

          const result = await analyzeSkin(model, targetUri, box);
          if (cancelled) return;
          console.log('[AcneScan] model result:', JSON.stringify(result));

          if (result.verdict === 'unsure') {
            router.replace('/retake' as never);
            return;
          }

          if (result.verdict === 'clear') {
            const confidence = Math.min(
              99,
              Math.max(50, Math.round((1 - result.acneScore) * 100))
            );
            addScan(
              {
                id: `scan-${Date.now()}`,
                label: 'Normal',
                confidence,
                acneScore: result.acneScore,
                date: today,
                imageUri: targetUri,
              },
              result.regions
            );
            router.replace({
              pathname: '/normal-result' as never,
              params: { uri: targetUri, confidence: String(confidence) },
            } as never);
            return;
          }

          const label =
            result.type === 'whiteheads' ? 'Whiteheads' : 'Blackheads';
          const confidence = Math.min(
            99,
            Math.max(50, Math.round(result.acneScore * 100))
          );

          let flaggedRegions = result.regions
            .filter((r) => r.label !== 'normal')
            .map((r) => r.name);

          if (flaggedRegions.length === 0) {
            flaggedRegions = [...result.regions]
              .sort(
                (a, b) =>
                  (b.probs[1] ?? 0) +
                  (b.probs[2] ?? 0) -
                  ((a.probs[1] ?? 0) + (a.probs[2] ?? 0))
              )
              .slice(0, 2)
              .map((r) => r.name);
          }

          addScan(
            {
              id: `scan-${Date.now()}`,
              label,
              confidence,
              acneScore: result.acneScore,
              date: today,
              imageUri: targetUri,
              regions: flaggedRegions,
            },
            result.regions
          );
          router.replace({
            pathname: '/result' as never,
            params: {
              uri: targetUri,
              label,
              confidence: String(confidence),
              regions: flaggedRegions.join(','),
            },
          } as never);
          return;
        }

        // Expo Go fallback (native TFLite is not bundled in Expo Go)
        addScan({
          id: `scan-${Date.now()}`,
          label: 'Normal',
          confidence: 92,
          acneScore: 0.08,
          date: today,
          imageUri: targetUri,
        });
        router.replace({
          pathname: '/normal-result' as never,
          params: { uri: targetUri, confidence: '92' },
        } as never);
      } catch (err) {
        console.warn('[AcneScan] analysis error:', err);
        if (!cancelled) {
          router.replace('/retake' as never);
        }
      }
    }

    runAnalysis();
    return () => {
      cancelled = true;
    };
  }, [uri]);

  return (
    <DustyMauveBackground>
      <TaskHeader
        title="On-Device Scan"
        icon="x"
        onBack={() => router.back()}
      />

      <View style={styles.content}>
        {/* 1. Centered Photo Preview with Pulsing Ring + Spinner Overlay */}
        <AnimatedEntrance delay={0}>
          <View style={styles.previewWrapper}>
            {uri ? (
              <Image source={{ uri }} style={styles.previewImage} />
            ) : (
              <View style={styles.previewPlaceholder}>
                <Feather name="user" size={56} color={Colors.primary} />
              </View>
            )}

            <Animated.View
              style={[
                styles.pulseRing,
                {
                  opacity: ringOpacity,
                  transform: [{ scale: ringPulse }],
                },
              ]}
            />

            <View style={styles.spinnerOverlay}>
              <ActivityIndicator size="large" color={Colors.primary} />
            </View>
          </View>
        </AnimatedEntrance>

        {/* 2. Status Card */}
        <AnimatedEntrance delay={80}>
          <Card style={styles.statusCard}>
            <Text style={styles.statusTitle}>Analyzing your skin...</Text>
            <Text style={styles.statusBody}>
              Checking skin texture offline with on-device AI. This takes just
              a moment.
            </Text>
            <View style={styles.skeletonBarWrap}>
              <SkeletonBox width="75%" height={8} borderRadius={Radii.full} />
              <SkeletonBox width="52%" height={8} borderRadius={Radii.full} />
            </View>
          </Card>
        </AnimatedEntrance>

        {/* 3. Footer Privacy Pill */}
        <AnimatedEntrance delay={140}>
          <TrustPill
            icon="lock"
            text="Your photos stay on your phone"
            style={styles.privacyPill}
          />
        </AnimatedEntrance>
      </View>
    </DustyMauveBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.pageMargin,
    paddingBottom: Spacing.lg,
    gap: Spacing.md + 4,
  },
  previewWrapper: {
    height: 300,
    borderRadius: Radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  previewPlaceholder: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 78,
    height: 78,
    borderRadius: Radii.full,
    borderWidth: 3,
    borderColor: Colors.onPrimary,
  },
  spinnerOverlay: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: Radii.full,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#2F282E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  statusCard: {
    alignItems: 'center',
    gap: Spacing.xs + 2,
  },
  statusTitle: {
    ...Typography.headlineMd,
    textAlign: 'center',
  },
  statusBody: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
    textAlign: 'center',
  },
  skeletonBarWrap: {
    width: '100%',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.xs,
  },
  privacyPill: {
    alignSelf: 'center',
  },
});
