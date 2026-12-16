import React, { useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useDispatch, useSelector } from 'react-redux';
import CustomTabBar from '../components/customer/CustomTabBar';
import HomeScreen from '../screens/customer/HomeScreen';
import CategoriesScreen from '../screens/customer/CategoriesScreen';
import CartScreen from '../screens/customer/CartScreen';
import ProfileScreen from '../screens/customer/ProfileScreen';
import { fetchCart, selectHasLoadedCart } from '../redux/slices/cartSlice';
import type { AppDispatch } from '../redux/store';
import type { CustomerTabParamList } from '../types';

const Tab = createBottomTabNavigator<CustomerTabParamList>();

const CustomerTabs = () => {
  const dispatch = useDispatch<AppDispatch>();
  const hasLoadedCart = useSelector(selectHasLoadedCart);

  useEffect(() => {
    if (!hasLoadedCart) {
      dispatch(fetchCart());
    }
  }, [dispatch, hasLoadedCart]);

  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Categories" component={CategoriesScreen} />
      <Tab.Screen name="Cart" component={CartScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

export default CustomerTabs;
