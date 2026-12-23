import React from 'react';
import { Tabs } from 'expo-router';
import { BottomNavBar } from '../../components/BottomNavBar';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'shift',
        sceneStyle: { backgroundColor: '#C9BAC4' },
      }}
      tabBar={(props) => <BottomNavBar {...props} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="history" />
      <Tabs.Screen name="tips" />
      <Tabs.Screen name="dermatologists" />
    </Tabs>
  );
}
