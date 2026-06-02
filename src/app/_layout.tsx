import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const APP_BACKGROUND = '#111827';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: APP_BACKGROUND }}>
      <StatusBar style="light" />
      <ThemeProvider value={DarkTheme}>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: APP_BACKGROUND },
            headerTintColor: '#f9fafb',
            contentStyle: { backgroundColor: APP_BACKGROUND },
            statusBarStyle: 'light',
            statusBarBackgroundColor: APP_BACKGROUND,
          }}>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="new-product" options={{ title: 'Novo produto' }} />
          <Stack.Screen
            name="product/[asin]"
            options={{ title: 'Detalhes do produto' }}
          />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
