import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type UserRole = 'USER' | 'ADMIN' | '';

export interface UserState {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
}

const initialState: UserState = {
  id: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  role: '',
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (_state, action: PayloadAction<UserState>) => action.payload,
    logout: () => initialState,
  },
});

export const { setUser, logout } = userSlice.actions;
export default userSlice.reducer;
