import { Storage } from 'redux-persist';
import { createMMKV } from 'react-native-mmkv';

export const storage = createMMKV({ id: 'abnovamart-storage' });

const TOKEN_KEY = 'authToken';

export const tokenStorage = {
  getToken: (): string | null => storage.getString(TOKEN_KEY) ?? null,
  setToken: (token: string): void => storage.set(TOKEN_KEY, token),
  removeToken: (): void => {
    storage.remove(TOKEN_KEY);
  },
};

export const reduxStorage: Storage = {
  setItem: (key, value) => {
    storage.set(key, value);
    return Promise.resolve(true);
  },
  getItem: key => {
    const value = storage.getString(key);
    return Promise.resolve(value);
  },
  removeItem: key => {
    storage.remove(key);
    return Promise.resolve();
  },
};
