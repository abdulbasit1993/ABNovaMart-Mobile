import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors, spacing } from '../../theme';

export interface Category {
  id: string;
  name: string;
}

interface CategoryListProps {
  categories: Category[];
  selectedId?: string;
  onPressCategory?: (category: Category) => void;
}

const CategoryList = ({
  categories,
  selectedId,
  onPressCategory,
}: CategoryListProps) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.content}
  >
    {categories.map(category => {
      const selected = category.id === selectedId;
      return (
        <Pressable
          key={category.id}
          style={[styles.chip, selected && styles.chipSelected]}
          onPress={() => onPressCategory?.(category)}
          accessibilityRole="button"
          accessibilityState={{ selected }}
        >
          <Text style={[styles.label, selected && styles.labelSelected]}>
            {category.name}
          </Text>
        </Pressable>
      );
    })}
  </ScrollView>
);

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  chip: {
    height: 38,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    borderRadius: 19,
    backgroundColor: colors.surface,
  },
  chipSelected: { backgroundColor: colors.primary },
  label: { fontSize: 14, fontWeight: '500', color: colors.textLabel },
  labelSelected: { color: colors.primaryForeground },
});

export default CategoryList;
