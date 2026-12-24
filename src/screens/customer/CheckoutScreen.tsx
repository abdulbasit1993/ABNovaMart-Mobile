import React, {
  useEffect,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Check,
  ChevronLeft,
  MapPin,
  Plus,
  RefreshCw,
} from 'lucide-react-native';
import { useDispatch, useSelector } from 'react-redux';
import PrimaryButton from '../../components/common/PrimaryButton';
import {
  fetchAddresses,
  selectAddressError,
  selectAddresses,
  selectAddressStatus,
  selectHasLoadedAddresses,
} from '../../redux/slices/addressSlice';
import {
  selectCartItems,
  selectCartSummary,
  fetchCart,
} from '../../redux/slices/cartSlice';
import {
  clearPendingPayment,
  placeOrder,
  selectIsPlacingOrder,
  selectPendingPayment,
  setBillingAddress,
  setBillingSameAsShipping,
  setShippingAddress,
} from '../../redux/slices/checkoutSlice';
import { useCheckoutPayment } from '../../hooks/useCheckoutPayment';
import type { AppDispatch, RootState } from '../../redux/store';
import type { Address } from '../../types/api.types';
import type { AddressMode, RootStackParamList } from '../../types';
import { colors, radius, spacing } from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

const formatPrice = (value: number) => `$${value.toFixed(2)}`;

type AddressSlotProps = {
  address: Address | null | undefined;
  actionLabel: string;
  onPress: () => void;
};

const AddressSlot = ({ address, actionLabel, onPress }: AddressSlotProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    style={({ pressed }) => [styles.addressSlot, pressed && styles.pressed]}
  >
    <View style={styles.addressInfo}>
      <View style={styles.addressIcon}>
        {address ? (
          <MapPin size={16} color={colors.primary} />
        ) : (
          <Plus size={16} color={colors.primary} />
        )}
      </View>

      {address ? (
        <View style={styles.addressText}>
          <Text style={styles.addressName}>{address.fullName}</Text>
          <Text style={styles.addressLine} numberOfLines={1}>
            {address.addressLine}
          </Text>
          <Text style={styles.addressLine} numberOfLines={1}>
            {[address.city, address.state, address.postalCode]
              .filter(Boolean)
              .join(', ')}
          </Text>
        </View>
      ) : (
        <Text style={styles.addressEmpty}>Add an address</Text>
      )}
    </View>

    <Text style={styles.addressAction}>{actionLabel}</Text>
  </Pressable>
);

const CheckoutScreen = ({ navigation }: Props) => {
  const dispatch = useDispatch<AppDispatch>();

  const items = useSelector(selectCartItems);
  const summary = useSelector(selectCartSummary);

  const addresses = useSelector(selectAddresses);
  const addressStatus = useSelector(selectAddressStatus);
  const addressError = useSelector(selectAddressError);
  const hasLoadedAddresses = useSelector(selectHasLoadedAddresses);
  const placingOrder = useSelector(selectIsPlacingOrder);
  const pendingPayment = useSelector(selectPendingPayment);
  const { pay, paymentInProgress } = useCheckoutPayment();

  const [paymentError, setPaymentError] = useState<string | null>(null);
  const checkoutInProgress = useRef(false);

  const isBusy = placingOrder || paymentInProgress;

  const shippingAddressId = useSelector(
    (state: RootState) => state.checkout.shippingAddressId,
  );

  const billingSameAsShipping = useSelector(
    (state: RootState) => state.checkout.billingSameAsShipping,
  );

  const billingAddressId = useSelector(
    (state: RootState) => state.checkout.billingAddressId,
  );

  const hasItems = items.length > 0;

  const shippingAddresses = useMemo(
    () => addresses.filter(address => address.addressType === 'shipping'),
    [addresses],
  );

  const billingAddresses = useMemo(
    () => addresses.filter(address => address.addressType === 'billing'),
    [addresses],
  );

  const loadingAddress = !hasLoadedAddresses && addressStatus !== 'failed';

  const shippingAddress =
    shippingAddresses.find(address => address._id === shippingAddressId) ??
    null;

  const billingAddress = billingSameAsShipping
    ? shippingAddress
    : billingAddresses.find(address => address._id === billingAddressId) ??
      null;

  const canPlaceOrder =
    hasItems &&
    Boolean(shippingAddress) &&
    (billingSameAsShipping || Boolean(billingAddress));

  useEffect(() => {
    if (!hasLoadedAddresses && addressStatus === 'idle') {
      dispatch(fetchAddresses());
    }
  }, [addressStatus, dispatch, hasLoadedAddresses]);

  // Preselect the default shipping address once, without overriding a user choice.
  useEffect(() => {
    if (!shippingAddress && shippingAddresses.length) {
      const preferred =
        shippingAddresses.find(address => address.isDefault) ??
        shippingAddresses[0];

      dispatch(setShippingAddress(preferred._id));
    }
  }, [dispatch, shippingAddress, shippingAddresses]);

  const handleToggleBillingSame = useCallback(() => {
    if (billingSameAsShipping) {
      dispatch(setBillingSameAsShipping(false));

      // Start the billing section from an existing billing address, if any.
      if (!billingAddressId) {
        const preferred =
          billingAddresses.find(address => address.isDefault) ??
          billingAddresses[0];

        if (preferred) {
          dispatch(setBillingAddress(preferred._id));
        }
      }

      return;
    }

    dispatch(setBillingSameAsShipping(true));
  }, [billingAddresses, billingAddressId, billingSameAsShipping, dispatch]);

  const openAddressPicker = useCallback(
    (mode: AddressMode) => {
      navigation.navigate('AddressList', { mode });
    },
    [navigation],
  );

  const handlePlaceOrder = useCallback(async () => {
    // Start order and Stripe payment flow

    if (
      !shippingAddressId ||
      !shippingAddress ||
      !canPlaceOrder ||
      isBusy ||
      checkoutInProgress.current
    ) {
      return;
    }

    checkoutInProgress.current = true;
    setPaymentError(null);

    try {
      let payment = pendingPayment;

      // An order and PaymentIntent already exist. Reopen that same intent
      // instead of calling checkout again and creating another order.
      if (!payment) {
        const response = await dispatch(
          placeOrder({
            shippingAddressId,
            billingAddressId: billingSameAsShipping
              ? undefined
              : billingAddressId ?? undefined,
            sameAsShipping: billingSameAsShipping,
          }),
        ).unwrap();

        payment = {
          orderId: response.order._id,
          paymentIntentId: response.order.paymentIntentId,
          clientSecret: response.clientSecret,
        };
      }

      const result = await pay(payment.clientSecret);

      if (result.status === 'success') {
        dispatch(clearPendingPayment());
        dispatch(fetchCart({ silent: true }));

        navigation.navigate('OrderSuccess', {
          orderId: payment.orderId,
        });
        return;
      }

      if (result.status === 'canceled') {
        setPaymentError(
          'Payment was canceled. Try again to complete your order.',
        );
        return;
      }

      setPaymentError(result.message);
    } catch (message) {
      setPaymentError(String(message));
    } finally {
      checkoutInProgress.current = false;
    }
  }, [
    billingAddressId,
    billingSameAsShipping,
    canPlaceOrder,
    dispatch,
    isBusy,
    navigation,
    pay,
    pendingPayment,
    shippingAddress,
    shippingAddressId,
  ]);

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

        <Text style={styles.topBarTitle} numberOfLines={1}>
          Checkout
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {!hasItems ? (
          <View style={styles.card}>
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptyText}>
              Add some products before checking out.
            </Text>

            <PrimaryButton
              title="Back to cart"
              onPress={() => navigation.goBack()}
            />
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Order summary</Text>

              {items.map(item => (
                <View key={item._id} style={styles.itemRow}>
                  <Text style={styles.itemName} numberOfLines={1}>
                    {item.product?.name ?? 'Unavailable product'}
                  </Text>

                  <Text style={styles.itemMeta}>
                    {item.quantity} × {formatPrice(item.price)}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.sectionTitle}>Shipping address</Text>

                {shippingAddress ? (
                  <Pressable
                    onPress={() => openAddressPicker('shipping')}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Change shipping address"
                  >
                    <Text style={styles.changeText}>Change</Text>
                  </Pressable>
                ) : null}
              </View>

              {loadingAddress ? (
                <View style={styles.addressLoading}>
                  <ActivityIndicator size="small" color={colors.primary} />

                  <Text style={styles.addressStateText}>
                    Loading address...
                  </Text>
                </View>
              ) : addressError && !addresses.length ? (
                <View style={styles.addressState}>
                  <Text style={styles.addressErrorText}>{addressError}</Text>

                  <Pressable
                    onPress={() => dispatch(fetchAddresses())}
                    style={({ pressed }) => [
                      styles.retryButton,
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="button"
                  >
                    <RefreshCw size={14} color={colors.primary} />
                    <Text style={styles.retryText}>Try again</Text>
                  </Pressable>
                </View>
              ) : shippingAddress ? (
                <AddressSlot
                  address={shippingAddress}
                  actionLabel="Change"
                  onPress={() => openAddressPicker('shipping')}
                />
              ) : (
                <Pressable
                  onPress={() => openAddressPicker('shipping')}
                  style={({ pressed }) => [
                    styles.emptyAddress,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                >
                  <Plus size={16} color={colors.primary} />
                  <Text style={styles.emptyAddressText}>
                    Add a shipping address
                  </Text>
                </Pressable>
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Billing address</Text>

              <Pressable
                onPress={handleToggleBillingSame}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: billingSameAsShipping }}
                style={({ pressed }) => [
                  styles.checkRow,
                  pressed && styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.checkbox,
                    billingSameAsShipping && styles.checkboxChecked,
                  ]}
                >
                  {billingSameAsShipping ? (
                    <Check size={14} color={colors.primaryForeground} />
                  ) : null}
                </View>

                <Text style={styles.checkLabel}>Same as shipping address</Text>
              </Pressable>

              {!billingSameAsShipping ? (
                <AddressSlot
                  address={billingAddress}
                  actionLabel={billingAddress ? 'Change' : 'Add'}
                  onPress={() => openAddressPicker('billing')}
                />
              ) : (
                <Text style={styles.billingHint}>
                  Billing will use your shipping address.
                </Text>
              )}
            </View>

            <View style={styles.card}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total quantity</Text>
                <Text style={styles.summaryValue}>{summary.totalQuantity}</Text>
              </View>

              <View style={[styles.summaryRow, styles.summaryRowLast]}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.subtotal}>
                  {formatPrice(summary.subtotal)}
                </Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {hasItems && (
        <View style={styles.footer}>
          {!canPlaceOrder ? (
            <Text style={styles.footerHint}>
              Select a shipping and billing address to continue.
            </Text>
          ) : null}

          {paymentError ? (
            <Text style={styles.paymentError}>{paymentError}</Text>
          ) : null}

          <PrimaryButton
            title={pendingPayment ? 'Pay Now' : 'Place Order'}
            loading={isBusy}
            loadingTitle="Processing payment..."
            onPress={handlePlaceOrder}
            disabled={!canPlaceOrder}
          />
        </View>
      )}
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
    gap: spacing.lg,
  },
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  changeText: { fontSize: 13, fontWeight: '600', color: colors.primary },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  itemName: { flex: 1, fontSize: 14, fontWeight: '500', color: colors.text },
  itemMeta: { fontSize: 13, color: colors.textMuted },
  addressSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surfaceInput,
  },
  addressInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  addressIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  addressText: { flex: 1, gap: 2 },
  addressName: { fontSize: 14, fontWeight: '600', color: colors.text },
  addressLine: { fontSize: 13, color: colors.textMuted },
  addressEmpty: { fontSize: 14, color: colors.textMuted },
  addressAction: { fontSize: 13, fontWeight: '600', color: colors.primary },
  addressLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  addressState: { gap: spacing.sm, paddingVertical: spacing.xs },
  addressStateText: { fontSize: 13, color: colors.textMuted },
  addressErrorText: { fontSize: 13, color: colors.destructive },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
  },
  retryText: { fontSize: 13, fontWeight: '600', color: colors.primary },
  emptyAddress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  emptyAddressText: { fontSize: 14, color: colors.textMuted },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkLabel: { fontSize: 14, color: colors.textLabel },
  billingHint: { fontSize: 13, color: colors.textMuted },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  summaryRowLast: { borderBottomWidth: 0, paddingBottom: 0 },
  summaryLabel: { fontSize: 14, color: colors.textMuted },
  summaryValue: { fontSize: 14, fontWeight: '600', color: colors.text },
  subtotal: { fontSize: 20, fontWeight: '700', color: colors.text },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: colors.bgDark,
  },
  footerHint: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  paymentError: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.destructive,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
});

export default CheckoutScreen;
