import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  children: React.ReactNode;
  style?: ViewStyle;
};

/**
 * Full-screen dusty-mauve soft gradient background matching the Stitch design system.
 * All text should sit on solid cards, pills, or buttons above this background.
 */
export function DustyMauveBackground({ children, style }: Props) {
  return (
    <LinearGradient
      colors={['#F3EFEA', '#E6DDE3', '#C9BAC4']}
      locations={[0, 0.48, 1]}
      start={{ x: 0.1, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={styles.gradient}
    >
      <SafeAreaView style={[styles.safe, style]}>{children}</SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
});
