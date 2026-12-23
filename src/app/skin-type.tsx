import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { DustyMauveBackground } from '../components/DustyMauveBackground';
import { TaskHeader } from '../components/TaskHeader';
import { Card } from '../components/Card';
import { PrimaryButton } from '../components/PrimaryButton';
import {
  SkinTypeOption,
  useAppState,
} from '../context/AppStateContext';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';

const SKIN_TYPE_OPTIONS: Array<{
  type: SkinTypeOption;
  description: string;
}> = [
  {
    type: 'Oily',
    description: 'Visible shine across forehead, nose, and cheeks',
  },
  {
    type: 'Dry',
    description: 'Feels tight, rough, or flaky after washing',
  },
  {
    type: 'Combination',
    description: 'Oily T-zone with normal or dry cheeks',
  },
  {
    type: 'Normal',
    description: 'Balanced hydration with minimal shine or dryness',
  },
  {
    type: 'Sensitive',
    description: 'Prone to redness, stinging, or irritation',
  },
];

export default function SkinTypeScreen() {
  const { skinType, setSkinType } = useAppState();
  const [selected, setSelected] = useState<SkinTypeOption>(skinType);

  const handleSave = () => {
    setSkinType(selected);
    router.back();
  };

  return (
    <DustyMauveBackground>
      <TaskHeader title="Skin Type" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Prompt Card */}
        <Card style={styles.promptCard}>
          <Text style={styles.promptTitle}>What is your skin type?</Text>
          <Text style={styles.promptSubtitle}>
            We tailor your skincare tips based on your selection.
          </Text>
        </Card>

        {/* 2. Radio Option Cards */}
        <View style={styles.optionsList}>
          {SKIN_TYPE_OPTIONS.map((item) => {
            const isSelected = selected === item.type;
            return (
              <Pressable
                key={item.type}
                onPress={() => setSelected(item.type)}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                style={[
                  styles.optionCard,
                  isSelected ? styles.optionCardSelected : styles.optionCardDefault,
                ]}
              >
                <View style={styles.optionTextCol}>
                  <Text style={styles.optionTitle}>{item.type}</Text>
                  <Text style={styles.optionDescription}>
                    {item.description}
                  </Text>
                </View>

                <View
                  style={[
                    styles.radioOuter,
                    isSelected
                      ? styles.radioOuterSelected
                      : styles.radioOuterDefault,
                  ]}
                >
                  {isSelected ? (
                    <Feather name="check" size={14} color={Colors.onPrimary} />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* 3. Bottom Save Button */}
      <View style={styles.footer}>
        <PrimaryButton title="Save" onPress={handleSave} />
      </View>
    </DustyMauveBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
  },
  promptCard: {
    gap: Spacing.xs,
  },
  promptTitle: {
    ...Typography.headlineMd,
  },
  promptSubtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
  },
  optionsList: {
    gap: Spacing.sm + 4,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    borderRadius: Radii.lg,
    paddingHorizontal: Spacing.md + 4,
    paddingVertical: Spacing.md,
  },
  optionCardDefault: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  optionCardSelected: {
    backgroundColor: Colors.surfaceHigh,
    borderWidth: 1.5,
    borderColor: Colors.outline,
  },
  optionTextCol: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    ...Typography.titleMd,
  },
  optionDescription: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterDefault: {
    borderWidth: 1.5,
    borderColor: Colors.outlineVariant,
    backgroundColor: 'transparent',
  },
  radioOuterSelected: {
    backgroundColor: Colors.primary,
  },
  footer: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
  },
});
