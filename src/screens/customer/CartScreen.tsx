import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import {
  Minus,
  Plus,
  RefreshCw,
  ShoppingCart,
  Trash2,
} from 'lucide-react-native';
import apiService, { ApiError } from '../../services/apiService';
import type { ApiResponse, CartData, CartItem } from '../../types/api.types';
import { colors, radius, spacing } from '../../theme';

const EMPTY_CART: CartData = {
  cart: null,
  items: [],
  summary: { itemsCount: 0, totalQuantity: 0, subtotal: 0 },
};

const normalizeCart = (data?: CartData | null): CartData => ({
  cart: data?.cart ?? null,
  items: data?.items ?? [],
  summary: data?.summary ?? EMPTY_CART.summary,
});

const formatPrice = (value: number) => `$${value.toFixed(2)}`;

type ApiErrorBody = {
  message?: string;
};

const getErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    const body = error.data as ApiErrorBody | null;

    if (error.status === 401) {
      return 'Your session has expired. Please log in again.';
    }

    return body?.message ?? 'Something went wrong. Please try again.';
  }

  if (error instanceof Error) return error.message;

  return 'Something went wrong. Please try again.';
};

type LoadMode = 'initial' | 'refresh' | 'silent';

const CartScreen = () => {
  const [cart, setCart] = useState<CartData>(EMPTY_CART);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingProductId, setUpdatingProductId] = useState<string | null>(
    null,
  );
  const [clearing, setClearing] = useState(false);

  const isMounted = useRef(true);
  const hasLoaded = useRef(false);

  const loadCart = useCallback(async (mode: LoadMode = 'initial') => {
    if (mode === 'refresh') setRefreshing(true);
    if (mode === 'initial') setLoading(true);

    setError(null);

    try {
      const response = await apiService.get<ApiResponse<CartData>>('/cart');

      if (!isMounted.current) return;

      setCart(normalizeCart(response?.data));
      hasLoaded.current = true;
    } catch (err) {
      if (!isMounted.current) return;

      console.warn('Failed to load cart: ', err);
      setError(getErrorMessage(err));
    } finally {
      if (isMounted.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      isMounted.current = true;
      setUpdatingProductId(null);
      setClearing(false);

      loadCart(hasLoaded.current ? 'silent' : 'initial');

      return () => {
        isMounted.current = false;
      };
    }, [loadCart]),
  );

  const changeQuantity = useCallback(
    async (item: CartItem, nextQuantity: number) => {
      if (nextQuantity < 1 || updatingProductId) return;

      setUpdatingProductId(item.productId);

      try {
        const response = await apiService.patch<ApiResponse<CartData>>(
          `/cart/items/${item.productId}`,
          { quantity: nextQuantity },
        );

        if (!isMounted.current) return;

        setCart(normalizeCart(response?.data));
      } catch (err) {
        if (!isMounted.current) return;

        Alert.alert('Could not update quantity', getErrorMessage(err));
      } finally {
        if (isMounted.current) {
          setUpdatingProductId(null);
        }
      }
    },
    [updatingProductId],
  );

  const clearCart = useCallback(async () => {
    setClearing(true);

    try {
      const response = await apiService.delete<ApiResponse<CartData>>('/cart');

      if (!isMounted.current) return;

      setCart(normalizeCart(response?.data));
      setError(null);
    } catch (err) {
      if (!isMounted.current) return;

      Alert.alert('Could not clear cart', getErrorMessage(err));
    } finally {
      if (isMounted.current) {
        setClearing(false);
      }
    }
  }, []);

  const handleClearCart = useCallback(() => {
    if (!cart.items.length || clearing || updatingProductId) return;

    Alert.alert('Clear cart', 'Remove all items from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearCart },
    ]);
  }, [cart.items.length, clearing, updatingProductId, clearCart]);

  const { items, summary } = cart;
  const hasItems = items.length > 0;
  const showLoading = loading && !hasItems;
  const busy = updatingProductId !== null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Cart</Text>
          <Text style={styles.subtitle}>
            {hasItems
              ? `${summary.itemsCount} ${
                  summary.itemsCount === 1 ? 'product' : 'products'
                }`
              : 'Your shopping cart'}
          </Text>
        </View>

        {hasItems && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear cart"
            disabled={clearing || busy}
            onPress={handleClearCart}
            style={({ pressed }) => [
              styles.clearButton,
              pressed && styles.pressed,
              (clearing || busy) && styles.disabled,
            ]}
          >
            {clearing ? (
              <ActivityIndicator size="small" color={colors.destructive} />
            ) : (
              <Trash2 size={16} color={colors.destructive} />
            )}
            <Text style={styles.clearButtonText}>Clear</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadCart('refresh')}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.bgDark}
          />
        }
      >
        {showLoading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.stateText}>Loading your cart...</Text>
          </View>
        ) : error && !hasItems ? (
          <View style={styles.stateCard}>
            <Text style={styles.stateTitle}>Couldn't load your cart</Text>
            <Text style={styles.stateText}>{error}</Text>

            <Pressable
              accessibilityRole="button"
              onPress={() => loadCart('initial')}
              style={({ pressed }) => [
                styles.retryButton,
                pressed && styles.pressed,
              ]}
            >
              <RefreshCw size={16} color={colors.primary} />
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : !hasItems ? (
          <View style={styles.stateCard}>
            <View style={styles.emptyIcon}>
              <ShoppingCart size={28} color={colors.primary} />
            </View>

            <Text style={styles.stateTitle}>Your cart is empty</Text>
            <Text style={styles.stateText}>
              Items added to your cart will appear here.
            </Text>
          </View>
        ) : (
          <>
            {error ? (
              <View style={styles.inlineError}>
                <Text style={styles.inlineErrorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.itemList}>
              {items.map(item => {
                const product = item.product;
                const unitPrice = item.price;
                const isUpdating = updatingProductId === item.productId;
                const atMin = item.quantity <= 1;
                const atMax =
                  typeof product?.stock === 'number' &&
                  item.quantity >= product.stock;
                const imageUri = product?.images?.[0];

                return (
                  <View key={item._id} style={styles.itemCard}>
                    <View style={styles.itemMedia}>
                      {imageUri ? (
                        <Image
                          source={{ uri: imageUri }}
                          style={styles.itemImage}
                          resizeMode="cover"
                        />
                      ) : (
                        <ShoppingCart size={20} color={colors.textSubtle} />
                      )}
                    </View>

                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName} numberOfLines={2}>
                        {product?.name ?? 'Unavailable product'}
                      </Text>

                      <Text style={styles.itemPrice}>
                        {formatPrice(unitPrice)} each
                      </Text>

                      <View style={styles.itemBottomRow}>
                        <View style={styles.stepper}>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Decrease ${
                              product.name ?? 'item'
                            } quantity`}
                            disabled={busy || atMin}
                            onPress={() =>
                              changeQuantity(item, item.quantity - 1)
                            }
                            style={({ pressed }) => [
                              styles.stepperButton,
                              pressed && styles.pressed,
                              (busy || atMin) && styles.disabled,
                            ]}
                          >
                            <Minus
                              size={14}
                              color={atMin ? colors.textSubtle : colors.text}
                            />
                          </Pressable>

                          <View style={styles.quantityBox}>
                            {isUpdating ? (
                              <ActivityIndicator
                                size="small"
                                color={colors.primary}
                              />
                            ) : (
                              <Text style={styles.quantityText}>
                                {item.quantity}
                              </Text>
                            )}
                          </View>

                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Increase ${
                              product.name ?? 'item'
                            } quantity`}
                            disabled={busy || atMax}
                            onPress={() =>
                              changeQuantity(item, item.quantity + 1)
                            }
                            style={({ pressed }) => [
                              styles.stepperButton,
                              pressed && styles.pressed,
                              (busy || atMax) && styles.disabled,
                            ]}
                          >
                            <Plus
                              size={14}
                              color={atMax ? colors.textSubtle : colors.text}
                            />
                          </Pressable>
                        </View>

                        <Text style={styles.lineTotal}>
                          {formatPrice(unitPrice * item.quantity)}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={styles.summaryCard}>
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
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bgDark,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  title: { fontSize: 28, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 14, color: colors.textMuted },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(248, 113, 113, 0.35)',
    backgroundColor: 'rgba(248, 113, 113, 0.12)',
  },
  clearButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.destructive,
  },
  content: {
    flexGrow: 1,
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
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
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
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
  retryText: { fontSize: 14, fontWeight: '600', color: colors.primary },
  itemList: { gap: spacing.md },
  itemCard: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  itemMedia: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInput,
  },
  itemImage: { width: '100%', height: '100%' },
  itemInfo: { flex: 1, gap: spacing.xs },
  itemName: { fontSize: 15, fontWeight: '600', color: colors.text },
  itemPrice: { fontSize: 13, color: colors.textMuted },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: 3,
    borderRadius: 999,
    backgroundColor: colors.surfaceInput,
  },
  stepperButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  quantityBox: {
    minWidth: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: { fontSize: 14, fontWeight: '600', color: colors.text },
  lineTotal: { fontSize: 15, fontWeight: '700', color: colors.text },
  summaryCard: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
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
  inlineError: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(248, 113, 113, 0.35)',
    backgroundColor: 'rgba(248, 113, 113, 0.12)',
  },
  inlineErrorText: { fontSize: 13, color: colors.destructive },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.4 },
});

export default CartScreen;
