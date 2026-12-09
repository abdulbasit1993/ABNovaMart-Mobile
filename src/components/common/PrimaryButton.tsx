import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleSheet,
  Text,
} from 'react-native';
import { colors, radius, spacing } from '../../theme';

interface PrimaryButtonProps extends Omit<PressableProps, 'children'> {
  title: string;
  loading?: boolean;
  loadingTitle?: string;
}

const PrimaryButton = ({
  title,
  loading = false,
  loadingTitle,
  disabled,
  style,
  ...rest
}: PrimaryButtonProps) => {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        isDisabled && styles.disabled,
        typeof style === 'function' ? style({ pressed }) : style,
      ]}
      {...rest}
    >
      {loading && (
        <ActivityIndicator size="small" color={colors.primaryForeground} />
      )}
      <Text style={styles.label}>
        {loading ? loadingTitle ?? title : title}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 6,
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.7 },
  label: { fontSize: 16, fontWeight: '600', color: colors.primaryForeground },
});

export default PrimaryButton;
