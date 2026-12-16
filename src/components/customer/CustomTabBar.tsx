import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { House, LayoutGrid, ShoppingCart, User } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import type { CustomerTabParamList } from '../../types';
import { useSelector } from 'react-redux';
import { selectCartCount } from '../../redux/slices/cartSlice';
import { colors, spacing } from '../../theme';

const TAB_ICONS: Record<keyof CustomerTabParamList, LucideIcon> = {
  Home: House,
  Categories: LayoutGrid,
  Cart: ShoppingCart,
  Profile: User,
};

const CustomTabBar = ({
  state,
  descriptors,
  navigation,
  insets,
}: BottomTabBarProps) => {
  const cartCount = useSelector(selectCartCount);

  return (
    <View
      style={[
        styles.bar,
        { paddingBottom: Math.max(insets.bottom, spacing.sm) },
      ]}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        const Icon = TAB_ICONS[route.name as keyof CustomerTabParamList];
        const label =
          typeof options.tabBarLabel === 'string'
            ? options.tabBarLabel
            : options.title ?? route.name;
        const badge =
          route.name === 'Cart' && cartCount > 0
            ? cartCount > 99
              ? '99+'
              : String(cartCount)
            : undefined;
        const color = focused ? colors.primary : colors.textSubtle;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({ type: 'tabLongPress', target: route.key });
        };

        return (
          <Pressable
            key={route.key}
            style={styles.tab}
            onPress={onPress}
            onLongPress={onLongPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
          >
            <View style={[styles.pill, focused && styles.pillActive]}>
              {Icon && (
                <Icon size={22} color={color} strokeWidth={focused ? 2.4 : 2} />
              )}
              {badge !== undefined && badge !== null && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{badge}</Text>
                </View>
              )}
            </View>
            <Text
              style={[styles.label, { color }, focused && styles.labelActive]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.bgDark,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
  pill: {
    width: 56,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: {
    backgroundColor: colors.primarySoft,
  },
  label: { fontSize: 11, fontWeight: '500' },
  labelActive: { fontWeight: '600' },
  badge: {
    position: 'absolute',
    top: -2,
    right: 6,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.destructive,
  },
  badgeText: { fontSize: 10, fontWeight: '700', color: colors.bgDark },
});

export default CustomTabBar;
