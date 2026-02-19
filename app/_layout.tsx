import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

const HEADER_STYLE = {
  backgroundColor: '#1a1a2e',
};
const HEADER_TITLE_STYLE = {
  color: '#ECEDEE',
  fontWeight: '700' as const,
};

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <Stack
          screenOptions={{
            headerStyle: HEADER_STYLE,
            headerTitleStyle: HEADER_TITLE_STYLE,
            headerTintColor: '#E8A87C',
            contentStyle: { backgroundColor: '#0d0d1a' },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ presentation: 'modal', title: 'Sign In', headerShown: false }} />
          <Stack.Screen name="register" options={{ presentation: 'modal', title: 'Create Account', headerShown: false }} />
          <Stack.Screen name="product/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Info' }} />
        </Stack>
        <StatusBar style="light" />
      </CartProvider>
    </AuthProvider>
  );
}
