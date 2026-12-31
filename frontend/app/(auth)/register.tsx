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
import { User, Phone, Lock, CheckCircle2, ArrowLeft } from 'lucide-react-native';

export default function RegisterScreen() {
  const router = useRouter();
  const { register, isLoading } = useAuthStore();
  const { showError, showSuccess } = useToast();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+628');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [errors, setErrors] = useState<{
    fullName?: string;
    phone?: string;
    pin?: string;
    confirmPin?: string;
  }>({});

  const validate = () => {
    const errs: typeof errors = {};
    if (!fullName.trim()) {
      errs.fullName = 'Nama lengkap wajib diisi';
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 9) {
      errs.phone = 'Nomor handphone tidak valid';
    }
    if (!pin || pin.length !== 6) {
      errs.pin = 'PIN harus 6 digit angka';
    }
    if (pin !== confirmPin) {
      errs.confirmPin = 'Konfirmasi PIN tidak cocok';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    if (!agreeTerms) {
      showError('Harap setujui Syarat dan Ketentuan PayWave.');
      return;
    }

    try {
      await register({
        fullName: fullName.trim(),
        phone: phone.trim(),
        pin: pin.trim(),
      });
      showSuccess('Pendaftaran berhasil! Dompet PayWave Anda sudah aktif.');
      router.replace('/(tabs)/home');
    } catch (err: any) {
      showError(err.message || 'Pendaftaran gagal');
    }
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
        {/* Back button */}
        <TouchableOpacity
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ArrowLeft size={22} color={Colors.textPrimary} />
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Daftar Akun Baru</Text>
          <Text style={styles.subtitle}>
            Buka dompet digital PayWave instan dalam hitungan detik
          </Text>
        </View>

        {/* Register Card Form */}
        <Card variant="elevated" style={styles.formCard}>
          <Input
            label="Nama Lengkap Sesuai KTP"
            value={fullName}
            onChangeText={(text) => {
              setFullName(text);
              setErrors((e) => ({ ...e, fullName: undefined }));
            }}
            placeholder="Contoh: Rina Wulandari"
            iconLeft={<User size={18} color={Colors.textSecondary} />}
            error={errors.fullName}
          />

          <Input
            label="Nomor Handphone"
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              setErrors((e) => ({ ...e, phone: undefined }));
            }}
            placeholder="+628123456789"
            keyboardType="phone-pad"
            iconLeft={<Phone size={18} color={Colors.textSecondary} />}
            error={errors.phone}
            helperText="Nomor ini akan digunakan sebagai nomor rekening PayWave Anda"
          />

          <Input
            label="Buat 6-Digit PIN Transaksi"
            value={pin}
            onChangeText={(text) => {
              setPin(text.replace(/[^0-9]/g, '').slice(0, 6));
              setErrors((e) => ({ ...e, pin: undefined }));
            }}
            placeholder="••••••"
            keyboardType="number-pad"
            maxLength={6}
            isPassword
            iconLeft={<Lock size={18} color={Colors.textSecondary} />}
            error={errors.pin}
          />

          <Input
            label="Konfirmasi 6-Digit PIN"
            value={confirmPin}
            onChangeText={(text) => {
              setConfirmPin(text.replace(/[^0-9]/g, '').slice(0, 6));
              setErrors((e) => ({ ...e, confirmPin: undefined }));
            }}
            placeholder="••••••"
            keyboardType="number-pad"
            maxLength={6}
            isPassword
            iconLeft={<Lock size={18} color={Colors.textSecondary} />}
            error={errors.confirmPin}
          />

          {/* Terms Agreement */}
          <TouchableOpacity
            style={styles.termsRow}
            activeOpacity={0.7}
            onPress={() => setAgreeTerms(!agreeTerms)}
          >
            <View
              style={[
                styles.checkbox,
                agreeTerms && styles.checkboxActive,
              ]}
            >
              {agreeTerms && <CheckCircle2 size={16} color="#FFFFFF" />}
            </View>
            <Text style={styles.termsText}>
              Saya menyetujui <Text style={styles.termsLink}>Syarat & Ketentuan</Text> serta{' '}
              <Text style={styles.termsLink}>Kebijakan Privasi</Text> PayWave.
            </Text>
          </TouchableOpacity>

          <Button
            title="Daftar Sekarang"
            variant="primary"
            size="lg"
            loading={isLoading}
            onPress={handleRegister}
            style={{ marginTop: Typography.spacing.md }}
          />
        </Card>

        {/* Login footer link */}
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Sudah punya akun? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.loginLink}>Masuk</Text>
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
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 40,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Typography.spacing.base,
  },
  header: {
    marginBottom: Typography.spacing.lg,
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
  },
  formCard: {
    padding: Typography.spacing.xl,
    marginBottom: Typography.spacing.lg,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: Typography.spacing.sm,
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  termsText: {
    flex: 1,
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  termsLink: {
    color: Colors.primary,
    fontWeight: Typography.fontWeights.semibold,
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
  loginLink: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primary,
  },
});
