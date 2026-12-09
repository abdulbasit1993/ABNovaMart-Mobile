import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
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
import { validateSignup } from '../../utils/validateSignup';
import type {
  SignupErrors,
  SignupFormValues,
} from '../../utils/validateSignup';
import { Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react-native';
import AuthBackground from '../../components/common/AuthBackground';
import BrandLogo from '../../components/common/BrandLogo';
import GlassCard from '../../components/common/GlassCard';
import AppTextInput from '../../components/common/AppTextInput';
import PrimaryButton from '../../components/common/PrimaryButton';
import { colors, spacing } from '../../theme';

export type { SignupFormValues };

type SignupScreenProps = NativeStackScreenProps<AuthStackParamList, 'Signup'>;

type RegisterApiUser = {
  id: string | number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  role?: string;
};

type RegisterApiResponse = {
  success?: boolean;
  message?: string;
  token?: string;
  accessToken?: string;
  user?: RegisterApiUser;
  data?: {
    token?: string;
    accessToken?: string;
    user?: RegisterApiUser;
  };
};

type ApiErrorBody = {
  success?: boolean;
  message?: string;
  errors?: string[];
};

const extractAuthPayload = (response: RegisterApiResponse) => {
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

const PHONE_PLACEHOLDER = '15550001234';

const SignupScreen = ({ navigation }: SignupScreenProps) => {
  const dispatch = useDispatch<AppDispatch>();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<SignupErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  const lastNameRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const emailRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const phoneRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const confirmPasswordRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const clearError = (key: keyof SignupFormValues) =>
    setErrors(current =>
      current[key] ? { ...current, [key]: undefined } : current,
    );

  const handleSubmit = async () => {
    const { errors: next, normalized } = validateSignup({
      firstName,
      lastName,
      email,
      phone,
      password,
      confirmPassword,
    });

    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setIsLoading(true);

    try {
      const payloadData = {
        email: normalized.email,
        password: normalized.password,
        firstName: normalized.firstName,
        lastName: normalized.lastName,
        ...(normalized.phone ? { phone: normalized.phone } : {}),
      };

      const response = await apiService.post<RegisterApiResponse>(
        '/auth/register',
        payloadData,
      );

      console.log('response data /auth/register: ', response);

      const { token, user } = extractAuthPayload(response);

      // Backend created the account but did not return a user payload.
      if (!user) {
        Alert.alert('Account created', 'Please sign in to continue.', [
          { text: 'OK', onPress: () => navigation.navigate('Login') },
        ]);
        return;
      }

      // Backend created the account but requires a separate login
      // (no token returned). Never persist a half-authenticated state.
      if (!token) {
        Alert.alert(
          'Account created',
          'Please sign in with your new account.',
          [{ text: 'OK', onPress: () => navigation.navigate('Login') }],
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
          role: normalizeRole(user.role) || 'USER',
        }),
      );
    } catch (error) {
      if (error instanceof ApiError) {
        const body = error.data as Partial<ApiErrorBody> | null;

        // Duplicate email comes back as 400 with only a message
        if (
          error.status === 400 &&
          body?.message?.toLowerCase().includes('email already exists')
        ) {
          setErrors(current => ({
            ...current,
            email: body.message ?? 'User with this email already exists',
          }));
          return;
        }

        const fieldErrors = Array.isArray(body?.errors) ? body.errors : [];
        const firstError =
          typeof fieldErrors[0] === 'string' ? fieldErrors[0] : undefined;

        console.error('firstError: ', firstError);

        Alert.alert(
          body?.message ?? 'Error',
          firstError ?? 'Something went wrong.',
        );
        return;
      }

      if (error instanceof Error) {
        Alert.alert('Error', error.message || 'An error occured');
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
                  <Text style={styles.title}>Create account</Text>
                  <Text style={styles.subtitle}>
                    Join ABNovaMart and start shopping today!
                  </Text>
                </View>
              </View>

              <View style={styles.form}>
                <View style={styles.row}>
                  <View style={styles.col}>
                    <AppTextInput
                      label="First Name"
                      icon={User}
                      placeholder="John"
                      value={firstName}
                      onChangeText={text => {
                        setFirstName(text);
                        clearError('firstName');
                      }}
                      error={errors.firstName}
                      autoCapitalize="words"
                      autoComplete="name-given"
                      textContentType="givenName"
                      returnKeyType="next"
                      onSubmitEditing={() => lastNameRef.current?.focus()}
                    />
                  </View>

                  <View style={styles.col}>
                    <AppTextInput
                      ref={lastNameRef}
                      label="Last Name"
                      icon={User}
                      placeholder="Doe"
                      value={lastName}
                      onChangeText={text => {
                        setLastName(text);
                        clearError('lastName');
                      }}
                      error={errors.lastName}
                      autoCapitalize="words"
                      autoComplete="name-family"
                      textContentType="familyName"
                      returnKeyType="next"
                      onSubmitEditing={() => emailRef.current?.focus()}
                    />
                  </View>
                </View>

                <AppTextInput
                  ref={emailRef}
                  label="Email Address"
                  icon={Mail}
                  placeholder="you@example.com"
                  value={email}
                  onChangeText={text => {
                    setEmail(text);
                    clearError('email');
                  }}
                  error={errors.email}
                  keyboardType="email-address"
                  autoComplete="email"
                  textContentType="emailAddress"
                  returnKeyType="next"
                  onSubmitEditing={() => phoneRef.current?.focus()}
                />

                <AppTextInput
                  ref={phoneRef}
                  label="Phone Number"
                  icon={Phone}
                  placeholder="+1 555 000 1234"
                  value={phone}
                  onChangeText={text => {
                    setPhone(text);
                    clearError('phone');
                  }}
                  error={errors.phone}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  textContentType="telephoneNumber"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />

                <AppTextInput
                  ref={passwordRef}
                  label="Password"
                  icon={Lock}
                  placeholder="••••••••"
                  value={password}
                  onChangeText={text => {
                    setPassword(text);
                    clearError('password');
                  }}
                  error={errors.password}
                  isPassword
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="next"
                  onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                />

                <AppTextInput
                  ref={confirmPasswordRef}
                  label="Confirm Password"
                  icon={ShieldCheck}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChangeText={text => {
                    setConfirmPassword(text);
                    clearError('confirmPassword');
                  }}
                  error={errors.confirmPassword}
                  isPassword
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="done"
                />

                <PrimaryButton
                  title="Create Account"
                  loadingTitle="Creating account..."
                  loading={isLoading}
                  onPress={handleSubmit}
                />
              </View>

              <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <Pressable
                  hitSlop={8}
                  onPress={() => navigation.navigate('Login')}
                >
                  <Text style={styles.footerLink}>Sign in</Text>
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
    textAlign: 'center',
  },
  form: { gap: spacing.xl - 4 },
  row: { flexDirection: 'row', gap: spacing.md },
  col: { flex: 1 },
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

export default SignupScreen;
