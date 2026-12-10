import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bell } from 'lucide-react-native';
import { colors, spacing } from '../../theme';

interface HomeHeaderProps {
  name: string;
  hasUnread?: boolean;
  onPressNotifications?: () => void;
}

const HomeHeader = ({
  name,
  hasUnread = false,
  onPressNotifications,
}: HomeHeaderProps) => (
  <View style={styles.row}>
    <View>
      <Text style={styles.subtitle}>Welcome back</Text>
      <Text style={styles.title}>Hi, {name}</Text>
    </View>

    <Pressable
      style={styles.bell}
      onPress={onPressNotifications}
      accessibilityRole="button"
      accessibilityLabel="Notifications"
    >
      <Bell size={20} color={colors.text} />
      {hasUnread && <View style={styles.dot} />}
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subtitle: { fontSize: 14, color: colors.textMuted },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, marginTop: 2 },
  bell: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  dot: {
    position: 'absolute',
    top: 11,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.destructive,
    borderWidth: 1.5,
    borderColor: colors.bgDark,
  },
});

export default HomeHeader;
