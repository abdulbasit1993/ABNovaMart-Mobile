import React from 'react';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import type { Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProductDetailsScreen from '../screens/customer/ProductDetailsScreen';
import CheckoutScreen from '../screens/customer/CheckoutScreen';
import OrderSuccessScreen from '../screens/customer/OrderSuccessScreen';
import AddressListScreen from '../screens/customer/AddressListScreen';
import AddressFormScreen from '../screens/customer/AddressFormScreen';
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';
import { colors } from '../theme';
// import AdminTabs from './AdminTabs';
import AuthStack from './AuthStack';
import CustomerTabs from './CustomerTabs';
import type { RootStackParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Avoids a white flash between screens on the dark UI.
const navTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.primary,
    background: colors.bgDark,
    card: colors.bgDark,
    border: 'rgba(255, 255, 255, 0.1)',
  },
};

const RootNavigator = () => {
  const role = useSelector((state: RootState) => state.user.role);

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {role === 'ADMIN' ? null : role === 'USER' ? (
          <>
            <Stack.Screen name="Customer" component={CustomerTabs} />
            <Stack.Screen
              name="ProductDetails"
              component={ProductDetailsScreen}
            />
            <Stack.Screen name="Checkout" component={CheckoutScreen} />
            <Stack.Screen name="OrderSuccess" component={OrderSuccessScreen} />
            <Stack.Screen name="AddressList" component={AddressListScreen} />
            <Stack.Screen name="AddressForm" component={AddressFormScreen} />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthStack} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
