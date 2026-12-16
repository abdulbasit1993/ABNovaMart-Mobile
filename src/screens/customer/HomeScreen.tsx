import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  RefreshControl,
  Pressable,
  Keyboard,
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
import { colors, radius, spacing } from '../../theme';
import apiService from '../../services/apiService';
import { ApiResponse, ProductCategoriesResponse } from '../../types/api.types';
import { RootState } from '../../redux/store';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types';

const CATEGORY_LIMIT = 100;

const FEATURED_LIMIT = 6;

const PRODUCT_LIMIT = 100; // temp until pagination is added

const SEARCH_DEBOUNCE_MS = 400;

const GRID_COLUMNS = 2;

const HomeScreen = () => {
  const { width } = useWindowDimensions();
  const user = useSelector((state: RootState) => state.user);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [query, setQuery] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [categoryId, setCategoryId] = useState('all');
  const [loading, setLoading] = useState({ products: true, categories: true });

  const [refreshing, setRefreshing] = useState(false);
  const [errors, setErrors] = useState<{
    products?: string;
    categories?: string;
  }>({});

  // Stays true while mounted; false after unmount so late responses can't setState.
  const isMounted = useRef(true);

  // Incremented on every product request. Used to ignore stale responses.
  const productsRequestId = useRef(0);

  const username = user?.firstName + ' ' + user?.lastName;

  const gridCardWidth =
    (width - spacing.lg * 2 - spacing.md * (GRID_COLUMNS - 1)) / GRID_COLUMNS;

  const selectedCategory = categories.find(c => c.id === categoryId);
  const isAllSelected = categoryId === 'all';
  const isSearchActive = searchTerm.length > 0;

  const filteredProducts = products;

  const activeProducts = filteredProducts.filter(product => product.isActive);

  // "Featured" is capped; search results are shown in full.
  const visibleProducts = isSearchActive
    ? activeProducts
    : activeProducts.slice(0, FEATURED_LIMIT);

  const showProductSkeleton = loading.products && !refreshing;

  const fetchProducts = useCallback(
    async (search: string, category: string) => {
      const requestId = ++productsRequestId.current;

      setLoading(prev => ({ ...prev, products: true }));
      setErrors(prev => ({ ...prev, products: undefined }));

      try {
        const params: Record<string, string | number> = {
          limit: PRODUCT_LIMIT,
        };

        if (search) params.search = search;
        if (category !== 'all') params.categoryId = category;

        const response = await apiService.get<ApiResponse<Product[]>>(
          '/products',
          { params },
        );

        // Ignore stale responses and responses that arrive after unmount.
        if (!isMounted.current || requestId !== productsRequestId.current) {
          return;
        }

        setProducts(response?.data ?? []);
      } catch (error) {
        if (!isMounted.current || requestId !== productsRequestId.current) {
          return;
        }

        console.warn('Failed to load products: ', error);
        setProducts([]);
        setErrors(prev => ({ ...prev, products: 'Failed to load products' }));
      } finally {
        if (isMounted.current && requestId === productsRequestId.current) {
          setLoading(prev => ({ ...prev, products: false }));
        }
      }
    },
    [],
  );

  const loadCategories = useCallback(async () => {
    setErrors(prev => ({ ...prev, categories: undefined }));

    try {
      const response = await apiService.get<ProductCategoriesResponse>(
        '/product-categories',
        { params: { limit: CATEGORY_LIMIT } },
      );

      if (!isMounted.current) return;

      if (response?.success) {
        const mapped: Category[] = [
          { id: 'all', name: 'All' },
          ...(response.categories ?? []).map(c => ({
            id: c._id,
            name: c.name,
          })),
        ];
        setCategories(mapped);
      } else {
        console.warn('Failed to load categories: ', 'unsuccessful response');
        setErrors(prev => ({
          ...prev,
          categories: 'Failed to load categories',
        }));
      }
    } catch (error) {
      if (!isMounted.current) return;
      console.warn('Failed to load categories: ', error);
      setErrors(prev => ({
        ...prev,
        categories: 'Failed to load categories',
      }));
    } finally {
      if (isMounted.current) {
        setLoading(prev => ({
          ...prev,
          categories: false,
        }));
      }
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;
    loadCategories();

    return () => {
      isMounted.current = false;
    };
  }, [loadCategories]);

  // Debounce typing so the API isn't hit on every keystroke.
  useEffect(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      setSearchTerm('');
      return;
    }

    if (trimmed === searchTerm) return;

    const timer = setTimeout(() => {
      setSearchTerm(trimmed);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [query, searchTerm]);

  useEffect(() => {
    fetchProducts(searchTerm, categoryId);
  }, [fetchProducts, searchTerm, categoryId]);

  const handleSubmitSearch = useCallback(() => {
    Keyboard.dismiss();
    setSearchTerm(query.trim());
  }, [query]);

  const handleClearSearch = useCallback(() => {
    setQuery('');
    setSearchTerm('');
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        fetchProducts(searchTerm, categoryId),
        loadCategories(),
      ]);
    } finally {
      // Guard in case the screen unmounted mid-refresh.
      if (isMounted.current) setRefreshing(false);
    }
  }, [fetchProducts, loadCategories, searchTerm, categoryId]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={['#000000']}
            progressBackgroundColor={'#fff'}
          />
        }
      >
        <View style={[styles.padded, styles.topGroup]}>
          <HomeHeader name={username} />
          <SearchBar
            value={query}
            onChangeText={setQuery}
            onSubmit={handleSubmitSearch}
            onClear={handleClearSearch}
            placeholder="Search products"
          />
        </View>

        <View style={styles.padded}>
          <PromoBanner
            title="Winter sale"
            subtitle="Up to 40% off on selected items"
            cta="Shop now"
          />
        </View>

        <View style={styles.section}>
          <SectionHeader title="Categories" />
          <CategoryList
            categories={categories}
            selectedId={categoryId}
            onPressCategory={category => setCategoryId(category.id)}
          />
        </View>

        <View style={styles.section}>
          <SectionHeader
            title={
              isSearchActive
                ? 'Search results'
                : isAllSelected
                ? 'Featured'
                : selectedCategory?.name ?? 'Featured'
            }
            actionLabel={
              !isSearchActive && filteredProducts.length > FEATURED_LIMIT
                ? 'See all'
                : undefined
            }
          />
          {showProductSkeleton ? (
            <View style={[styles.padded, styles.grid]}>
              {Array.from({ length: FEATURED_LIMIT }).map((_, index) => (
                <View
                  key={`featured-skeleton-${index}`}
                  style={[styles.skeletonCard, { width: gridCardWidth }]}
                />
              ))}
            </View>
          ) : visibleProducts.length === 0 ? (
            <View style={[styles.padded, styles.emptyBlock]}>
              <Text style={styles.emptyText}>
                {errors.products
                  ? 'Failed to load products.'
                  : isSearchActive
                  ? `No products found for "${searchTerm}".`
                  : 'No products in this category.'}
              </Text>

              <View style={styles.emptyActions}>
                {!isAllSelected && (
                  <Pressable onPress={() => setCategoryId('all')}>
                    <Text style={styles.clearText}>Clear filter</Text>
                  </Pressable>
                )}

                {isSearchActive && (
                  <Pressable onPress={handleClearSearch}>
                    <Text style={styles.clearText}>Clear search</Text>
                  </Pressable>
                )}
              </View>
            </View>
          ) : (
            <View style={[styles.padded, styles.grid]}>
              {visibleProducts.map(item => (
                <ProductCard
                  key={item._id}
                  product={item}
                  width={gridCardWidth}
                  onPress={product =>
                    navigation.navigate('ProductDetails', { product })
                  }
                />
              ))}
            </View>
          )}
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
  skeletonCard: {
    height: 210,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  emptyBlock: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  emptyActions: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  clearText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textMuted,
  },
});

export default HomeScreen;
