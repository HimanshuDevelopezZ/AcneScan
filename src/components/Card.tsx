import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Colors, Radii, Spacing } from '../theme/tokens';

type Props = {
  children: React.ReactNode;
  variant?: 'surface' | 'highlight';
  style?: StyleProp<ViewStyle>;
};

export function Card({ children, variant = 'surface', style }: Props) {
  return (
    <View
      style={[
        styles.card,
        variant === 'highlight' ? styles.highlight : styles.surface,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  surface: {
    backgroundColor: Colors.surface,
  },
  highlight: {
    backgroundColor: Colors.surfaceHigh,
  },
});
