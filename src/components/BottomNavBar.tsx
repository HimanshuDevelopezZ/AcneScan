import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors, Fonts, Radii } from '../theme/tokens';

type BottomNavBarProps = {
  state: {
    index: number;
    routes: Array<{ key: string; name: string }>;
  };
  navigateToTab: (routeKey: string) => void;
};

export function BottomNavBar({ state, navigateToTab }: BottomNavBarProps) {
  const insets = useSafeAreaInsets();
  const currentRoute = state.routes[state.index]?.name;
  const fabScale = useRef(new Animated.Value(1)).current;

  const animateFab = (toValue: number) => {
    Animated.spring(fabScale, {
      toValue,
      useNativeDriver: true,
      speed: 26,
      bounciness: 8,
    }).start();
  };

  const navigateTab = (name: string) => {
    const target = state.routes.find((r) => r.name === name);
    if (target) {
      navigateToTab(target.key);
    }
  };

  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, 10) },
      ]}
    >
      {/* Left 2 tabs */}
      <TabItem
        label="Home"
        active={currentRoute === 'index'}
        onPress={() => navigateTab('index')}
        icon={(color) => <Feather name="home" size={20} color={color} />}
      />
      <TabItem
        label="History"
        active={currentRoute === 'history'}
        onPress={() => navigateTab('history')}
        icon={(color) => <Feather name="clock" size={20} color={color} />}
      />

      {/* Center elevated Scan FAB */}
      <View style={styles.scanSlot}>
        <Animated.View style={{ transform: [{ scale: fabScale }] }}>
          <Pressable
            onPress={() => router.push('/capture' as never)}
            onPressIn={() => animateFab(0.9)}
            onPressOut={() => animateFab(1)}
            style={({ pressed }) => [
              styles.scanFab,
              pressed && styles.scanFabPressed,
            ]}
            accessibilityLabel="Start Scan"
          >
            <Feather name="camera" size={24} color={Colors.onPrimary} />
          </Pressable>
        </Animated.View>
        <Text style={styles.scanLabel}>Scan</Text>
      </View>

      {/* Right 2 tabs */}
      <TabItem
        label="Tips"
        active={currentRoute === 'tips'}
        onPress={() => navigateTab('tips')}
        icon={(color) => (
          <MaterialCommunityIcons
            name="sprout-outline"
            size={21}
            color={color}
          />
        )}
      />
      <TabItem
        label="Doctors"
        active={currentRoute === 'dermatologists'}
        onPress={() => navigateTab('dermatologists')}
        icon={(color) => (
          <MaterialCommunityIcons
            name="medical-bag"
            size={20}
            color={color}
          />
        )}
      />
    </View>
  );
}

function TabItem({
  label,
  active,
  onPress,
  icon,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  icon: (color: string) => React.ReactNode;
}) {
  const color = active ? Colors.onPrimary : 'rgba(255,255,255,0.72)';
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed: 30,
      bounciness: 6,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animateTo(0.92)}
      onPressOut={() => animateTo(1)}
      style={styles.tabItem}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
    >
      <Animated.View
        style={[
          styles.iconWrap,
          active && styles.iconWrapActive,
          { transform: [{ scale }] },
        ]}
      >
        {icon(color)}
      </Animated.View>
      <Text style={[styles.tabLabel, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    backgroundColor: Colors.primary,
    paddingTop: 10,
    paddingHorizontal: 8,
    borderTopLeftRadius: Radii.lg,
    borderTopRightRadius: Radii.lg,
    elevation: 8,
    shadowColor: '#2F282E',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconWrap: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Radii.full,
  },
  iconWrapActive: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  tabLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    lineHeight: 14,
  },
  scanSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: -28,
    gap: 3,
  },
  scanFab: {
    width: 56,
    height: 56,
    borderRadius: Radii.full,
    backgroundColor: Colors.primary,
    borderWidth: 3,
    borderColor: Colors.onPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#2F282E',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  scanFabPressed: {
    backgroundColor: Colors.primaryContainer,
  },
  scanLabel: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    lineHeight: 14,
    color: Colors.onPrimary,
  },
});
