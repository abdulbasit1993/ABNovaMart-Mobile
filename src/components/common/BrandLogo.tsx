import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ShoppingBag } from 'lucide-react-native';
import { colors, radius, spacing } from '../../theme';

/** "AB[Nova]Mart" wordmark with the shopping-bag badge, like the web header. */
const BrandLogo = () => {
  return (
    <View style={styles.row}>
      <View style={styles.badge}>
        <ShoppingBag size="28" color={colors.primary} />
      </View>
      <Text style={styles.wordmark}>
        AB<Text style={styles.accent}>Nova</Text>Mart
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  badge: {
    padding: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.primarySoft,
  },
  wordmark: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
  },
  accent: {
    color: colors.primary,
  },
});

export default BrandLogo;
