import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider } from '../src/components/feedback/Toast';
import { useAuthStore } from '../src/store/authStore';
import { useWalletStore } from '../src/store/walletStore';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';

export default function RootLayout() {
  const initAuth = useAuthStore(state => state.initAuth);
  const initSettings = useWalletStore(state => state.initSettings);

  useEffect(() => {
    // Apply Developer-Mode settings (base URL) BEFORE auth check so the
    // very first live-API call targets the correct backend.
    (async () => {
      await initSettings();
      await initAuth();
    })();
  }, [initSettings, initAuth]);

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <ToastProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: '#F8FAFC' },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="modal/qr-receive"
              options={{
                presentation: 'modal',
                headerShown: false,
              }}
            />
            <Stack.Screen
              name="modal/notifications"
              options={{
                presentation: 'modal',
                headerShown: false,
              }}
            />
          </Stack>
        </ToastProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
