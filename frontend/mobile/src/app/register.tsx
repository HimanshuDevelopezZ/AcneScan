import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { DustyMauveBackground } from '../components/DustyMauveBackground';
import { AnimatedEntrance } from '../components/AnimatedEntrance';
import { TaskHeader } from '../components/TaskHeader';
import { Card } from '../components/Card';
import { InputField } from '../components/InputField';
import { PrimaryButton } from '../components/PrimaryButton';
import { TrustPill } from '../components/TrustPill';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';

export default function RegisterScreen() {
  const { signUp } = useAppState();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleCreateAccount = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail || !password) {
      setErrorMessage('Please fill in your name, email, and password.');
      setSuccessMessage(null);
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters.');
      setSuccessMessage(null);
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setSubmitting(true);
    const result = await signUp(trimmedName, trimmedEmail, password);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMessage(
        result.error ?? 'Could not create your account. Please try again.'
      );
      return;
    }

    if (result.needsEmailConfirmation) {
      setSuccessMessage(
        'Account created! Please check your email to confirm your address, then log in.'
      );
      return;
    }

    router.replace('/(tabs)');
  };

  const handleGoToLogin = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <DustyMauveBackground>
      <TaskHeader
        title="AcneScan"
        titleContent={
          <Image
            source={require('../../assets/logo-wordmark.png')}
            style={styles.headerWordmark}
            resizeMode="contain"
            accessibilityLabel="AcneScan"
          />
        }
        onBack={handleGoToLogin}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* 1. Title Card */}
          <AnimatedEntrance delay={0}>
            <Card style={styles.titleCard}>
              <Text style={styles.title}>Create your account</Text>
              <Text style={styles.subtitle}>
                Save your skin profile and keep your scans organized.
              </Text>
            </Card>
          </AnimatedEntrance>

          {/* 2. Form Card */}
          <AnimatedEntrance delay={70}>
            <Card style={styles.formCard}>
              {errorMessage ? (
                <View style={styles.errorBanner}>
                  <Feather
                    name="alert-circle"
                    size={16}
                    color={Colors.onErrorContainer}
                  />
                  <Text style={styles.errorText}>{errorMessage}</Text>
                </View>
              ) : null}

              {successMessage ? (
                <View style={styles.successBanner}>
                  <Feather
                    name="check-circle"
                    size={16}
                    color={Colors.success}
                  />
                  <Text style={styles.successText}>{successMessage}</Text>
                </View>
              ) : null}

              <InputField
                label="Name"
                placeholder="Alex Rivera"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (errorMessage) setErrorMessage(null);
                }}
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
              />

              <InputField
                label="Email"
                placeholder="alex@example.com"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (errorMessage) setErrorMessage(null);
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
              />

              <InputField
                label="Password"
                placeholder="At least 8 characters"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errorMessage) setErrorMessage(null);
                }}
                isPassword
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
              />

              <PrimaryButton
                title={submitting ? 'Creating account...' : 'Create Account'}
                onPress={handleCreateAccount}
                disabled={submitting}
                style={styles.submitButton}
              />
            </Card>
          </AnimatedEntrance>

          {/* 3. Privacy Pill */}
          <AnimatedEntrance delay={140}>
            <TrustPill
              icon="lock"
              text="Your scan photos are never uploaded to the cloud."
            />
          </AnimatedEntrance>

          {/* 4. Footer Pill */}
          <AnimatedEntrance delay={190}>
            <View style={styles.footerPill}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Pressable onPress={handleGoToLogin} hitSlop={8}>
                <Text style={styles.footerLink}>Login</Text>
              </Pressable>
            </View>
          </AnimatedEntrance>
        </ScrollView>
      </KeyboardAvoidingView>
    </DustyMauveBackground>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  headerWordmark: {
    width: 100,
    height: 18,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  titleCard: {
    gap: Spacing.xs + 2,
  },
  title: {
    ...Typography.headlineLg,
  },
  subtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
  },
  formCard: {
    gap: Spacing.md,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.errorContainer,
    borderRadius: Radii.default,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  errorText: {
    ...Typography.bodySm,
    color: Colors.onErrorContainer,
    flex: 1,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceHigh,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radii.default,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  successText: {
    ...Typography.bodySm,
    color: Colors.success,
    flex: 1,
  },
  submitButton: {
    marginTop: Spacing.xs,
  },
  footerPill: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radii.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
  },
  footerText: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
  },
  footerLink: {
    ...Typography.labelLg,
    color: Colors.onSurface,
    textDecorationLine: 'underline',
  },
});
