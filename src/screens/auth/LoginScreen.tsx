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
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../types';
import apiService, { ApiError } from '../../services/apiService';
import { tokenStorage } from '../../redux/mmkvStorage';
import { setUser } from '../../redux/slices/userSlice';
import type { UserRole } from '../../redux/slices/userSlice';
import type { AppDispatch } from '../../redux/store';
import AuthBackground from '../../components/common/AuthBackground';
import BrandLogo from '../../components/common/BrandLogo';
import GlassCard from '../../components/common/GlassCard';
import LoginForm, { LoginFormValues } from '../../components/common/LoginForm';
import { colors, spacing } from '../../theme';

type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;

type LoginApiUser = {
  id: string | number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  role?: string;
};

type LoginApiResponse = {
  success?: boolean;
  message?: string;
  token?: string;
  accessToken?: string;
  user?: LoginApiUser;
  data?: {
    token?: string;
    accessToken?: string;
    user?: LoginApiUser;
  };
};

type ApiErrorBody = {
  success?: boolean;
  message?: string;
  errors?: string[];
};

const extractLoginPayload = (response: LoginApiResponse) => {
  const token =
    response.token ??
    response.accessToken ??
    response.data?.token ??
    response.data?.accessToken ??
    '';

  const user = response.user ?? response.data?.user;

  return { token, user };
};

const normalizeRole = (role?: string): UserRole => {
  const value = role?.toUpperCase();
  return value === 'ADMIN' || value === 'USER' ? value : '';
};

const LoginScreen = ({ navigation }: LoginScreenProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (values: LoginFormValues) => {
    setIsLoading(true);

    try {
      const response = await apiService.post<LoginApiResponse>('/auth/login', {
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      const { token, user } = extractLoginPayload(response);

      // Treat a malformed success response as a failure instead of
      // persisting a half-authenticated state.
      if (!token || !user) {
        Alert.alert(
          'Login failed',
          'Unexpected response from the server. Please try again.',
        );
        return;
      }

      tokenStorage.setToken(token);

      dispatch(
        setUser({
          id: String(user.id ?? ''),
          firstName: user.firstName ?? '',
          lastName: user.lastName ?? '',
          email: user.email ?? '',
          phone: user.phone ?? '',
          role: normalizeRole(user.role),
        }),
      );
    } catch (error) {
      if (error instanceof ApiError) {
        const body = error.data as Partial<ApiErrorBody> | null;
        const fieldErrors = Array.isArray(body?.errors) ? body.errors : [];
        const firstError =
          typeof fieldErrors[0] === 'string' ? fieldErrors[0] : undefined;

        if (firstError) {
          Alert.alert(body?.message ?? 'Login failed', firstError);
          return;
        }

        const fallback =
          error.status === 400 || error.status === 401
            ? 'Invalid email or password.'
            : 'Something went wrong. Please try again.';

        Alert.alert('Login failed', body?.message ?? fallback);
        return;
      }

      if (error instanceof Error) {
        Alert.alert('Login failed', error.message || 'An error occurred');
      }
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
                  onPress={() => navigation.navigate('Signup')}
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
