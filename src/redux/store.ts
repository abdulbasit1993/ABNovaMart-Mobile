import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import { reduxStorage } from './mmkvStorage';
import userReducer, { logout } from './slices/userSlice';
import cartReducer from './slices/cartSlice';
import addressReducer from './slices/addressSlice';
import checkoutReducer from './slices/checkoutSlice';

const persistConfig = {
  key: 'root',
  storage: reduxStorage,
  whitelist: ['user'],
};

const rootReducer = combineReducers({
  user: userReducer,
  cart: cartReducer,
  addresses: addressReducer,
  checkout: checkoutReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
