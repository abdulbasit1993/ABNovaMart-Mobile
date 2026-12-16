import React, { useCallback } from 'react';
import {
  Alert,
  Image,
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
import PrimaryButton from '../../components/common/PrimaryButton';
import {
  addToCart,
  selectMutatingProductIds,
  selectCartItems,
} from '../../redux/slices/cartSlice';
import type { AppDispatch } from '../../redux/store';
import type { RootStackParamList } from '../../types';
import { colors, radius, spacing } from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetails'>;

const formatPrice = (price: number) => `$${price.toFixed(2)}`;

const ProductDetailsScreen = ({ route, navigation }: Props) => {
  const { product } = route.params;
  const dispatch = useDispatch<AppDispatch>();

  const cartItems = useSelector(selectCartItems);
  const inCartQuantity =
    cartItems.find(item => item.productId === product._id)?.quantity ?? 0;

  const mutatingProductIds = useSelector(selectMutatingProductIds);
  const isAdding = mutatingProductIds.includes(product._id);

  const imageUri = product.images?.[0];
  const inStock = product.stock > 0;
  const canAdd = inStock && product.isActive;
  const hasTags = (product.tags?.length ?? 0) > 0;

  const ctaLabel = !product.isActive
    ? 'Unavailable'
    : !inStock
    ? 'Out of stock'
    : 'Add to cart';

  const handleAddToCart = useCallback(() => {
    dispatch(addToCart({ productId: product._id, quantity: 1 }))
      .unwrap()
      .catch(message => Alert.alert('Coul not add to cart', message));
  }, [dispatch, product._id]);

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
          Product Details
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.media}>
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.mediaPlaceholder}>No image</Text>
          )}
        </View>

        <View style={styles.block}>
          <Text style={styles.name}>{product.name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(product.price)}</Text>

            <View style={[styles.stockBadge, !inStock && styles.stockBadgeOut]}>
              <Text style={[styles.stockText, !inStock && styles.stockTextOut]}>
                {inStock ? `In stock: ${product.stock}` : 'Out of stock'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.block}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>
            {product.description?.trim() || 'No description available.'}
          </Text>
        </View>

        {hasTags && (
          <View style={styles.block}>
            <Text style={styles.sectionTitle}>Tags</Text>
            <View style={styles.tags}>
              {product.tags.map(tag => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.block}>
          <Text style={styles.sectionTitle}>Details</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>SKU</Text>
            <Text style={styles.detailValue}>{product.sku || '-'}</Text>
          </View>

          <View style={[styles.detailRow, styles.detailRowLast]}>
            <Text style={styles.detailLabel}>Availability</Text>
            <Text style={styles.detailValue}>
              {product.isActive ? 'Available' : 'Unavailable'}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerMeta}>
          <Text style={styles.footerLabel}>Price</Text>
          <View style={styles.footerPriceRow}>
            <Text style={styles.footerPrice}>{formatPrice(product.price)}</Text>

            {inCartQuantity > 0 && (
              <Text style={styles.footerLabel}>{inCartQuantity} in cart</Text>
            )}
          </View>
        </View>

        <PrimaryButton
          title={ctaLabel}
          loading={isAdding}
          loadingTitle="Adding..."
          disabled={!canAdd}
          onPress={handleAddToCart}
          style={styles.addButton}
        />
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
    paddingBottom: spacing.lg,
    gap: spacing.lg,
  },
  media: {
    height: 260,
    borderRadius: radius.xl,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInput,
  },
  image: { width: '100%', height: '100%' },
  mediaPlaceholder: {
    fontSize: 14,
    color: colors.textSubtle,
  },
  block: { gap: spacing.sm },
  name: { fontSize: 22, fontWeight: '700', color: colors.text },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: { fontSize: 20, fontWeight: '700', color: colors.text },
  stockBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  stockBadgeOut: {
    backgroundColor: 'rgba(248, 113, 113, 0.15)',
  },
  stockText: { fontSize: 12, fontWeight: '600', color: colors.primary },
  stockTextOut: { color: colors.destructive },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.textLabel,
  },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tag: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  tagText: {
    fontSize: 12,
    color: colors.textLabel,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  detailRowLast: { borderBottomWidth: 0 },
  detailLabel: { fontSize: 14, color: colors.textMuted },
  detailValue: { fontSize: 14, fontWeight: '500', color: colors.text },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: colors.bgDark,
  },
  footerMeta: { gap: 2 },
  footerLabel: {
    fontSize: 12,
    color: colors.textMuted,
  },
  footerPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  footerPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  addButton: { flex: 1 },
});

export default ProductDetailsScreen;
