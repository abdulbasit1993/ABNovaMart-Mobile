import React, { useCallback, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ChevronLeft } from 'lucide-react-native';
import { useDispatch, useSelector } from 'react-redux';
import AddressCard from '../../components/customer/AddressCard';
import PrimaryButton from '../../components/common/PrimaryButton';
import {
  deleteAddress,
  fetchAddresses,
  selectAddressError,
  selectAddresses,
  selectAddressStatus,
  selectDeletingAddressId,
  selectHasLoadedAddresses,
  setDefaultAddress,
  selectSettingDefaultAddressId,
} from '../../redux/slices/addressSlice';
import {
  setBillingAddress,
  setShippingAddress,
} from '../../redux/slices/checkoutSlice';
import type { AppDispatch, RootState } from '../../redux/store';
import type { RootStackParamList } from '../../types';
import { colors, radius, spacing } from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AddressList'>;

const AddressListScreen = ({ route, navigation }: Props) => {
  const { mode } = route.params;
  const dispatch = useDispatch<AppDispatch>();

  const addresses = useSelector(selectAddresses);
  const modeAddresses = addresses.filter(
    address => address.addressType === mode,
  );
  const status = useSelector(selectAddressStatus);
  const error = useSelector(selectAddressError);
  const hasLoaded = useSelector(selectHasLoadedAddresses);
  const deletingId = useSelector(selectDeletingAddressId);
  const settingDefaultId = useSelector(selectSettingDefaultAddressId);

  const selectedId = useSelector((state: RootState) =>
    mode === 'shipping'
      ? state.checkout.shippingAddressId
      : state.checkout.billingAddressId,
  );

  const showLoading = !hasLoaded && !error;

  useEffect(() => {
    if (!hasLoaded && status === 'idle') {
      dispatch(fetchAddresses());
    }
  }, [dispatch, hasLoaded, status]);

  const handleSelect = useCallback(
    (id: string) => {
      dispatch(
        mode === 'shipping' ? setShippingAddress(id) : setBillingAddress(id),
      );
      navigation.goBack();
    },
    [dispatch, mode, navigation],
  );

  const handleAddAddress = useCallback(() => {
    navigation.navigate('AddressForm', { mode });
  }, [mode, navigation]);

  const handleEditAddress = useCallback(
    (addressId: string) => {
      navigation.navigate('AddressForm', { mode, addressId });
    },
    [mode, navigation],
  );

  const handleDelete = useCallback(
    (id: string) => {
      Alert.alert('Delete address', 'Remove this address from your account?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            dispatch(deleteAddress(id))
              .unwrap()
              .catch(message =>
                Alert.alert('Could not delete address', String(message)),
              );
          },
        },
      ]);
    },
    [dispatch],
  );

  const handleSetDefault = useCallback(
    (id: string) => {
      dispatch(setDefaultAddress(id))
        .unwrap()
        .catch(message =>
          Alert.alert('Could not update default address', String(message)),
        );
    },
    [dispatch],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" />

      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={8}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={22} color={colors.text} />
        </Pressable>

        <Text style={styles.topBarTitle}>
          {mode === 'shipping' ? 'Shipping address' : 'Billing address'}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {showLoading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.stateText}>Loading addresses...</Text>
          </View>
        ) : error && !addresses.length ? (
          <View style={styles.stateCard}>
            <Text style={styles.stateTitle}>Couldn't load addresses</Text>
            <Text style={styles.stateText}>{error}</Text>

            <PrimaryButton
              title="Try again"
              onPress={() => dispatch(fetchAddresses())}
            />
          </View>
        ) : !modeAddresses.length ? (
          <View style={styles.stateCard}>
            <Text style={styles.stateTitle}>No addresses yet</Text>
            <Text style={styles.stateText}>
              Add an address to continue with checkout.
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.hint}>
              Tap an address to use it for this order.
            </Text>

            {modeAddresses.map(address => (
              <AddressCard
                key={address._id}
                address={address}
                selected={address._id === selectedId}
                onPress={() => handleSelect(address._id)}
                footer={
                  <>
                    {!address.isDefault ? (
                      <Pressable
                        onPress={() => handleSetDefault(address._id)}
                        disabled={settingDefaultId !== null}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={`Set address for ${address.fullName} as default`}
                      >
                        {settingDefaultId === address._id ? (
                          <ActivityIndicator
                            size="small"
                            color={colors.primary}
                          />
                        ) : (
                          <Text style={styles.actionText}>Set as default</Text>
                        )}
                      </Pressable>
                    ) : null}

                    <Pressable
                      onPress={() => handleEditAddress(address._id)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`Edit address for ${address.fullName}`}
                    >
                      <Text style={styles.actionText}>Edit</Text>
                    </Pressable>

                    <Pressable
                      onPress={() => handleDelete(address._id)}
                      disabled={deletingId !== null}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`Delete address for ${address.fullName}`}
                    >
                      {deletingId === address._id ? (
                        <ActivityIndicator
                          size="small"
                          color={colors.destructive}
                        />
                      ) : (
                        <Text style={styles.deleteText}>Delete</Text>
                      )}
                    </Pressable>
                  </>
                }
              />
            ))}
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton title={'Add new address'} onPress={handleAddAddress} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgDark },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.7 },
  topBarTitle: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.text },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  hint: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  stateCard: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  stateTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  stateText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
    textAlign: 'center',
  },
  actionText: { fontSize: 13, fontWeight: '600', color: colors.primary },
  deleteText: { fontSize: 13, fontWeight: '600', color: colors.destructive },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: colors.bgDark,
  },
});

export default AddressListScreen;
