import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TurboModuleRegistry,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect } from 'expo-router';
import { DustyMauveBackground } from '../components/DustyMauveBackground';
import { TaskHeader } from '../components/TaskHeader';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import type { VisionFaceCameraHandle } from '../components/VisionFaceCamera';
import { useAppState } from '../context/AppStateContext';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';

const HAS_NITRO = TurboModuleRegistry.get('NitroModules') != null;

const VisionFaceCameraComponent = HAS_NITRO
  ? (
      require('../components/VisionFaceCamera') as typeof import('../components/VisionFaceCamera')
    ).VisionFaceCamera
  : null;

export default function CaptureScreen() {
  const { setPendingPhoto } = useAppState();
  const visionRef = useRef<VisionFaceCameraHandle>(null);
  const expoCameraRef = useRef<CameraView>(null);
  const [expoPermission, requestExpoPermission] = useCameraPermissions();

  const [isFocused, setIsFocused] = useState(true);
  const [busy, setBusy] = useState(false);
  const [facing, setFacing] = useState<'front' | 'back'>('front');
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [isAligned, setIsAligned] = useState(false);
  const [visionPermission, setVisionPermission] = useState(false);
  const [previewSize, setPreviewSize] = useState({ width: 0, height: 0 });

  const ovalPulse = useRef(new Animated.Value(1)).current;
  const alignAnim = useRef(new Animated.Value(0)).current;
  const shutterScale = useRef(new Animated.Value(1)).current;

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => setIsFocused(false);
    }, [])
  );

  useEffect(() => {
    if (
      !HAS_NITRO &&
      expoPermission &&
      !expoPermission.granted &&
      expoPermission.canAskAgain
    ) {
      requestExpoPermission();
    }
  }, [expoPermission, requestExpoPermission]);

  // Breathing pulse while aligning; crisp lock-in when aligned
  useEffect(() => {
    if (isAligned) {
      Animated.sequence([
        Animated.timing(ovalPulse, {
          toValue: 1.04,
          duration: 180,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(ovalPulse, {
          toValue: 1,
          useNativeDriver: true,
          speed: 22,
          bounciness: 8,
        }),
      ]).start();
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(ovalPulse, {
          toValue: 1.03,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(ovalPulse, {
          toValue: 1,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isAligned, ovalPulse]);

  useEffect(() => {
    Animated.timing(alignAnim, {
      toValue: isAligned ? 1 : 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [alignAnim, isAligned]);

  const ovalBorderColor = alignAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255,255,255,0.9)', '#34C759'],
  });

  const animateShutter = (toValue: number) => {
    Animated.spring(shutterScale, {
      toValue,
      useNativeDriver: true,
      speed: 28,
      bounciness: 6,
    }).start();
  };

  const goToAnalyzing = (uri: string, width?: number, height?: number) => {
    setPendingPhoto({ uri, width, height });
    router.push('/analyzing' as never);
  };

  const toggleTorch = () => {
    setTorchEnabled((prev) => {
      const next = !prev;
      if (next && facing === 'front') {
        setFacing('back');
      }
      return next;
    });
  };

  const toggleFacing = () => {
    setIsAligned(false);
    setFacing((prev) => {
      const next = prev === 'front' ? 'back' : 'front';
      if (next === 'front') {
        setTorchEnabled(false);
      }
      return next;
    });
  };

  const handleTakePhoto = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (HAS_NITRO) {
        if (!visionRef.current) {
          console.warn('[AcneScan] vision camera ref is not ready');
          Alert.alert(
            'Camera Not Ready',
            'Please wait a moment for the camera to finish starting.'
          );
          return;
        }
        const photo = await visionRef.current.capture();
        if (photo) {
          goToAnalyzing(photo.uri, photo.width, photo.height);
        }
        return;
      }

      if (!expoPermission?.granted) {
        const res = await requestExpoPermission();
        if (!res.granted) {
          Alert.alert(
            'Camera Permission Needed',
            'Please allow camera access to scan your face in the app.'
          );
          return;
        }
      }
      const photo = await expoCameraRef.current?.takePictureAsync({
        quality: 0.9,
      });
      if (photo?.uri) {
        goToAnalyzing(photo.uri, photo.width, photo.height);
      }
    } catch (err) {
      console.warn('[AcneScan] capture error:', err);
      const message =
        err instanceof Error ? err.message : 'Could not take photo.';
      Alert.alert('Capture Failed', message);
    } finally {
      setBusy(false);
    }
  };

  const handlePickGallery = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Photo Library Permission Needed',
          'Please allow photo library access to choose an existing photo.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.9,
      });

      const asset = result.assets?.[0];
      if (!result.canceled && asset?.uri) {
        goToAnalyzing(asset.uri, asset.width, asset.height);
      }
    } finally {
      setBusy(false);
    }
  };

  const cameraActive = HAS_NITRO
    ? visionPermission
    : Boolean(expoPermission?.granted);

  return (
    <DustyMauveBackground>
      <TaskHeader
        title="Scan Face"
        rightSlot={
          <View style={styles.progressPill}>
            <View
              style={[
                styles.progressRing,
                isAligned && styles.progressRingAligned,
              ]}
            >
              <View
                style={[
                  styles.progressRingInner,
                  isAligned && styles.progressRingInnerAligned,
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {isAligned ? '100%' : '85%'}
            </Text>
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Camera Preview (VisionCamera in dev build, Expo Camera in Expo Go) */}
        <View
          style={styles.previewContainer}
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            setPreviewSize({ width, height });
          }}
        >
          {VisionFaceCameraComponent ? (
            <>
              <VisionFaceCameraComponent
                ref={visionRef}
                isActive={isFocused}
                facing={facing}
                torchEnabled={torchEnabled}
                previewSize={previewSize}
                onAlignmentChange={setIsAligned}
                onPermissionChange={setVisionPermission}
              />
              {visionPermission ? (
                <View pointerEvents="none" style={styles.overlayLayer}>
                  <Animated.View
                    style={[
                      styles.ovalGuideWrap,
                      { transform: [{ scale: ovalPulse }] },
                    ]}
                  >
                    <Animated.View
                      style={[
                        styles.ovalGuide,
                        { borderColor: ovalBorderColor },
                      ]}
                    />
                  </Animated.View>
                  <View
                    style={[
                      styles.alignPill,
                      isAligned && styles.alignPillAligned,
                    ]}
                  >
                    {isAligned ? (
                      <Feather
                        name="check-circle"
                        size={14}
                        color={Colors.success}
                      />
                    ) : null}
                    <Text
                      style={[
                        styles.alignPillText,
                        isAligned && styles.alignPillTextAligned,
                      ]}
                    >
                      {isAligned ? 'Face aligned' : 'Align your face'}
                    </Text>
                  </View>
                </View>
              ) : null}
            </>
          ) : expoPermission?.granted ? (
            <>
              <CameraView
                ref={expoCameraRef}
                style={StyleSheet.absoluteFill}
                facing={facing}
                mirror={facing === 'front'}
                enableTorch={torchEnabled}
              />
              <View pointerEvents="none" style={styles.overlayLayer}>
                <Animated.View
                  style={[
                    styles.ovalGuideWrap,
                    { transform: [{ scale: ovalPulse }] },
                  ]}
                >
                  <View style={styles.ovalGuide} />
                </Animated.View>
                <View style={styles.alignPill}>
                  <Text style={styles.alignPillText}>Align your face</Text>
                </View>
              </View>
            </>
          ) : (
            <View style={styles.permissionBox}>
              <Feather name="camera-off" size={32} color={Colors.onPrimary} />
              <Text style={styles.permissionText}>
                Camera permission is needed to preview your face here.
              </Text>
              <PrimaryButton
                title="Allow Camera"
                onPress={requestExpoPermission}
                style={styles.allowButton}
              />
            </View>
          )}
        </View>

        {/* 2. Lighting Tips Card */}
        <Card style={styles.tipsCard}>
          <View style={styles.tipsRow}>
            <View style={styles.sunBadge}>
              <Feather name="sun" size={20} color={Colors.onSurface} />
            </View>
            <View style={styles.tipsTextCol}>
              <Text style={styles.tipsHeading}>Lighting tips</Text>
              <Text style={styles.tipsBody}>
                Face soft daylight, avoid harsh shadows, and hold steady inside
                the oval.
              </Text>
            </View>
          </View>
        </Card>

        {/* 3. Capture Controls */}
        <View style={styles.controls}>
          <View style={styles.shutterRow}>
            <Pressable
              onPress={toggleFacing}
              disabled={!cameraActive || busy}
              style={({ pressed }) => [
                styles.sideButton,
                pressed && styles.sideButtonPressed,
                (!cameraActive || busy) && styles.shutterDisabled,
              ]}
              accessibilityLabel="Switch camera"
            >
              <Feather name="refresh-cw" size={20} color={Colors.onSurface} />
            </Pressable>

            <Animated.View style={{ transform: [{ scale: shutterScale }] }}>
              <Pressable
                onPress={handleTakePhoto}
                onPressIn={() => cameraActive && !busy && animateShutter(0.92)}
                onPressOut={() => animateShutter(1)}
                disabled={busy || !cameraActive}
                style={[
                  styles.shutterButton,
                  (!cameraActive || busy) && styles.shutterDisabled,
                ]}
                accessibilityLabel="Take photo"
              >
                <View style={styles.shutterInner}>
                  <Feather name="camera" size={26} color={Colors.onPrimary} />
                </View>
              </Pressable>
            </Animated.View>

            <Pressable
              onPress={toggleTorch}
              disabled={!cameraActive || busy}
              style={({ pressed }) => [
                styles.sideButton,
                torchEnabled && styles.sideButtonActive,
                pressed && styles.sideButtonPressed,
                (!cameraActive || busy) && styles.shutterDisabled,
              ]}
              accessibilityLabel={
                torchEnabled ? 'Turn off flashlight' : 'Turn on flashlight'
              }
            >
              <Feather
                name={torchEnabled ? 'zap' : 'zap-off'}
                size={20}
                color={torchEnabled ? Colors.onPrimary : Colors.onSurface}
              />
            </Pressable>
          </View>

          <PrimaryButton
            title="Choose from Gallery"
            onPress={handlePickGallery}
            disabled={busy}
            icon={<Feather name="image" size={18} color={Colors.onPrimary} />}
            style={styles.galleryButton}
          />
        </View>
      </ScrollView>
    </DustyMauveBackground>
  );
}

const styles = StyleSheet.create({
  progressPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radii.full,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  progressRing: {
    width: 16,
    height: 16,
    borderRadius: Radii.full,
    borderWidth: 2.5,
    borderColor: Colors.primary,
    borderTopColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressRingInner: {
    width: 4,
    height: 4,
    borderRadius: Radii.full,
    backgroundColor: Colors.primary,
  },
  progressRingAligned: {
    borderColor: '#34C759',
    borderTopColor: '#34C759',
  },
  progressRingInnerAligned: {
    backgroundColor: '#34C759',
  },
  progressText: {
    ...Typography.monoMd,
    fontSize: 12,
    lineHeight: 16,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  previewContainer: {
    height: 340,
    borderRadius: Radii.xl,
    backgroundColor: '#3D353B',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    overflow: 'hidden',
    position: 'relative',
  },
  overlayLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ovalGuideWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ovalGuide: {
    width: 180,
    height: 236,
    borderRadius: 118,
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.9)',
  },
  alignPill: {
    position: 'absolute',
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    borderRadius: Radii.full,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  alignPillAligned: {
    borderWidth: 1,
    borderColor: '#34C759',
  },
  alignPillText: {
    ...Typography.labelMd,
  },
  alignPillTextAligned: {
    color: Colors.success,
  },
  permissionBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  permissionText: {
    ...Typography.bodyMd,
    color: Colors.onPrimary,
    textAlign: 'center',
  },
  allowButton: {
    minWidth: 170,
  },
  tipsCard: {
    padding: Spacing.md + 4,
  },
  tipsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  sunBadge: {
    width: 42,
    height: 42,
    borderRadius: Radii.full,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipsTextCol: {
    flex: 1,
    gap: 4,
  },
  tipsHeading: {
    ...Typography.titleLg,
  },
  tipsBody: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
  },
  controls: {
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  shutterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  sideButton: {
    width: 48,
    height: 48,
    borderRadius: Radii.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  sideButtonPressed: {
    opacity: 0.85,
  },
  shutterButton: {
    width: 74,
    height: 74,
    borderRadius: Radii.full,
    backgroundColor: Colors.onPrimary,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#2F282E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  shutterDisabled: {
    opacity: 0.5,
  },
  shutterInner: {
    width: '100%',
    height: '100%',
    borderRadius: Radii.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryButton: {
    width: '100%',
  },
});
