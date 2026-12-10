import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../../theme';

interface PromoBannerProps {
  title: string;
  subtitle: string;
  cta: string;
  onPress?: () => void;
}

const PromoBanner = ({ title, subtitle, cta, onPress }: PromoBannerProps) => {
  return (
    <View style={styles.card}>
      <View style={[styles.circle, styles.circleLarge]} />
      <View style={[styles.circle, styles.circleSmall]} />

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>

      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        onPress={onPress}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>{cta}</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
  },
  circle: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  circleLarge: {
    width: 180,
    height: 180,
    borderRadius: 90,
    right: -50,
    top: -60,
  },
  circleSmall: {
    width: 100,
    height: 100,
    borderRadius: 50,
    right: 40,
    bottom: -50,
  },
  title: { fontSize: 22, fontWeight: '700', color: colors.primaryForeground },
  subtitle: {
    maxWidth: '70%',
    marginTop: spacing.xs,
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  button: {
    alignSelf: 'flex-start',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    height: 38,
    justifyContent: 'center',
    borderRadius: 19,
    backgroundColor: colors.primaryForeground,
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  buttonText: { fontSize: 14, fontWeight: '600', color: colors.primary },
});

export default PromoBanner;
