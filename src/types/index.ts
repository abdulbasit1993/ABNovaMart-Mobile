import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Product } from '../components/customer/ProductCard';

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type CustomerTabParamList = {
  Home: undefined;
  Categories: undefined;
  Cart: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Customer: NavigatorScreenParams<CustomerTabParamList>;
  ProductDetails: { product: Product };
};

// Makes useNavigation() / navigate() type-aware app-wide.
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
