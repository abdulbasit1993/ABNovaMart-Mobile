import React, { forwardRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TextInputProps,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { colors, radius, spacing } from '../../theme';

interface AppTextInputProps extends TextInputProps {
  label: string;
  icon: LucideIcon;
  error?: string;
  /** Rendered on the right side of the label row (e.g. "Forgot password?"). */
  labelAccessory?: React.ReactNode;
  /** Hides text and shows an eye toggle. */
  isPassword?: boolean;
}

const AppTextInput = forwardRef<
  React.ComponentRef<typeof TextInput>,
  AppTextInputProps
>(
  (
    {
      label,
      icon: Icon,
      error,
      labelAccessory,
      isPassword = false,
      onFocus,
      onBlur,
      style,
      ...rest
    },
    ref,
  ) => {
    const [focused, setFocused] = useState(false);
    const [visible, setVisible] = useState(false);

    const borderColor = error
      ? colors.destructive
      : focused
      ? colors.primary
      : colors.border;

    return (
      <View style={styles.wrapper}>
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          {labelAccessory}
        </View>

        <View style={[styles.field, { borderColor }]}>
          <View style={styles.leftIcon} pointerEvents="none">
            <Icon size={18} color={colors.textSubtle} />
          </View>

          <TextInput
            ref={ref}
            style={[styles.input, isPassword && styles.inputWithToggle, style]}
            placeholderTextColor={colors.textSubtle}
            selectionColor={colors.primary}
            keyboardAppearance="dark"
            secureTextEntry={isPassword && !visible}
            autoCapitalize="none"
            autoCorrect={false}
            onFocus={e => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={e => {
              setFocused(false);
              onBlur?.(e);
            }}
            {...rest}
          />

          {isPassword && (
            <Pressable
              style={styles.rightToggle}
              hitSlop={10}
              onPress={() => setVisible(v => !v)}
              accessibilityRole="button"
              accessibilityLabel={visible ? 'Hide password' : 'Show password'}
            >
              {visible ? (
                <EyeOff size={18} color={colors.textSubtle} />
              ) : (
                <Eye size={18} color={colors.textSubtle} />
              )}
            </Pressable>
          )}
        </View>

        {!!error && <Text style={styles.error}>{error}</Text>}
      </View>
    );
  },
);

AppTextInput.displayName = 'AppTextInput';

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: { fontSize: 14, fontWeight: '500', color: colors.textLabel },
  field: {
    height: 50,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceInput,
  },
  leftIcon: { position: 'absolute', left: 14 },
  input: {
    flex: 1,
    paddingLeft: 44,
    paddingRight: spacing.lg,
    fontSize: 15,
    color: colors.text,
  },
  inputWithToggle: { paddingRight: 44 },
  rightToggle: { position: 'absolute', right: 14 },
  error: { fontSize: 12, color: colors.destructive },
});

export default AppTextInput;
