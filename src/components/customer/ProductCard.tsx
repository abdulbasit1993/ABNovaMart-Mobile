import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Heart, Plus, Star } from 'lucide-react-native';
import { colors, radius, spacing } from '../../theme';

export interface Product {
  _id: string;
  name: string;
  price: number;
  description: string;
  sku: string;
  stock: number;
  categoryId: string;
  images: string[];
  isActive: boolean;
  tags: string[];
  created_at: string;
  updated_at: string;
  __v: number;
}

interface ProductCardProps {
  product: Product;
  width: number;
  onPress?: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
}

const ProductCard = ({
  product,
  width,
  onPress,
  onAddToCart,
}: ProductCardProps) => {
  const [liked, setLiked] = useState(false);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { width },
        pressed && styles.pressed,
      ]}
      onPress={() => onPress?.(product)}
      accessibilityRole="button"
      accessibilityLabel={product.name}
    >
      <View style={styles.media}>
        <Image
          source={{ uri: product.images?.[0] }}
          style={styles.image}
          resizeMode="cover"
        />

        <Pressable
          style={styles.heart}
          hitSlop={8}
          onPress={() => setLiked(v => !v)}
          accessibilityRole="button"
          accessibilityLabel={
            liked ? 'Remove from wishlist' : 'Add to wishlist'
          }
        >
          <Heart
            size={16}
            color={liked ? colors.destructive : colors.text}
            fill={liked ? colors.destructive : 'transparent'}
          />
        </Pressable>
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>
        {/* <View style={styles.metaRow}>
          <Text style={styles.category} numberOfLines={1}>
            {product.category}
          </Text>
          <View style={styles.rating}>
            <Star size={12} color="#FBBF24" fill="#FBBF24" />
            <Text style={styles.ratingText}>{product.rating.toFixed(1)}</Text>
          </View>
        </View> */}

        <View style={styles.priceRow}>
          <Text style={styles.price}>${product.price.toFixed(2)}</Text>
          <Pressable
            style={styles.add}
            hitSlop={6}
            onPress={() => onAddToCart?.(product)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name} to cart`}
          >
            <Plus size={16} color={colors.primaryForeground} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.9 },
  // Background shows while the image loads.
  media: { height: 130, backgroundColor: colors.surfaceInput },
  image: { width: '100%', height: '100%' },
  heart: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
  },
  info: { padding: spacing.md, gap: spacing.xs },
  name: { fontSize: 14, fontWeight: '600', color: colors.text },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  category: { flex: 1, fontSize: 12, color: colors.textMuted },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontSize: 12, color: colors.textLabel },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  price: { fontSize: 16, fontWeight: '700', color: colors.text },
  add: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
});

export default ProductCard;
