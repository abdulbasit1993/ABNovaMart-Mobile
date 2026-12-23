import type { Product } from '../components/customer/ProductCard';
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

export interface CartRecord {
  _id: string;
  userId: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  _id: string;
  productId: string;
  product: Product;
  quantity: number;
  price: number;
}

export interface CartSummary {
  itemsCount: number;
  totalQuantity: number;
  subtotal: number;
}

export interface CartData {
  cart: CartRecord | null;
  items: CartItem[];
  summary: CartSummary;
}

export interface Address {
  _id: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
  addressType?: 'shipping' | 'billing';
}

export type AddressInput = Omit<Address, '_id'>;

export type AddressDetails = Pick<
  Address,
  | 'fullName'
  | 'phone'
  | 'addressLine'
  | 'city'
  | 'state'
  | 'postalCode'
  | 'country'
>;

export interface CreateAddressPayload {
  shippingAddress: AddressDetails;
  billingAddress: AddressDetails;
  sameAsShipping: boolean;
}

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED';

export type OrderStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface CheckoutOrder {
  _id: string;
  userId: string;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  shippingAddressId: string;
  paymentIntentId?: string;
  created_at: string;
  updated_at: string;
  __v?: number;
}

export interface CheckoutPayload {
  shippingAddressId: string;
  billingAddressId?: string;
  sameAsShipping: boolean;
}

export interface CheckoutOrderResponse {
  order: CheckoutOrder;
  clientSecret: string;
}
