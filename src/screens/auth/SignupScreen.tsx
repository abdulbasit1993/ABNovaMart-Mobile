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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react-native';
import AuthBackground from '../../components/common/AuthBackground';
import BrandLogo from '../../components/common/BrandLogo';
import GlassCard from '../../components/common/GlassCard';
import AppTextInput from '../../components/common/AppTextInput';
import PrimaryButton from '../../components/common/PrimaryButton';
import { colors, spacing } from '../../theme';

export interface SignupFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

type SignupErrors = Partial<Record<keyof SignupFormValues, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9]{7,15}$/;

const SignupScreen = () => {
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
    const next: SignupErrors = {};
    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedFirstName) next.firstName = 'First name is required';
    if (!trimmedLastName) next.lastName = 'Last name is required';

    if (!trimmedEmail) next.email = 'Email is required';
    else if (!EMAIL_REGEX.test(trimmedEmail))
      next.email = 'Enter a valid email address';

    if (!trimmedPhone) next.phone = 'Phone number is required';
    else if (!PHONE_REGEX.test(trimmedPhone))
      next.phone = 'Enter a valid phone number';

    if (!password) next.password = 'Password is required';
    else if (password.length < 8)
      next.password = 'Password must be at least 8 characters';

    if (!confirmPassword) next.confirmPassword = 'Please confirm your password';
    else if (confirmPassword !== password)
      next.confirmPassword = 'Passwords do not match';

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const values: SignupFormValues = {
      firstName: trimmedFirstName,
      lastName: trimmedLastName,
      email: trimmedEmail,
      phone: trimmedPhone,
      password,
      confirmPassword,
    };

    setIsLoading(true);
    console.log('SignupScreen --- values ===>> ', values);

    try {
      // TODO: POST to register endpoint via apiService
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
                </View>
              </View>

              <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <Pressable
                  hitSlop={8}
                  onPress={() => {
                    // TODO: add navigation to Login
                  }}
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

export default SignupScreen;
