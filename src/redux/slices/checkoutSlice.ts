import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { deleteAddress } from './addressSlice';
import { logout } from './userSlice';

export interface CheckoutState {
  shippingAddressId: string | null;
  billingSameAsShipping: boolean;
  billingAddressId: string | null;
}

const initialState: CheckoutState = {
  shippingAddressId: null,
  billingSameAsShipping: true,
  billingAddressId: null,
};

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

export default checkoutSlice.reducer;
