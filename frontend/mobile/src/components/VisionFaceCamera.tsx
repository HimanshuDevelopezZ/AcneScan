import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import {
  type CameraRef,
  useCameraPermission,
  usePhotoOutput,
} from 'react-native-vision-camera';
import {
  Camera as FaceDetectorCamera,
  transformFacesToPreviewCoordinates,
  type Face,
} from 'react-native-vision-camera-face-detector';
import { PrimaryButton } from './PrimaryButton';
import { Colors, Spacing, Typography } from '../theme/tokens';

export type VisionFaceCameraHandle = {
  capture: () => Promise<{ uri: string; width: number; height: number } | null>;
};

type Props = {
  isActive: boolean;
  facing: 'front' | 'back';
  torchEnabled: boolean;
  previewSize: { width: number; height: number };
  onAlignmentChange: (aligned: boolean) => void;
  onPermissionChange?: (granted: boolean) => void;
};

function isFaceAlignedInOval(
  faces: Face[],
  previewSize: { width: number; height: number }
): boolean {
  if (!faces || faces.length === 0) return false;
  const face = faces[0];
  const pw = previewSize.width > 0 ? previewSize.width : face.frameWidth || 1;
  const ph =
    previewSize.height > 0 ? previewSize.height : face.frameHeight || 1;
  const cx = (face.bounds.x + face.bounds.width / 2) / pw;
  const cy = (face.bounds.y + face.bounds.height / 2) / ph;
  const sizeRatio = face.bounds.width / pw;

  const centered = cx >= 0.25 && cx <= 0.75 && cy >= 0.2 && cy <= 0.8;
  const goodSize = sizeRatio >= 0.18;
  const facingForward =
    Math.abs(face.yawAngle) < 25 && Math.abs(face.pitchAngle) < 25;

  return centered && goodSize && facingForward;
}

export const VisionFaceCamera = forwardRef<VisionFaceCameraHandle, Props>(
  function VisionFaceCamera(
    {
      isActive,
      facing,
      torchEnabled,
      previewSize,
      onAlignmentChange,
      onPermissionChange,
    },
    ref
  ) {
    const cameraRef = useRef<CameraRef>(null);
    const { hasPermission, canRequestPermission, requestPermission } =
      useCameraPermission();
    const photoOutput = usePhotoOutput({ qualityPrioritization: 'quality' });

    useEffect(() => {
      onPermissionChange?.(hasPermission);
    }, [hasPermission, onPermissionChange]);

    useEffect(() => {
      if (!hasPermission && canRequestPermission) {
        requestPermission();
      }
    }, [hasPermission, canRequestPermission, requestPermission]);

    useImperativeHandle(
      ref,
      () => ({
        async capture() {
          if (!hasPermission) {
            const granted = await requestPermission();
            if (!granted) return null;
          }
          const photo = await photoOutput.capturePhoto({ flashMode: 'off' }, {});
          const path = await photo.saveToTemporaryFileAsync();
          const uri = path.startsWith('file://') ? path : `file://${path}`;
          const width = photo.width;
          const height = photo.height;
          photo.dispose();
          return { uri, width, height };
        },
      }),
      [hasPermission, photoOutput, requestPermission]
    );

    const handleFacesDetected = useCallback(
      (faces: Face[]) => {
        const mapped = cameraRef.current
          ? transformFacesToPreviewCoordinates(faces, cameraRef.current)
          : faces;
        onAlignmentChange(isFaceAlignedInOval(mapped, previewSize));
      },
      [onAlignmentChange, previewSize]
    );

    if (!hasPermission) {
      return (
        <View style={styles.permissionBox}>
          <Feather name="camera-off" size={32} color={Colors.onPrimary} />
          <Text style={styles.permissionText}>
            Camera permission is needed to preview your face here.
          </Text>
          <PrimaryButton
            title="Allow Camera"
            onPress={requestPermission}
            style={styles.allowButton}
          />
        </View>
      );
    }

    return (
      <FaceDetectorCamera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        isActive={isActive && hasPermission}
        device={facing}
        mirrorMode="auto"
        torchMode={torchEnabled ? 'on' : 'off'}
        outputs={[photoOutput]}
        performanceMode="fast"
        minFaceSize={0.2}
        trackingEnabled={true}
        onFacesDetected={handleFacesDetected}
        onError={(err) => {
          console.warn('[AcneScan] FaceDetector error:', err);
        }}
      />
    );
  }
);

const styles = StyleSheet.create({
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
});
