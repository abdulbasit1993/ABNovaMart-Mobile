import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthBackground from '../../components/common/AuthBackground';
import BrandLogo from '../../components/common/BrandLogo';
import GlassCard from '../../components/common/GlassCard';
import LoginForm, { LoginFormValues } from '../../components/common/LoginForm';
import { colors, spacing } from '../../theme';

const LoginScreen = () => {
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (_values: LoginFormValues) => {
    setIsLoading(true);
    console.log('LoginScreen --- _values ===>> ', _values);

    try {
      // TODO: POST to login endpoint via apiService
      // dispatch(setUser(...)), store token, then let the RootNavigator
      // switch stacks based on the user role

      await new Promise<void>(resolve => setTimeout(resolve, 1500)); // UI demo only, TODO: remove it after API integration
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <AuthBackground />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.safe}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <GlassCard>
              <View style={styles.header}>
                <BrandLogo />
                <View style={styles.titles}>
                  <Text style={styles.title}>Welcome</Text>
                  <Text style={styles.subtitle}>
                    Sign in to continue shopping
                  </Text>
                </View>
              </View>

              <LoginForm
                loading={isLoading}
                onSubmit={handleLogin}
                onForgotPassword={() => {
                  // TODO: add navigation to ForgotPassword
                }}
              />

              <View style={styles.footer}>
                <Text style={styles.footerText}>Don't have an account? </Text>
                <Pressable
                  hitSlop={8}
                  onPress={() => {
                    // TODO: add navigation to Register / Signup
                  }}
                >
                  <Text style={styles.footerLink}>Create one now</Text>
                </Pressable>
              </View>
            </GlassCard>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgDark },
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xxl,
  },
  header: {
    alignItems: 'center',
    gap: spacing.lg,
    marginBottom: spacing.xl,
  },
  titles: { alignItems: 'center', gap: spacing.xs },
  title: { fontSize: 24, fontWeight: '700', color: colors.text },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  footerLink: { fontSize: 14, fontWeight: '500', color: colors.primary },
});

export default LoginScreen;
