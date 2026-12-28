import React, { useEffect, useRef } from 'react';
import {
  Animated,
  DimensionValue,
  Easing,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { DustyMauveBackground } from './DustyMauveBackground';
import { Colors, Radii, Spacing } from '../theme/tokens';

type SkeletonBoxProps = {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
};

export function SkeletonBox({
  width = '100%',
  height = 16,
  borderRadius = Radii.sm,
  style,
}: SkeletonBoxProps) {
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        styles.box,
        {
          width,
          height,
          borderRadius,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
}

/**
 * Full-screen card skeleton matching the AcneScan Stitch layout.
 * Used during initial font/screen loading so there is never a blank flash.
 */
export function ScreenSkeleton({ cardCount = 3 }: { cardCount?: number }) {
  return (
    <DustyMauveBackground>
      <View style={styles.container}>
        {/* Header skeleton card */}
        <View style={styles.card}>
          <SkeletonBox width={42} height={42} borderRadius={Radii.full} />
          <SkeletonBox width="58%" height={26} borderRadius={Radii.default} />
          <SkeletonBox width="85%" height={14} />
        </View>

        {/* Body skeleton cards */}
        {Array.from({ length: cardCount }).map((_, idx) => (
          <View key={idx} style={styles.card}>
            <View style={styles.row}>
              <SkeletonBox width={48} height={48} borderRadius={Radii.md} />
              <View style={styles.col}>
                <SkeletonBox width="65%" height={18} />
                <SkeletonBox width="45%" height={13} />
              </View>
            </View>
            <SkeletonBox width="100%" height={44} borderRadius={Radii.md} />
          </View>
        ))}
      </View>
    </DustyMauveBackground>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: Colors.surfaceVariant,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.md,
    gap: Spacing.md,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    padding: Spacing.lg,
    gap: Spacing.sm + 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  col: {
    flex: 1,
    gap: Spacing.sm,
  },
});
