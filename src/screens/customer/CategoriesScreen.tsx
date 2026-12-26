import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BackHandler,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  AlertCircle,
  ChevronRight,
  Folder,
  PackageOpen,
  RefreshCw,
} from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import PrimaryButton from '../../components/common/PrimaryButton';
import ProductCard from '../../components/customer/ProductCard';
import type { Product } from '../../components/customer/ProductCard';
import apiService from '../../services/apiService';
import type {
  ApiResponse,
  ProductCategoriesResponse,
  ProductCategory,
} from '../../types/api.types';
import type { RootStackParamList } from '../../types';
import { colors, radius, spacing } from '../../theme';
import {
  buildCategoryTree,
  getCategoryBreadcrumb,
  resolveCategorySelection,
} from '../../utils/categoryTree';
import type { CategoryNode, CategoryTree } from '../../utils/categoryTree';

const GRID_COLUMNS = 2;
const PRODUCT_LIMIT = 100;
const CATEGORY_PAGE_LIMIT = 100;
const MAX_CATEGORY_PAGES = 50;

type CategoryLoadStatus = 'loading' | 'ready' | 'error';
type ProductLoadStatus = 'idle' | 'loading' | 'ready' | 'error';

const fetchAllCategories = async (): Promise<ProductCategory[]> => {
  const categories: ProductCategory[] = [];
  const seenIds = new Set<string>();

  for (let page = 1; page <= MAX_CATEGORY_PAGES; page += 1) {
    const response = await apiService.get<ProductCategoriesResponse>(
      '/product-categories',
      { params: { page, limit: CATEGORY_PAGE_LIMIT } },
    );

    if (!response.success || !Array.isArray(response.categories)) {
      throw new Error('Failed to load categories');
    }

    const countBeforePage = categories.length;

    response.categories.forEach(category => {
      if (category?._id && !seenIds.has(category._id)) {
        seenIds.add(category._id);
        categories.push(category);
      }
    });

    const addedCount = categories.length - countBeforePage;
    const hasNextPage =
      response.pagination?.hasNextPage === true && addedCount > 0;

    if (!hasNextPage) break;

    const totalPages = response.pagination?.totalPages;
    if (typeof totalPages === 'number' && page >= totalPages) break;
  }

  return categories;
};

interface CategoryRowProps {
  category: CategoryNode;
  onPress: (categoryId: string) => void;
}

const CategoryRow = ({ category, onPress }: CategoryRowProps) => {
  const childCount = category.children.length;
  const meta =
    childCount === 0
      ? 'View products'
      : `${childCount} ${childCount === 1 ? 'subcategory' : 'subcategories'}`;

  return (
    <Pressable
      style={({ pressed }) => [styles.categoryRow, pressed && styles.pressed]}
      onPress={() => onPress(category._id)}
      accessibilityRole="button"
      accessibilityLabel={`${category.name}, ${meta}`}
    >
      <View style={styles.categoryIcon}>
        <Folder size={20} color={colors.primary} />
      </View>

      <View style={styles.categoryText}>
        <Text style={styles.categoryName} numberOfLines={1}>
          {category.name}
        </Text>
        <Text style={styles.categoryMeta}>{meta}</Text>
      </View>

      <ChevronRight size={18} color={colors.textSubtle} />
    </Pressable>
  );
};

const CategorySkeleton = () => (
  <View style={styles.list} accessibilityLabel="Loading categories">
    {Array.from({ length: 6 }).map((_, index) => (
      <View
        key={`category-skeleton-${index}`}
        style={styles.categorySkeleton}
      />
    ))}
  </View>
);

interface ProductSkeletonProps {
  cardWidth: number;
}

const ProductSkeleton = ({ cardWidth }: ProductSkeletonProps) => (
  <View style={styles.grid} accessibilityLabel="Loading products">
    {Array.from({ length: 4 }).map((_, index) => (
      <View
        key={`product-skeleton-${index}`}
        style={(styles.productSkeleton, { width: cardWidth })}
      />
    ))}
  </View>
);

interface StateBlockProps {
  icon: LucideIcon;
  title: string;
  message: string;
  iconColor?: string;
  actionTitle?: string;
  onAction?: () => void;
}

const StateBlock = ({
  icon: Icon,
  title,
  message,
  iconColor,
  actionTitle,
  onAction,
}: StateBlockProps) => (
  <View style={styles.stateBlock}>
    <View style={styles.stateIcon}>
      <Icon size={26} color={iconColor ?? colors.primary} />
    </View>

    <Text style={styles.stateTitle}>{title}</Text>
    <Text style={styles.stateMessage}>{message}</Text>

    {actionTitle && onAction && (
      <PrimaryButton
        title={actionTitle}
        onPress={onAction}
        style={styles.stateAction}
      />
    )}
  </View>
);

interface InlineErrorBannerProps {
  message: string;
  onRetry: () => void;
}

const InlineErrorBanner = ({ message, onRetry }: InlineErrorBannerProps) => (
  <View style={styles.errorBanner}>
    <AlertCircle size={16} color={colors.destructive} />

    <Text style={styles.errorBannerText}>{message}</Text>

    <Pressable
      onPress={onRetry}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Retry loading categories"
      style={styles.errorBannerAction}
    >
      <RefreshCw size={14} color={colors.primary} />
      <Text style={styles.errorBannerActionText}>Retry</Text>
    </Pressable>
  </View>
);

const CategoriesScreen = () => {
  const { width } = useWindowDimensions();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [tree, setTree] = useState<CategoryTree>(() => buildCategoryTree([]));

  const [categoriesStatus, setCategoriesStatus] =
    useState<CategoryLoadStatus>('loading');

  const [categoryError, setCategoryError] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [productsStatus, setProductsStatus] =
    useState<ProductLoadStatus>('idle');

  const [productsError, setProductsError] = useState<string | null>(null);
  const [productsReloadKey, setProductsReloadKey] = useState(0);

  const [refreshing, setRefreshing] = useState(false);

  const isMounted = useRef(true);
  const categoriesRequestId = useRef(0);
  const productsRequestId = useRef(0);
  const treeRef = useRef(tree);
  const hasLoadedCategoriesRef = useRef(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const breadcrumbScrollRef =
    useRef<React.ComponentRef<typeof ScrollView>>(null);

  const selectedNode = selectedId ? tree.byId.get(selectedId) ?? null : null;

  const productCategoryId =
    selectedNode && selectedNode.children.length === 0
      ? selectedNode._id
      : null;

  const breadcrumb = useMemo(
    () => (selectedId ? getCategoryBreadcrumb(tree, selectedId) : []),
    [selectedId, tree],
  );

  const gridCardWidth =
    (width - spacing.lg * 2 - spacing.md * (GRID_COLUMNS - 1)) / GRID_COLUMNS;

  const openCategory = useCallback((categoryId: string | null) => {
    setSelectedId(categoryId);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, []);

  const loadProducts = useCallback(async (categoryId: string) => {
    const requestId = ++productsRequestId.current;

    setProductsStatus('loading');
    setProductsError(null);

    try {
      const response = await apiService.get<ApiResponse<Product[]>>(
        '/products',
        { params: { categoryId, limit: PRODUCT_LIMIT } },
      );

      if (!isMounted.current || requestId !== productsRequestId.current) {
        return;
      }

      if (!response?.success) {
        throw new Error('Failed to load products');
      }

      const items = Array.isArray(response.data) ? response.data : [];
      setProducts(items.filter(product => product.isActive));
      setProductsStatus('ready');
    } catch (error) {
      if (!isMounted.current || requestId !== productsRequestId.current) {
        return;
      }

      console.warn('Failed to load products: ', error);
      setProducts([]);
      setProductsStatus('error');
      setProductsError('Could not load products for this category.');
    }
  }, []);

  const loadCategories = useCallback(
    async (mode: 'initial' | 'refresh'): Promise<CategoryTree | null> => {
      const requestId = ++categoriesRequestId.current;

      if (mode === 'initial') {
        setCategoriesStatus('loading');
      }
      setCategoryError(null);

      try {
        const nextCategories = await fetchAllCategories();

        if (!isMounted.current || requestId !== categoriesRequestId.current) {
          return null;
        }

        const previousTree = treeRef.current;
        const nextTree = buildCategoryTree(nextCategories);

        treeRef.current = nextTree;
        hasLoadedCategoriesRef.current = true;

        setTree(nextTree);
        setSelectedId(current =>
          resolveCategorySelection(previousTree, nextTree, current),
        );
        setCategoriesStatus('ready');

        return nextTree;
      } catch (error) {
        if (!isMounted.current || requestId !== categoriesRequestId.current) {
          return null;
        }

        console.warn('Failed to load categories: ', error);
        setCategoryError('Could not load categories. Please try again.');

        if (!hasLoadedCategoriesRef.current) {
          setCategoriesStatus('error');
        }

        return null;
      }
    },
    [],
  );

  const handleRetryProducts = useCallback(() => {
    if (productCategoryId) {
      void loadProducts(productCategoryId);
    }
  }, [loadProducts, productCategoryId]);

  const handleRefresh = useCallback(async () => {
    if (
      refreshing ||
      (categoriesStatus === 'loading' && tree.roots.length === 0)
    ) {
      return;
    }

    setRefreshing(true);

    try {
      const nextTree = await loadCategories('refresh');

      if (isMounted.current && nextTree) {
        // Re-runs the product effect for whichever category is currently
        // selected once the category tree has been refreshed.
        setProductsReloadKey(key => key + 1);
      }
    } finally {
      if (isMounted.current) {
        setRefreshing(false);
      }
    }
  }, [categoriesStatus, loadCategories, refreshing, tree.roots.length]);

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    void loadCategories('initial');
  }, [loadCategories]);

  useEffect(() => {
    if (!productCategoryId) {
      productsRequestId.current += 1;
      setProducts(previous => (previous.length === 0 ? previous : []));
      setProductsStatus('idle');
      setProductsError(null);
      return;
    }

    void loadProducts(productCategoryId);
  }, [loadProducts, productCategoryId, productsReloadKey]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (!selectedNode) return false;

        const parentId = selectedNode.parentId;
        openCategory(parentId && tree.byId.has(parentId) ? parentId : null);

        return true;
      },
    );

    return () => {
      subscription.remove();
    };
  }, [openCategory, selectedNode, tree]);

  const renderBody = () => {
    if (categoriesStatus === 'loading' && tree.roots.length === 0) {
      return <CategorySkeleton />;
    }

    if (categoriesStatus === 'error' && tree.roots.length === 0) {
      return (
        <StateBlock
          icon={AlertCircle}
          iconColor={colors.destructive}
          title="Couldn't load categories"
          message={categoryError ?? 'Check your connection and try again.'}
          actionTitle="Try again"
          onAction={() => {
            void loadCategories('initial');
          }}
        />
      );
    }

    const subcategories = selectedNode ? selectedNode.children : tree.roots;

    const isLeaf = selectedNode !== null && selectedNode.children.length === 0;

    const errorBanner = categoryError ? (
      <InlineErrorBanner
        message={categoryError}
        onRetry={() => {
          void handleRefresh();
        }}
      />
    ) : null;

    if (isLeaf && selectedNode) {
      const showProductSkeleton =
        (productsStatus === 'loading' || productsStatus === 'idle') &&
        (products.length === 0 || !refreshing);

      const productCountLabel = `${products.length} ${
        products.length === 1 ? 'product' : 'products'
      }`;

      let productSubtitle = 'Loading products...';
      if (productsStatus === 'ready') {
        productSubtitle = productCountLabel;
      } else if (productsStatus === 'error') {
        productSubtitle = 'Unavailable';
      }

      return (
        <>
          {errorBanner}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Products</Text>
            <Text style={styles.sectionSubtitle}>{productSubtitle}</Text>
          </View>

          {showProductSkeleton ? (
            <ProductSkeleton cardWidth={gridCardWidth} />
          ) : productsStatus === 'error' ? (
            <StateBlock
              icon={AlertCircle}
              iconColor={colors.destructive}
              title="Couldn't load products"
              message={productsError ?? 'Check your connection and try again.'}
              actionTitle="Try again"
              onAction={handleRetryProducts}
            />
          ) : products.length === 0 ? (
            <StateBlock
              icon={PackageOpen}
              title="No products yet"
              message={`There are no products in ${selectedNode.name} right now.`}
            />
          ) : (
            <View style={styles.grid}>
              {products.map(product => (
                <ProductCard
                  key={product._id}
                  product={product}
                  width={gridCardWidth}
                  onPress={item =>
                    navigation.navigate('ProductDetails', {
                      product: item,
                    })
                  }
                />
              ))}
            </View>
          )}
        </>
      );
    }

    const categoryCountLabel = `${subcategories.length} ${
      subcategories.length === 1 ? 'category' : 'categories'
    }`;

    return (
      <>
        {errorBanner}

        {subcategories.length === 0 ? (
          <StateBlock
            icon={Folder}
            title="No categories yet"
            message="Categories will appear here once they are added."
          />
        ) : (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionSubtitle}>
                {selectedNode
                  ? `${categoryCountLabel} in ${selectedNode.name}`
                  : categoryCountLabel}
              </Text>
            </View>

            <View style={styles.list}>
              {subcategories.map(category => (
                <CategoryRow
                  key={category._id}
                  category={category}
                  onPress={openCategory}
                />
              ))}
            </View>
          </>
        )}
      </>
    );
  };

  let headerSubtitle = 'Browse products by department';

  if (selectedNode) {
    headerSubtitle =
      selectedNode.children.length > 0
        ? `Explore ${selectedNode.name}`
        : `Products in ${selectedNode.name}`;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.title}>Categories</Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {headerSubtitle}
        </Text>
      </View>

      {categoriesStatus === 'ready' && selectedNode && (
        <View style={styles.breadcrumbBar}>
          <ScrollView
            ref={breadcrumbScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.breadcrumbContent}
            onContentSizeChange={() =>
              breadcrumbScrollRef.current?.scrollToEnd({
                animated: true,
              })
            }
          >
            <Pressable
              onPress={() => openCategory(null)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Show all categories"
            >
              <Text style={styles.breadcrumbLink}>All</Text>
            </Pressable>

            {breadcrumb.map((node, index) => {
              const isCurrent = index === breadcrumb.length - 1;

              return (
                <View key={node._id} style={styles.breadcrumbSegment}>
                  <ChevronRight size={14} color={colors.textSubtle} />

                  {isCurrent ? (
                    <Text
                      style={styles.breadcrumbCurrent}
                      numberOfLines={1}
                      accessibilityLabel={`Current category ${node.name}`}
                    >
                      {node.name}
                    </Text>
                  ) : (
                    <Pressable
                      onPress={() => openCategory(node._id)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`Go to ${node.name}`}
                    >
                      <Text style={styles.breadcrumbLink} numberOfLines={1}>
                        {node.name}
                      </Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </ScrollView>
        </View>
      )}

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.bgDark}
          />
        }
      >
        {renderBody()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgDark },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: 2,
  },
  title: { fontSize: 28, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 14, color: colors.textMuted, marginTop: 2 },

  breadcrumbBar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  breadcrumbContent: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  breadcrumbSegment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  breadcrumbLink: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
    maxWidth: 160,
  },
  breadcrumbCurrent: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    maxWidth: 200,
  },

  content: {
    flexGrow: 1,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },

  sectionHeader: {
    paddingHorizontal: spacing.lg,
    gap: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  sectionSubtitle: { fontSize: 13, color: colors.textMuted },

  list: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  categoryRow: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  pressed: { opacity: 0.8 },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  categoryText: { flex: 1, gap: 2 },
  categoryName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  categoryMeta: { fontSize: 12, color: colors.textMuted },

  categorySkeleton: {
    height: 68,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  productSkeleton: {
    height: 200,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },

  stateBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xxl,
  },
  stateIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    marginBottom: spacing.xs,
  },
  stateTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  stateMessage: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
    textAlign: 'center',
    maxWidth: 300,
  },
  stateAction: {
    marginTop: spacing.md,
    width: 170,
  },

  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: 'rgba(248, 113, 113, 0.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(248, 113, 113, 0.35)',
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    color: colors.textLabel,
  },
  errorBannerAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  errorBannerActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
});

export default CategoriesScreen;
