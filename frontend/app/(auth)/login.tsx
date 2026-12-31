import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { useToast } from '../../src/components/feedback/Toast';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Input } from '../../src/components/common/Input';
import { Button } from '../../src/components/common/Button';
import { Card } from '../../src/components/common/Card';
import { Phone, Lock, KeyRound, ShieldCheck } from 'lucide-react-native';

const DEMO_ACCOUNTS = [
  {
    name: 'Rina (Active Sender)',
    phone: '+6281234567890',
    pin: '123456',
    balance: 'Rp 1.250.000',
  },
  {
    name: 'Budi (Merchant)',
    phone: '+6281987654321',
    pin: '123456',
    balance: 'Rp 3.400.000',
  },
  {
    name: 'Siti (Casual User)',
    phone: '+6285551234567',
    pin: '123456',
    balance: 'Rp 750.000',
  },
];

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading } = useAuthStore();
  const { showError, showSuccess } = useToast();

  const [phone, setPhone] = useState('+6281234567890');
  const [pin, setPin] = useState('123456');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (phoneVal?: string, pinVal?: string) => {
    const targetPhone = phoneVal || phone;
    const targetPin = pinVal || pin;

    if (!targetPhone.trim()) {
      setErrorMsg('Nomor telepon harus diisi');
      return;
    }
    if (!targetPin || targetPin.length < 6) {
      setErrorMsg('PIN harus terdiri dari 6 digit angka');
      return;
    }

    setErrorMsg(null);
    try {
      await login({
        phone: targetPhone.trim(),
        pin: targetPin.trim(),
      });
      showSuccess('Selamat datang di PayWave!');
      router.replace('/(tabs)/home');
    } catch (err: any) {
      setErrorMsg(err.message || 'Login gagal');
      showError(err.message || 'Nomor HP atau PIN salah');
    }
  };

  const selectDemoAccount = (account: (typeof DEMO_ACCOUNTS)[0]) => {
    setPhone(account.phone);
    setPin(account.pin);
    handleLogin(account.phone, account.pin);
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Brand Header */}
        <View style={styles.header}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoText}>P</Text>
          </View>
          <Text style={styles.title}>Masuk ke PayWave</Text>
          <Text style={styles.subtitle}>
            Kelola saldo, kirim uang instan, dan transaksi aman
          </Text>
        </View>

        {/* Demo Fast Login Selector */}
        <Card variant="flat" style={styles.demoCard}>
          <View style={styles.demoHeader}>
            <KeyRound size={16} color={Colors.primary} />
            <Text style={styles.demoTitle}>Akun Demo Cepat (1-Tap Login)</Text>
          </View>
          <View style={styles.demoChipsRow}>
            {DEMO_ACCOUNTS.map((acc, i) => (
              <TouchableOpacity
                key={i}
                style={styles.demoChip}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={`Masuk sebagai ${acc.name}, saldo ${acc.balance}`}
                onPress={() => selectDemoAccount(acc)}
              >
                <Text style={styles.demoChipName}>{acc.name}</Text>
                <Text style={styles.demoChipPhone}>{acc.balance}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Main Login Form */}
        <Card variant="elevated" style={styles.formCard}>
          <Input
            label="Nomor Handphone"
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              setErrorMsg(null);
            }}
            placeholder="81234567890"
            keyboardType="phone-pad"
            iconLeft={<Phone size={18} color={Colors.textSecondary} />}
          />

          <Input
            label="6-Digit PIN Transaksi"
            value={pin}
            onChangeText={(text) => {
              setPin(text.replace(/[^0-9]/g, '').slice(0, 6));
              setErrorMsg(null);
            }}
            placeholder="••••••"
            keyboardType="number-pad"
            maxLength={6}
            isPassword
            iconLeft={<Lock size={18} color={Colors.textSecondary} />}
            error={errorMsg}
          />

          <Button
            title="Masuk Sekarang"
            variant="primary"
            size="lg"
            loading={isLoading}
            onPress={() => handleLogin()}
            style={{ marginTop: 8 }}
          />

          <View style={styles.securityNote}>
            <ShieldCheck size={14} color={Colors.success} />
            <Text style={styles.securityText}>
              Dilindungi enkripsi JWT & PIN transaksi ACID
            </Text>
          </View>
        </Card>

        {/* Register CTA */}
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Belum punya akun PayWave? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.registerLink}>Daftar di sini</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Typography.spacing.lg,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 40,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: Typography.spacing.lg,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Typography.spacing.md,
    ...Typography.shadows.md,
  },
  logoText: {
    fontSize: 32,
    fontWeight: Typography.fontWeights.heavy,
    color: '#FFFFFF',
  },
  title: {
    fontSize: Typography.fontSizes['2xl'],
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: Typography.spacing.base,
  },
  demoCard: {
    marginBottom: Typography.spacing.base,
    backgroundColor: Colors.primarySoft,
    borderColor: '#BFDBFE',
    borderWidth: 1,
  },
  demoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Typography.spacing.sm,
  },
  demoTitle: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  demoChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  demoChip: {
    backgroundColor: Colors.surface,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: Typography.borderRadius.md,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    flexGrow: 1,
  },
  demoChipName: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  demoChipPhone: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.primary,
    fontWeight: Typography.fontWeights.semibold,
  },
  formCard: {
    padding: Typography.spacing.xl,
    marginBottom: Typography.spacing.xl,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: Typography.spacing.md,
  },
  securityText: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
  },
  registerLink: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primary,
  },
});
