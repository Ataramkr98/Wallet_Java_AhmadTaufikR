import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';
import { Colors } from '../src/theme/colors';
import { Typography } from '../src/theme/typography';
import { LinearGradient } from 'expo-linear-gradient';

export default function IndexScreen() {
  const router = useRouter();
  const { isAuthenticated, isInitializing } = useAuthStore();

  useEffect(() => {
    if (!isInitializing) {
      if (isAuthenticated) {
        router.replace('/(tabs)/home');
      } else {
        router.replace('/(auth)/login');
      }
    }
  }, [isInitializing, isAuthenticated]);

  return (
    <LinearGradient
      colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
      style={styles.container}
    >
      <View style={styles.content}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>P</Text>
        </View>
        <Text style={styles.appName}>PayWave</Text>
        <Text style={styles.appTagline}>Kirim uang instan, catat setiap transaksi</Text>
        <ActivityIndicator
          size="small"
          color="#FFFFFF"
          accessibilityLabel="Memuat aplikasi"
          style={{ marginTop: 32 }}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Typography.spacing.base,
    ...Typography.shadows.md,
  },
  logoText: {
    fontSize: 40,
    fontWeight: Typography.fontWeights.heavy,
    color: Colors.primary,
  },
  appName: {
    fontSize: Typography.fontSizes['3xl'],
    fontWeight: Typography.fontWeights.bold,
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  appTagline: {
    fontSize: Typography.fontSizes.sm,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 4,
  },
});
