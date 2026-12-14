export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ProductCategory {
  _id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  created_at?: string;
  updated_at?: string;
  __v?: number;
}

export interface Pagination {
  currentPage: number;
  totalPages: number;
  totalCategories: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ProductCategoriesResponse {
  success: boolean;
  message: string;
  categories: ProductCategory[];
  pagination: Pagination;
}
