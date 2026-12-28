import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { Card } from '../components/Card';
import { InputField } from '../components/InputField';
import { PrimaryButton } from '../components/PrimaryButton';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';

export default function LoginScreen() {
  const { signIn, continueAsGuest, user, authLoading, isConfigured } =
    useAppState();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/(tabs)');
    }
  }, [authLoading, user]);

  const handleLogin = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter both your email and password.');
      return;
    }
    setErrorMessage(null);
    setSubmitting(true);
    const result = await signIn(trimmedEmail, password);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.error ?? 'Could not sign in. Please try again.');
      return;
    }
    router.replace('/(tabs)');
  };

  const handleGuest = () => {
    setErrorMessage(null);
    continueAsGuest();
    router.replace('/(tabs)');
  };

  const handleRegister = () => {
    setErrorMessage(null);
    router.push('/register' as never);
  };

  if (authLoading) {
    return (
      <DustyMauveBackground>
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Restoring your session...</Text>
        </View>
      </DustyMauveBackground>
    );
  }

  return (
    <DustyMauveBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* 1. Header Card */}
          <AnimatedEntrance delay={0}>
            <Card style={styles.headerCard}>
              <View style={styles.brandRow}>
                <View style={styles.badge}>
                  <Image
                    source={require('../../assets/logo-mark.png')}
                    style={styles.logoMark}
                    resizeMode="contain"
                    accessibilityLabel="AcneScan logo"
                  />
                </View>
                <Image
                  source={require('../../assets/logo-wordmark.png')}
                  style={styles.wordmark}
                  resizeMode="contain"
                  accessibilityLabel="AcneScan"
                />
              </View>
              <Text style={styles.title}>Welcome back</Text>
              <Text style={styles.subtitle}>
                Sign in to sync preferences or continue offline as a guest.
              </Text>
            </Card>
          </AnimatedEntrance>

          {/* 2. Form Card */}
          <AnimatedEntrance delay={70}>
            <Card style={styles.formCard}>
              {!isConfigured ? (
                <View style={styles.infoBanner}>
                  <Feather
                    name="database"
                    size={16}
                    color={Colors.onSurface}
                  />
                  <Text style={styles.infoText}>
                    Supabase keys missing. Add EXPO_PUBLIC_SUPABASE_URL and
                    EXPO_PUBLIC_SUPABASE_ANON_KEY to frontend/mobile/.env.
                  </Text>
                </View>
              ) : null}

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
                placeholder="Enter your password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errorMessage) setErrorMessage(null);
                }}
                isPassword
                autoCapitalize="none"
                autoComplete="password"
                textContentType="password"
              />

              <PrimaryButton
                title={submitting ? 'Signing in...' : 'Login'}
                onPress={handleLogin}
                disabled={submitting}
                style={styles.loginButton}
              />

              <View style={styles.footerRow}>
                <Text style={styles.footerText}>New to AcneScan? </Text>
                <Pressable onPress={handleRegister} hitSlop={8}>
                  <Text style={styles.footerLink}>Register</Text>
                </Pressable>
              </View>
            </Card>
          </AnimatedEntrance>

          {/* 3. Guest Card */}
          <AnimatedEntrance delay={140}>
            <Card style={styles.guestCard}>
              <PrimaryButton
                title="Continue as Guest"
                onPress={handleGuest}
                icon={<Feather name="user" size={18} color={Colors.onPrimary} />}
              />
              <Text style={styles.guestCaption}>
                All scans run offline and stay on your phone.
              </Text>
            </Card>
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
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.pageMargin,
    paddingVertical: Spacing.lg,
    gap: Spacing.md,
  },
  headerCard: {
    gap: Spacing.xs + 2,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 4,
    marginBottom: Spacing.xs,
  },
  badge: {
    width: 52,
    height: 52,
    borderRadius: Radii.full,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMark: {
    width: 36,
    height: 36,
  },
  wordmark: {
    width: 122,
    height: 22,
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
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceHigh,
    borderRadius: Radii.default,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  infoText: {
    ...Typography.bodySm,
    color: Colors.onSurface,
    flex: 1,
  },
  loadingState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm + 4,
  },
  loadingText: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceMuted,
  },
  loginButton: {
    marginTop: Spacing.xs,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.xs,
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
  guestCard: {
    gap: Spacing.sm + 4,
  },
  guestCaption: {
    ...Typography.bodySm,
    color: Colors.onSurfaceMuted,
    textAlign: 'center',
  },
});
