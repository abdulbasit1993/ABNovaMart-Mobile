import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, MapPin } from 'lucide-react-native';
import type { Address } from '../../types/api.types';
import { colors, spacing, radius } from '../../theme';

type Props = {
  address: Address;
  selected?: boolean;
  onPress?: () => void;
  footer?: React.ReactNode;
};

const AddressCard = ({ address, selected, onPress, footer }: Props) => {
  const cityLine = [address.city, address.state, address.postalCode]
    .filter(Boolean)
    .join(', ');

  return (
    <View style={[styles.card, selected && styles.cardSelected]}>
      <Pressable
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityState={onPress ? { selected } : undefined}
        onPress={onPress}
        style={({ pressed }) => [
          styles.body,
          pressed && onPress && styles.pressed,
        ]}
      >
        <View style={styles.header}>
          <View style={styles.icon}>
            <MapPin size={16} color={colors.primary} />
          </View>

          <View style={styles.headerText}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{address.fullName}</Text>

              {address.isDefault ? (
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultBadgeText}>Default</Text>
                </View>
              ) : null}
            </View>

            <Text style={styles.phone}>{address.phone}</Text>
          </View>

          {selected ? (
            <View style={styles.check}>
              <Check size={14} color={colors.primaryForeground} />
            </View>
          ) : null}
        </View>

        <Text style={styles.line}>{address.addressLine}</Text>

        <Text style={styles.line}>{cityLine}</Text>
        <Text style={styles.line}>{address.country}</Text>
      </Pressable>

      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  cardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  body: {
    gap: spacing.xs,
    padding: spacing.lg,
  },
  pressed: { opacity: 0.8 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  icon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  headerText: { flex: 1, gap: 2 },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: { fontSize: 15, fontWeight: '600', color: colors.text },
  defaultBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  phone: { fontSize: 12, color: colors.textMuted },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  line: { fontSize: 13, lineHeight: 19, color: colors.textLabel },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});

export default AddressCard;
