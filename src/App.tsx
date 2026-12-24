import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import Config from 'react-native-config';
import { StripeProvider } from '@stripe/stripe-react-native';
import { store, persistor } from './redux/store';
import RootNavigator from './navigation/RootNavigator';

const publishableKey = Config.STRIPE_PUBLISHABLE_KEY;

function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <StripeProvider publishableKey={publishableKey}>
          <SafeAreaProvider>
            <StatusBar barStyle="light-content" />
            <RootNavigator />
          </SafeAreaProvider>
        </StripeProvider>
      </PersistGate>
    </Provider>
  );
}

export default App;
