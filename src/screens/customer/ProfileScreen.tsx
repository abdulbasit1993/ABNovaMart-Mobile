import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import {
  BadgeCheck,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
} from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import apiService, { ApiError } from '../../services/apiService';
import { tokenStorage } from '../../redux/mmkvStorage';
import { logout, setUser } from '../../redux/slices/userSlice';
import type { UserRole, UserState } from '../../redux/slices/userSlice';
import type { AppDispatch, RootState } from '../../redux/store';
import { colors, radius, spacing } from '../../theme';

type ProfileApiUser = {
  id: string | number;
  firstName?: string | null;
  lastName?: string | null;
  email: string;
  phone?: string | null;
  role?: string | null;
};

type ProfileApiResponse = {
  success?: boolean;
  message?: string;
  user?: ProfileApiUser;
};

type ApiErrorBody = {
  message?: string;
};

const normalizeRole = (role?: string | null): UserRole => {
  const value = role?.toUpperCase();
  return value === 'ADMIN' || value === 'USER' ? value : '';
};

const getInitials = (
  firstName?: string,
  lastName?: string,
  email?: string,
): string => {
  const initials = `${firstName?.[0] ?? ''}${
    lastName?.[0] ?? ''
  }`.toUpperCase();

  if (initials) return initials;

  return email?.[0]?.toUpperCase() ?? '?';
};

const getErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    const body = error.data as Partial<ApiErrorBody> | null;

    if (error.status === 401) {
      return 'Your session is invalid. Please log in again.';
    }

    return body?.message ?? 'Failed to load your profile.';
  }

  if (error instanceof Error) return error.message;

  return 'Failed to load your profile.';
};

type InfoRowProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  isLast?: boolean;
};

const InfoRow = ({ icon: Icon, label, value, isLast }: InfoRowProps) => (
  <View style={[styles.infoRow, !isLast && styles.infoRowBorder]}>
    <View style={styles.infoIcon}>
      <Icon size={18} color={colors.primary} />
    </View>

    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  </View>
);

const ProfileScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const cachedUser = useSelector((state: RootState) => state.user);

  const [profile, setProfile] = useState<UserState | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isMounted = useRef(true);

  // Show persisted Redux data right away, then replace it with fresh API data.
  const hasCachedUser = Boolean(cachedUser.id);
  const user = profile ?? (hasCachedUser ? cachedUser : null);

  const fetchProfile = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      try {
        const response = await apiService.get<ProfileApiResponse>('/user/me');

        if (!isMounted.current) return;

        if (!response?.user) {
          throw new Error('Unexpected response from the server.');
        }

        const nextUser: UserState = {
          id: String(response.user.id ?? ''),
          firstName: response.user.firstName ?? '',
          lastName: response.user.lastName ?? '',
          email: response.user.email ?? '',
          phone: response.user.phone ?? '',
          role: normalizeRole(response.user.role),
        };

        setProfile(nextUser);
        dispatch(setUser(nextUser));
      } catch (err) {
        if (!isMounted.current) return;

        console.warn('Failed to load profile: ', err);
        setError(getErrorMessage(err));
      } finally {
        if (isMounted.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [dispatch],
  );

  useEffect(() => {
    isMounted.current = true;
    fetchProfile();

    return () => {
      isMounted.current = false;
    };
  }, [fetchProfile]);

  const handleLogout = useCallback(() => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          tokenStorage.removeToken();
          dispatch(logout());
        },
      },
    ]);
  }, [dispatch]);

  const fullName =
    `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim() || 'Customer';
  const initials = getInitials(user?.firstName, user?.lastName, user?.email);
  const roleLabel = user?.role === 'ADMIN' ? 'Admin' : 'Customer';

  const showInitialLoader = loading && !user;
  const showErrorState = !loading && !user && Boolean(error);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchProfile(true)}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.bgDark}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>Manage your account details</Text>
        </View>

        {showInitialLoader ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.stateText}>Loading your profile...</Text>
          </View>
        ) : showErrorState ? (
          <View style={styles.stateCard}>
            <Text style={styles.stateTitle}>Couldn't load your profile</Text>
            <Text style={styles.stateText}>{error}</Text>

            <Pressable
              accessibilityRole="button"
              onPress={() => fetchProfile()}
              style={({ pressed }) => [
                styles.retryButton,
                pressed && styles.pressed,
              ]}
            >
              <RefreshCw size={16} color={colors.primary} />
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <View style={styles.identity}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials}</Text>
                </View>

                <View style={styles.identityText}>
                  <Text style={styles.name}>{fullName}</Text>
                  <Text style={styles.email} numberOfLines={1}>
                    {user?.email || 'No email available'}
                  </Text>
                </View>
              </View>

              <View style={styles.roleBadge}>
                <BadgeCheck size={14} color={colors.primary} />
                <Text style={styles.roleText}>{roleLabel}</Text>
              </View>
            </View>

            {error ? (
              <View style={styles.inlineError}>
                <Text style={styles.inlineErrorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Account information</Text>

              <InfoRow
                icon={Mail}
                label="Email"
                value={user?.email || 'Not provided'}
              />
              <InfoRow
                icon={Phone}
                label="Phone"
                value={user?.phone || 'Not provided'}
              />
              <InfoRow
                icon={BadgeCheck}
                label="Account type"
                value={roleLabel}
                isLast
              />
            </View>
          </>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log out"
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.pressed,
          ]}
        >
          <LogOut size={18} color={colors.destructive} />
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>

        <Text style={styles.logoutHint}>
          You'll need to sign in again to access your account.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgDark },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  header: { gap: spacing.xs, marginBottom: spacing.xs },
  title: { fontSize: 28, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 14, color: colors.textMuted },
  card: {
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.primary,
  },
  avatarText: { fontSize: 22, fontWeight: '700', color: colors.text },
  identityText: { flex: 1, gap: 2 },
  name: { fontSize: 20, fontWeight: '700', color: colors.text },
  email: { fontSize: 14, color: colors.textMuted },
  roleBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  roleText: { fontSize: 12, fontWeight: '600', color: colors.primary },
  cardTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  infoRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInput,
  },
  infoContent: { flex: 1, gap: 2 },
  infoLabel: { fontSize: 12, color: colors.textMuted },
  infoValue: { fontSize: 15, fontWeight: '500', color: colors.text },

  stateCard: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.border,
  },
  stateTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  stateText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },

  inlineError: {
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(248, 113, 113, 0.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(248, 113, 113, 0.35)',
  },
  inlineErrorText: {
    fontSize: 13,
    color: colors.destructive,
  },

  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 50,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: 'rgba(248, 113, 113, 0.5)',
    backgroundColor: 'rgba(248, 113, 113, 0.1)',
    marginTop: spacing.sm,
  },
  pressed: { opacity: 0.75 },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.destructive,
  },
  logoutHint: {
    fontSize: 12,
    color: colors.textSubtle,
    textAlign: 'center',
    marginTop: -spacing.sm,
  },
});

export default ProfileScreen;
