import 'react-native-gesture-handler';
import React from 'react';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import AuthNavigator from './src/navigation/AuthNavigator';
import { NavigationContainer } from '@react-navigation/native';
import DrawerNavigator from './src/navigation/DrawerNavigator';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ResourcesProvider } from './src/context/ResourcesContext';

const RootApp = () => {

  const { token } = useAuth();

  return (
    <NavigationContainer>
      {token ? <DrawerNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ResourcesProvider>
          <RootApp />
        </ResourcesProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );

}
