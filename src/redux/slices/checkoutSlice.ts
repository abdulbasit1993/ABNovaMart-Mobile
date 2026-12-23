import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import apiService, { ApiError } from '../../services/apiService';
import type {
  ApiResponse,
  CheckoutPayload,
  CheckoutOrderResponse,
} from '../../types/api.types';
import { deleteAddress } from './addressSlice';
import { logout } from './userSlice';

type ApiErrorBody = { message?: string; errors?: string[] };

const getCheckoutErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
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

export interface CheckoutState {
  shippingAddressId: string | null;
  billingSameAsShipping: boolean;
  billingAddressId: string | null;
  placingOrder: boolean;
  orderError: string | null;
}

const initialState: CheckoutState = {
  shippingAddressId: null,
  billingSameAsShipping: true,
  billingAddressId: null,
  placingOrder: false,
  orderError: null,
};

export const placeOrder = createAsyncThunk<
  CheckoutOrderResponse,
  CheckoutPayload,
  { rejectValue: string }
>('checkout/placeOrder', async (payload, { rejectWithValue }) => {
  try {
    const response = await apiService.post<ApiResponse<CheckoutOrderResponse>>(
      '/orders/checkout',
      payload,
    );

    if (!response?.data?.order || !response.data.clientSecret) {
      throw new Error(
        'Order or payment details were not returned by the server',
      );
    }

    return response.data;
  } catch (error) {
    return rejectWithValue(getCheckoutErrorMessage(error));
  }
});

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState,
  reducers: {
    setShippingAddress: (state, action: PayloadAction<string>) => {
      state.shippingAddressId = action.payload;
    },
    setBillingSameAsShipping: (state, action: PayloadAction<boolean>) => {
      state.billingSameAsShipping = action.payload;

      if (action.payload) {
        state.billingAddressId = null;
      }
    },
    setBillingAddress: (state, action: PayloadAction<string>) => {
      state.billingAddressId = action.payload;
      state.billingSameAsShipping = false;
    },
    resetCheckout: () => initialState,
  },
  extraReducers: builder => {
    builder
      .addCase(deleteAddress.fulfilled, (state, action) => {
        if (state.shippingAddressId === action.payload) {
          state.shippingAddressId = null;
        }

        if (state.billingAddressId === action.payload) {
          state.billingAddressId = null;
          state.billingSameAsShipping = true;
        }
      })
      .addCase(placeOrder.pending, state => {
        state.placingOrder = true;
        state.orderError = null;
      })
      .addCase(placeOrder.fulfilled, state => {
        state.placingOrder = false;
        state.orderError = null;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.placingOrder = false;
        state.orderError = action.payload ?? 'Failed to place order';
      })
      .addCase(logout, () => initialState);
  },
});

export const {
  setShippingAddress,
  setBillingSameAsShipping,
  setBillingAddress,
  resetCheckout,
} = checkoutSlice.actions;

type CheckoutSliceState = { checkout: CheckoutState };

export const selectShippingAddressId = (state: CheckoutSliceState) =>
  state.checkout.shippingAddressId;

export const selectBillingAddressId = (state: CheckoutSliceState) =>
  state.checkout.billingAddressId;

export const selectBillingSameAsShipping = (state: CheckoutSliceState) =>
  state.checkout.billingSameAsShipping;

export const selectIsPlacingOrder = (state: CheckoutSliceState) =>
  state.checkout.placingOrder;

export const selectCheckoutError = (state: CheckoutSliceState) =>
  state.checkout.orderError;

export default checkoutSlice.reducer;
