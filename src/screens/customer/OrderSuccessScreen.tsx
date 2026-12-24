import React from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import PrimaryButton from '../../components/common/PrimaryButton';
import type { RootStackParamList } from '../../types';
import { colors, radius, spacing } from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderSuccess'>;

const OrderSuccessScreen = ({ navigation, route }: Props) => {
  const { orderId } = route.params;

  const continueShopping = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Customer', params: { screen: 'Home' } }],
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" />

      <View style={styles.content}>
        <View style={styles.badge}>
          <Text style={styles.badgeMark}>✓</Text>
        </View>

        <Text style={styles.title}>Payment received</Text>

        <Text style={styles.message}>
          Your order has been placed successfully.
        </Text>

        <View style={styles.referenceCard}>
          <Text style={styles.referenceLabel}>Order reference</Text>
          <Text style={styles.referenceValue} selectable>
            {orderId}
          </Text>
        </View>

        <PrimaryButton title="Continue shopping" onPress={continueShopping} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgDark },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  badgeMark: {
    fontSize: 34,
    fontWeight: '700',
    color: colors.primary,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
    textAlign: 'center',
  },
  referenceCard: {
    width: '100%',
    padding: spacing.lg,
    marginVertical: spacing.sm,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  referenceLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  referenceValue: {
    fontSize: 14,
    color: colors.text,
  },
});

export default OrderSuccessScreen;
