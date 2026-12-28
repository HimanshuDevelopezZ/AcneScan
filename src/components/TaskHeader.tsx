import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';

type Props = {
  title: string;
  titleContent?: React.ReactNode;
  icon?: 'arrow-left' | 'x';
  onBack?: () => void;
  rightSlot?: React.ReactNode;
};

export function TaskHeader({
  title,
  titleContent,
  icon = 'arrow-left',
  onBack,
  rightSlot,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed: 28,
      bounciness: 6,
    }).start();
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Pressable
          onPress={handleBack}
          onPressIn={() => animateTo(0.92)}
          onPressOut={() => animateTo(1)}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          accessibilityLabel={icon === 'x' ? 'Close' : 'Go back'}
        >
          <Feather name={icon} size={20} color={Colors.onSurface} />
        </Pressable>
      </Animated.View>

      <View style={styles.titlePill} accessibilityLabel={title}>
        {titleContent ?? <Text style={styles.titleText}>{title}</Text>}
      </View>

      <View style={styles.rightSlot}>{rightSlot ?? <View style={styles.spacer} />}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: Radii.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    backgroundColor: Colors.surfaceHigh,
  },
  titlePill: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radii.full,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  titleText: {
    ...Typography.labelLg,
  },
  rightSlot: {
    minWidth: 42,
    alignItems: 'flex-end',
  },
  spacer: {
    width: 42,
  },
});
