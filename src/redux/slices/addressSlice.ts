import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import apiService, { ApiError } from '../../services/apiService';
import type {
  Address,
  AddressInput,
  CreateAddressPayload,
  ApiResponse,
} from '../../types/api.types';
import { logout } from './userSlice';

type AddressStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface AddressState {
  items: Address[];
  status: AddressStatus;
  error: string | null;
  hasLoaded: boolean;
  saving: boolean;
  deletingId: string | null;
  settingDefaultId: string | null;
}

const initialState: AddressState = {
  items: [],
  status: 'idle',
  error: null,
  hasLoaded: false,
  saving: false,
  deletingId: null,
  settingDefaultId: null,
};

type ApiErrorBody = { message?: string; errors?: string[] };

const getErrorMessage = (error: unknown): string => {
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

export const fetchAddresses = createAsyncThunk<
  Address[],
  void,
  { rejectValue: string }
>('addresses/fetchAddresses', async (_, { rejectWithValue }) => {
  try {
    const response = await apiService.get<ApiResponse<Address[]>>('/addresses');

    return response?.data ?? [];
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const createAddress = createAsyncThunk<
  Address[],
  AddressInput,
  { rejectValue: string }
>('addresses/createAddress', async (input, { rejectWithValue }) => {
  try {
    const payload: CreateAddressPayload = {
      shippingAddress: input,
      billingAddress: input,
      sameAsShipping: true,
    };

    const response = await apiService.post<ApiResponse<Address[]>>(
      '/addresses/add',
      payload,
    );

    if (!response.data?.length) {
      throw new Error('Address was not returned by the server');
    }

    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const updateAddress = createAsyncThunk<
  Address,
  { id: string; input: AddressInput },
  { rejectValue: string }
>('addresses/updateAddress', async ({ id, input }, { rejectWithValue }) => {
  try {
    const response = await apiService.put<ApiResponse<Address>>(
      `/addresses/${id}`,
      input,
    );

    if (!response?.data) {
      throw new Error('Address was not returned by the server');
    }

    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const deleteAddress = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>('addresses/deleteAddress', async (id, { rejectWithValue }) => {
  try {
    await apiService.delete<ApiResponse<null>>(`/addresses/${id}`);

    return id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const setDefaultAddress = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>('addresses/setDefaultAddress', async (id, { rejectWithValue }) => {
  try {
    await apiService.patch<ApiResponse<Address | null>>(
      `/addresses/${id}/default`,
    );

    return id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const addressSlice = createSlice({
  name: 'addresses',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchAddresses.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAddresses.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = 'succeeded';
        state.hasLoaded = true;
      })
      .addCase(fetchAddresses.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Failed to load addresses';
      })
      .addCase(createAddress.pending, state => {
        state.saving = true;
      })
      .addCase(createAddress.fulfilled, (state, action) => {
        const knownIds = new Set(state.items.map(item => item._id));
        const created = action.payload.filter(item => !knownIds.has(item._id));

        state.items = [...state.items, ...created];
        state.saving = false;
        state.hasLoaded = true;
        state.error = null;
      })
      .addCase(createAddress.rejected, state => {
        state.saving = false;
      })
      .addCase(updateAddress.pending, state => {
        state.saving = true;
      })
      .addCase(updateAddress.fulfilled, (state, action) => {
        state.items = state.items.map(item =>
          item._id === action.payload._id ? action.payload : item,
        );
        state.saving = false;
        state.error = null;
      })
      .addCase(updateAddress.rejected, state => {
        state.saving = false;
      })
      .addCase(deleteAddress.pending, (state, action) => {
        state.deletingId = action.meta.arg;
      })
      .addCase(deleteAddress.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item._id !== action.payload);
        state.deletingId = null;
        state.error = null;
      })
      .addCase(deleteAddress.rejected, state => {
        state.deletingId = null;
      })
      .addCase(setDefaultAddress.pending, (state, action) => {
        state.settingDefaultId = action.meta.arg;
      })
      .addCase(setDefaultAddress.fulfilled, (state, action) => {
        state.items = state.items.map(item => ({
          ...item,
          isDefault: item._id === action.payload,
        }));
        state.settingDefaultId = null;
        state.error = null;
      })
      .addCase(setDefaultAddress.rejected, state => {
        state.settingDefaultId = null;
      })
      .addCase(logout, () => initialState);
  },
});

type AddressSliceState = { addresses: AddressState };

export const selectAddresses = (state: AddressSliceState) =>
  state.addresses.items;

export const selectAddressStatus = (state: AddressSliceState) =>
  state.addresses.status;

export const selectAddressError = (state: AddressSliceState) =>
  state.addresses.error;

export const selectHasLoadedAddresses = (state: AddressSliceState) =>
  state.addresses.hasLoaded;

export const selectIsAddressSaving = (state: AddressSliceState) =>
  state.addresses.saving;

export const selectDeletingAddressId = (state: AddressSliceState) =>
  state.addresses.deletingId;

export const selectSettingDefaultAddressId = (state: AddressSliceState) =>
  state.addresses.settingDefaultId;

export default addressSlice.reducer;
