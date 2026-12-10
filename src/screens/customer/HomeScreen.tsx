import React, { useState } from 'react';
import {
  View,
  ScrollView,
  FlatList,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import HomeHeader from '../../components/customer/HomeHeader';
import SearchBar from '../../components/customer/SearchBar';
import PromoBanner from '../../components/customer/PromoBanner';
import SectionHeader from '../../components/customer/SectionHeader';
import CategoryList from '../../components/customer/CategoryList';
import type { Category } from '../../components/customer/CategoryList';
import ProductCard from '../../components/customer/ProductCard';
import type { Product } from '../../components/customer/ProductCard';
import { colors, spacing } from '../../theme';

/**
 * Single source of dummy data for this screen (plain JSON, same shape as the
 * API). Swap for real API data later.
 */
const img = (seed: string) => `https://picsum.photos/seed/${seed}/400.400`;

const HOME_DATA: {
  user: { firstName: string };
  banner: { title: string; subtitle: string; cta: string };
  categories: Category[];
  featured: Product[];
  popular: Product[];
} = {
  user: { firstName: 'Alex' },
  banner: {
    title: 'Winter sale',
    subtitle: 'Up to 40% off on selected items',
    cta: 'Shop now',
  },
  categories: [
    { id: '1', name: 'All' },
    { id: '2', name: 'Electronics' },
    { id: '3', name: 'Fashion' },
    { id: '4', name: 'Home' },
    { id: '5', name: 'Sports' },
  ],
  featured: [
    {
      id: '1',
      name: 'Wireless Headphones',
      category: 'Electronics',
      price: 89.99,
      rating: 4.8,
      image: img('headphones'),
    },
    {
      id: '2',
      name: 'Smart Watch',
      category: 'Electronics',
      price: 129,
      rating: 4.6,
      image: img('watch'),
    },
    {
      id: '3',
      name: 'Leather Backpack',
      category: 'Fashion',
      price: 79.5,
      rating: 4.5,
      image: img('backpack'),
    },
  ],
  popular: [
    {
      id: '4',
      name: 'Denim Jacket',
      category: 'Fashion',
      price: 59.5,
      rating: 4.4,
      image: img('jacket'),
    },
    {
      id: '5',
      name: 'Running Shoes',
      category: 'Sports',
      price: 74,
      rating: 4.5,
      image: img('shoes'),
    },
    {
      id: '6',
      name: 'Desk Lamp',
      category: 'Home',
      price: 34,
      rating: 4.6,
      image: img('lamp'),
    },
    {
      id: '7',
      name: 'Yoga Mat',
      category: 'Sports',
      price: 24.99,
      rating: 4.3,
      image: img('yogamat'),
    },
  ],
};

const FEATURED_CARD_WIDTH = 160;

const HomeScreen = () => {
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState(HOME_DATA.categories[0].id);

  const gridCardWidth = (width - spacing.lg * 2 - spacing.md) / 2;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.padded, styles.topGroup]}>
          <HomeHeader name={HOME_DATA.user.firstName} />

          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Search products"
          />
        </View>

        <View style={styles.padded}>
          <PromoBanner {...HOME_DATA.banner} />
        </View>

        <View style={styles.section}>
          <SectionHeader title="Categories" />
          <CategoryList
            categories={HOME_DATA.categories}
            selectedId={categoryId}
            onPressCategory={category => setCategoryId(category.id)}
          />
        </View>

        <View style={styles.section}>
          <SectionHeader title="Featured" actionLabel="See all" />
          <FlatList
            horizontal
            data={HOME_DATA.featured}
            keyExtractor={item => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.featuredList}
            renderItem={({ item }) => (
              <ProductCard product={item} width={FEATURED_CARD_WIDTH} />
            )}
          />
        </View>

        <View style={styles.section}>
          <SectionHeader title="Popular now" actionLabel="See all" />
          <View style={[styles.padded, styles.grid]}>
            {HOME_DATA.popular.map(item => (
              <ProductCard key={item.id} product={item} width={gridCardWidth} />
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgDark },
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.xl,
  },
  padded: { paddingHorizontal: spacing.lg },
  topGroup: { gap: spacing.lg },
  section: { gap: spacing.md },
  featuredList: { paddingHorizontal: spacing.lg, gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});

export default HomeScreen;
