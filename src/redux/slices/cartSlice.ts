import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import apiService, { ApiError } from '../../services/apiService';
import type {
  ApiResponse,
  CartData,
  CartItem,
  CartRecord,
  CartSummary,
} from '../../types/api.types';
import { logout } from './userSlice';

type CartStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface CartState {
  cart: CartRecord | null;
  items: CartItem[];
  summary: CartSummary;
  status: CartStatus;
  refreshing: boolean;
  hasLoaded: boolean;
  error: string | null;
  mutatingProductIds: string[];
  clearing: boolean;
}

const EMPTY_CART: CartData = {
  cart: null,
  items: [],
  summary: { itemsCount: 0, totalQuantity: 0, subtotal: 0 },
};

const initialState: CartState = {
  ...EMPTY_CART,
  status: 'idle',
  refreshing: false,
  hasLoaded: false,
  error: null,
  mutatingProductIds: [],
  clearing: false,
};

const normalizeCart = (data?: CartData | null): CartData => ({
  cart: data?.cart ?? null,
  items: data?.items ?? [],
  summary: data?.summary ?? EMPTY_CART.summary,
});

type ApiErrorBody = { message?: string; errors?: string[] };

const getCartErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return 'Your session has expired. Please log in again.';
    }

    const body = error.data as ApiErrorBody | null;

    return (
      body?.errors?.[0] ??
      body?.message ??
      'Something went wrong. Please try again.'
    );
  }

  if (error instanceof Error) return error.message;

  return 'Something went wrong. Please try again.';
};

const applyCart = (state: CartState, data: CartData) => {
  state.cart = data.cart;
  state.items = data.items;
  state.summary = data.summary;
};

type FetchCartOptions = { silent?: boolean; refresh?: boolean };

export const fetchCart = createAsyncThunk<
  CartData,
  FetchCartOptions | undefined,
  { rejectValue: string }
>('cart/fetchCart', async (_, { rejectWithValue }) => {
  try {
    const response = await apiService.get<ApiResponse<CartData>>('/cart');

    return normalizeCart(response?.data);
  } catch (error) {
    return rejectWithValue(getCartErrorMessage(error));
  }
});

type AddToCartArgs = { productId: string; quantity?: number };

export const addToCart = createAsyncThunk<
  CartData,
  AddToCartArgs,
  { rejectValue: string }
>(
  'cart/addToCart',
  async ({ productId, quantity = 1 }, { rejectWithValue }) => {
    try {
      const response = await apiService.post<ApiResponse<CartData>>(
        '/cart/items',
        { productId, quantity },
      );

      return normalizeCart(response?.data);
    } catch (error) {
      return rejectWithValue(getCartErrorMessage(error));
    }
  },
);

type UpdateCartItemArgs = { productId: string; quantity: number };

export const updateCartItem = createAsyncThunk<
  CartData,
  UpdateCartItemArgs,
  { rejectValue: string }
>(
  'cart/updateCartItem',
  async ({ productId, quantity }, { rejectWithValue }) => {
    try {
      const response = await apiService.patch<ApiResponse<CartData>>(
        `/cart/items/${productId}`,
        { quantity },
      );
      return normalizeCart(response?.data);
    } catch (error) {
      return rejectWithValue(getCartErrorMessage(error));
    }
  },
);

export const clearCart = createAsyncThunk<
  CartData,
  void,
  { rejectValue: string }
>('cart/clearCart', async (_, { rejectWithValue }) => {
  try {
    const response = await apiService.delete<ApiResponse<CartData>>('/cart');
    return normalizeCart(response?.data);
  } catch (error) {
    return rejectWithValue(getCartErrorMessage(error));
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchCart.pending, (state, action) => {
        state.error = null;

        if (action.meta.arg?.refresh) {
          state.refreshing = true;
        } else if (!action.meta.arg?.silent) {
          state.status = 'loading';
        }
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        applyCart(state, action.payload);
        state.status = 'succeeded';
        state.refreshing = false;
        state.hasLoaded = true;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.status = 'failed';
        state.refreshing = false;
        state.error = action.payload ?? 'Failed to load cart';
      })
      .addCase(addToCart.pending, (state, action) => {
        state.mutatingProductIds.push(action.meta.arg.productId);
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        applyCart(state, action.payload);
        state.hasLoaded = true;
        state.mutatingProductIds = state.mutatingProductIds.filter(
          id => id !== action.meta.arg.productId,
        );
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.mutatingProductIds = state.mutatingProductIds.filter(
          id => id !== action.meta.arg.productId,
        );
      })
      .addCase(updateCartItem.pending, (state, action) => {
        state.mutatingProductIds.push(action.meta.arg.productId);
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        applyCart(state, action.payload);
        state.mutatingProductIds = state.mutatingProductIds.filter(
          id => id !== action.meta.arg.productId,
        );
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.mutatingProductIds = state.mutatingProductIds.filter(
          id => id !== action.meta.arg.productId,
        );
      })
      .addCase(clearCart.pending, state => {
        state.clearing = true;
      })
      .addCase(clearCart.fulfilled, (state, action) => {
        applyCart(state, action.payload);
        state.clearing = false;
        state.error = null;
      })
      .addCase(clearCart.rejected, state => {
        state.clearing = false;
      })
      .addCase(logout, () => initialState);
  },
});

type CartSliceState = { cart: CartState };

export const selectCart = (state: CartSliceState) => state.cart;
export const selectCartItems = (state: CartSliceState) => state.cart.items;
export const selectCartSummary = (state: CartSliceState) => state.cart.summary;
export const selectCartCount = (state: CartSliceState) =>
  state.cart.summary.itemsCount;
export const selectCartStatus = (state: CartSliceState) => state.cart.status;
export const selectCartError = (state: CartSliceState) => state.cart.error;
export const selectHasLoadedCart = (state: CartSliceState) =>
  state.cart.hasLoaded;
export const selectIsCartClearing = (state: CartSliceState) =>
  state.cart.clearing;
export const selectMutatingProductIds = (state: CartSliceState) =>
  state.cart.mutatingProductIds;

export default cartSlice.reducer;
