import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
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
}

const ProductCard = ({ product, width, onPress }: ProductCardProps) => {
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
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>

        <Text style={styles.price}>${product.price.toFixed(2)}</Text>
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
  info: { padding: spacing.md, gap: spacing.xs },
  name: { fontSize: 14, fontWeight: '600', color: colors.text },
  price: { fontSize: 16, fontWeight: '700', color: colors.text },
});

export default ProductCard;
