import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput } from 'react-native';
import { Lock, Mail } from 'lucide-react-native';
import AppTextInput from './AppTextInput';
import PrimaryButton from './PrimaryButton';
import { colors, spacing } from '../../theme';

export interface LoginFormValues {
  email: string;
  password: string;
}

interface LoginFormProps {
  loading?: boolean;
  onSubmit: (values: LoginFormValues) => void;
  onForgotPassword?: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Shared by customers and admins. The role is decided by the API response
 * after login, not by anything on this screen.
 */
const LoginForm = ({
  loading = false,
  onSubmit,
  onForgotPassword,
}: LoginFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const handleSubmit = () => {
    const next: typeof errors = {};
    const trimmed = email.trim();

    if (!trimmed) next.email = 'Email is required';
    else if (!EMAIL_REGEX.test(trimmed))
      next.email = 'Enter a valid email address';
    if (!password) next.password = 'Password is required';

    setErrors(next);
    if (Object.keys(next).length === 0) {
      onSubmit({ email: trimmed, password });
    }
  };

  return (
    <View style={styles.form}>
      <AppTextInput
        label="Email Address"
        icon={Mail}
        placeholder="you@example.com"
        value={email}
        onChangeText={text => {
          setEmail(text);
          if (errors.email) setErrors(e => ({ ...e, email: undefined }));
        }}
        error={errors.email}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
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
          if (errors.password) setErrors(e => ({ ...e, password: undefined }));
        }}
        error={errors.password}
        isPassword
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
        labelAccessory={
          <Pressable hitSlop={8} onPress={onForgotPassword}>
            <Text style={styles.link}>Forgot password?</Text>
          </Pressable>
        }
      />

      <PrimaryButton
        title="Sign In"
        loadingTitle="Signing in..."
        loading={loading}
        onPress={handleSubmit}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  form: { gap: spacing.xl - 4 },
  link: { fontSize: 12, color: colors.primary },
});

export default LoginForm;
