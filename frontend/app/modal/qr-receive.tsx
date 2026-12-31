import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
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
import { formatCurrency, formatPhone } from '../../src/utils/format';
import { QrCode, Copy, Share2, ArrowLeft, ShieldCheck } from 'lucide-react-native';

export default function QrReceiveModal() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { showSuccess } = useToast();

  const [requestedAmount, setRequestedAmount] = useState('');
  const numAmount = parseInt(requestedAmount.replace(/\D/g, '') || '0', 10);

  const handleCopyPhone = () => {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(user?.phone || '');
    }
    showSuccess('Nomor handphone disalin ke clipboard!');
  };

  const handleShare = () => {
    showSuccess('Link permintaan transfer siap dibagikan!');
  };

  return (
    <View style={styles.screenContainer}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Kembali"
            onPress={() => router.back()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ArrowLeft size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Minta Saldo / QR</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* QR Card */}
        <Card variant="elevated" style={styles.qrCard}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoLetter}>P</Text>
            </View>
            <Text style={styles.brandName}>PayWave QR</Text>
          </View>

          <Text style={styles.userName}>{user?.fullName}</Text>
          <Text style={styles.userPhone}>{formatPhone(user?.phone)}</Text>

          {/* QR Code Simulation Frame */}
          <View style={styles.qrCodeBox}>
            <QrCode size={180} color={Colors.textPrimary} strokeWidth={1.5} />
            <View style={styles.qrCenterBadge}>
              <Text style={styles.qrCenterLetter}>P</Text>
            </View>
          </View>

          {numAmount > 0 && (
            <View style={styles.amountBadge}>
              <Text style={styles.amountBadgeLabel}>Nominal Diminta</Text>
              <Text style={styles.amountBadgeValue}>{formatCurrency(numAmount)}</Text>
            </View>
          )}

          <View style={styles.verifiedRow}>
            <ShieldCheck size={14} color={Colors.success} />
            <Text style={styles.verifiedText}>Kode QR Resmi PayWave Standar Instan</Text>
          </View>
        </Card>

        {/* Custom Amount Form */}
        <Card variant="flat" style={styles.amountCard}>
          <Input
            label="Tentukan Nominal Permintaan (Opsional)"
            value={requestedAmount ? formatCurrency(numAmount).replace('Rp ', '') : ''}
            onChangeText={(text) => {
              const raw = text.replace(/\D/g, '');
              setRequestedAmount(raw);
            }}
            placeholder="0"
            prefixText="Rp"
            keyboardType="number-pad"
            helperText="Pengirim tidak perlu memasukkan nominal manual lagi saat scan QR ini."
          />
        </Card>

        {/* Action Buttons */}
        <View style={styles.btnGroup}>
          <Button
            title="Salin Nomor HP"
            variant="outline"
            iconLeft={<Copy size={18} color={Colors.textPrimary} />}
            onPress={handleCopyPhone}
            style={{ marginBottom: 10 }}
          />
          <Button
            title="Bagikan QR / Tautan"
            variant="primary"
            iconLeft={<Share2 size={18} color="#FFFFFF" />}
            onPress={handleShare}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Typography.spacing.base,
    paddingTop: Platform.OS === 'ios' ? 56 : 28,
    paddingBottom: 40,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Typography.spacing.md,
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
  },
  headerTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  qrCard: {
    alignItems: 'center',
    padding: Typography.spacing.xl,
    marginBottom: Typography.spacing.base,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Typography.spacing.sm,
  },
  logoBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: '#FFFFFF',
  },
  brandName: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primary,
  },
  userName: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  userPhone: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Typography.spacing.lg,
  },
  qrCodeBox: {
    padding: Typography.spacing.lg,
    backgroundColor: '#FFFFFF',
    borderRadius: Typography.borderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...Typography.shadows.sm,
  },
  qrCenterBadge: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  qrCenterLetter: {
    color: '#FFFFFF',
    fontWeight: Typography.fontWeights.heavy,
    fontSize: Typography.fontSizes.base,
  },
  amountBadge: {
    alignItems: 'center',
    backgroundColor: Colors.primarySoft,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: Typography.borderRadius.lg,
    marginTop: Typography.spacing.md,
  },
  amountBadgeLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  amountBadgeValue: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primary,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Typography.spacing.lg,
  },
  verifiedText: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
  },
  amountCard: {
    padding: Typography.spacing.lg,
    marginBottom: Typography.spacing.lg,
  },
  btnGroup: {
    width: '100%',
  },
});
