import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Colors, Radii, Typography } from '../theme/tokens';

export type FaceRegionName =
  | 'forehead'
  | 'left cheek'
  | 'right cheek'
  | 'nose'
  | 'chin';

// Coordinates inside the centered face photo card (percentages)
const REGION_COORDS: Record<
  FaceRegionName,
  { top: `${number}%`; left: `${number}%`; label: string; size: number }
> = {
  forehead: { top: '20%', left: '44%', label: 'Forehead', size: 54 },
  'left cheek': { top: '50%', left: '26%', label: 'L. Cheek', size: 50 },
  'right cheek': { top: '50%', left: '62%', label: 'R. Cheek', size: 50 },
  nose: { top: '44%', left: '45%', label: 'Nose', size: 44 },
  chin: { top: '70%', left: '44%', label: 'Chin', size: 48 },
};

type Props = {
  regions: string[];
};

function ScribbleSpot({
  region,
  delay,
}: {
  region: FaceRegionName;
  delay: number;
}) {
  const coord = REGION_COORDS[region];
  const scale = useRef(new Animated.Value(0.4)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 280,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        delay,
        speed: 18,
        bounciness: 10,
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, opacity, scale]);

  const half = coord.size / 2;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.spotWrap,
        {
          top: coord.top,
          left: coord.left,
          marginLeft: -half,
          marginTop: -half,
          opacity,
          transform: [{ scale }],
        },
      ]}
    >
      {/* Outer hand-drawn scribble loop 1 */}
      <View
        style={[
          styles.scribbleOuter,
          {
            width: coord.size,
            height: coord.size * 0.84,
            borderRadius: coord.size,
          },
        ]}
      />
      {/* Inner offset scribble loop 2 */}
      <View
        style={[
          styles.scribbleInner,
          {
            width: coord.size * 0.86,
            height: coord.size * 0.94,
            borderRadius: coord.size,
          },
        ]}
      />
      {/* Center pinpoint dot */}
      <View style={styles.centerDot} />

      {/* Region label pill */}
      <View style={styles.tagPill}>
        <Text style={styles.tagText}>{coord.label}</Text>
      </View>
    </Animated.View>
  );
}

/**
 * Hand-drawn style scribble art overlay highlighting the face regions
 * where the scan detected skin concerns.
 */
export function SkinScribbleOverlay({ regions }: Props) {
  const validRegions = regions.filter(
    (r): r is FaceRegionName => r in REGION_COORDS
  );

  if (validRegions.length === 0) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.container}>
      {validRegions.map((region, idx) => (
        <ScribbleSpot key={region} region={region} delay={120 + idx * 110} />
      ))}

      <View style={styles.legendPill}>
        <View style={styles.legendDot} />
        <Text style={styles.legendText}>
          Highlighted: {validRegions.map((r) => REGION_COORDS[r].label).join(', ')}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 10,
    elevation: 4,
  },
  spotWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scribbleOuter: {
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    borderStyle: 'dashed',
    transform: [{ rotate: '-10deg' }],
    backgroundColor: 'rgba(119, 107, 117, 0.28)',
  },
  scribbleInner: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#FFB4A2',
    transform: [{ rotate: '14deg' }],
  },
  centerDot: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: Radii.full,
    backgroundColor: '#FAF8F6',
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  tagPill: {
    marginTop: 4,
    backgroundColor: 'rgba(240, 237, 233, 0.92)',
    borderRadius: Radii.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  tagText: {
    ...Typography.labelSm,
    fontSize: 10,
    lineHeight: 13,
  },
  legendPill: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(240, 237, 233, 0.92)',
    borderRadius: Radii.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: Radii.full,
    backgroundColor: Colors.primary,
  },
  legendText: {
    ...Typography.labelSm,
    fontSize: 11,
    lineHeight: 14,
  },
});
