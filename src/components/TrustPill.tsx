import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';

type Props = {
  icon?: 'lock' | 'info';
  text: string;
  style?: ViewStyle;
};

export function TrustPill({ icon = 'lock', text, style }: Props) {
  return (
    <View style={[styles.pill, style]}>
      <Feather name={icon} size={15} color={Colors.primary} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radii.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
  },
  text: {
    ...Typography.bodySm,
    color: Colors.onSurface,
    flexShrink: 1,
  },
});
