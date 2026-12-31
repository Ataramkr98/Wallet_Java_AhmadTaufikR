import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { useWalletStore } from '../../src/store/walletStore';
import { useToast } from '../../src/components/feedback/Toast';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Input } from '../../src/components/common/Input';
import { Button } from '../../src/components/common/Button';
import { Card } from '../../src/components/common/Card';
import { ReceiptModal, ReceiptData } from '../../src/components/common/ReceiptModal';
import { formatCurrency } from '../../src/utils/format';
import {
  CreditCard,
  Building2,
  Store,
  Copy,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  X,
  Wallet as WalletIcon,
} from 'lucide-react-native';

const PRESET_AMOUNTS = [20000, 50000, 100000, 200000, 500000, 1000000, 2000000];

const PAYMENT_CHANNELS = [
  {
    category: 'Transfer Virtual Account (Otomatis & Bebas Biaya)',
    items: [
      { id: 'bca_va', name: 'BCA Virtual Account', icon: 'BCA', codePrefix: '88099' },
      { id: 'mandiri_va', name: 'Mandiri Virtual Account', icon: 'Mandiri', codePrefix: '89508' },
      { id: 'bri_va', name: 'BRI Virtual Account (BRIVA)', icon: 'BRI', codePrefix: '12800' },
      { id: 'bni_va', name: 'BNI Virtual Account', icon: 'BNI', codePrefix: '88100' },
    ],
  },
  {
    category: 'Debit Instan & Kartu Bank',
    items: [
      { id: 'debit_card', name: 'Kartu Debit Visa / Mastercard', icon: 'Card', codePrefix: '' },
    ],
  },
  {
    category: 'Gerai Ritel',
    items: [
      { id: 'indomaret', name: 'Indomaret / Ceriamart', icon: 'Retail', codePrefix: 'PW' },
      { id: 'alfamart', name: 'Alfamart / Alfamidi', icon: 'Retail', codePrefix: 'PW' },
    ],
  },
];

export default function TopupScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { wallet, topup, isTopupLoading, loadWallet } = useWalletStore();
  const { showError, showSuccess } = useToast();

  const [amount, setAmount] = useState('100000');
  const [selectedChannel, setSelectedChannel] = useState(PAYMENT_CHANNELS[0].items[0]);
  const [showPaymentSheet, setShowPaymentSheet] = useState(false);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);

  const numAmount = parseInt(amount.replace(/\D/g, '') || '0', 10);
  const currentBalance = wallet?.balance || 0;

  const getVaNumber = () => {
    const cleanPhone = (user?.phone || '08123456789').replace(/\D/g, '');
    const prefix = selectedChannel.codePrefix || '88099';
    return `${prefix}${cleanPhone}`;
  };

  const handleOpenPayment = () => {
    if (numAmount < 10000) {
      showError('Minimal isi saldo adalah Rp 10.000');
      return;
    }
    if (numAmount > 10000000) {
      showError('Maksimal isi saldo adalah Rp 10.000.000 per transaksi');
      return;
    }
    setShowPaymentSheet(true);
  };

  const handleCopyVa = () => {
    const va = getVaNumber();
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(va);
    }
    showSuccess('Nomor Virtual Account disalin ke clipboard!');
  };

  const handleExecuteTopup = async () => {
    try {
      const res = await topup({
        amount: numAmount,
        paymentMethod: selectedChannel.name,
      });

      setShowPaymentSheet(false);
      showSuccess('Top up saldo berhasil diproses!');

      setReceiptData({
        title: 'Top Up Berhasil',
        reference: res.reference,
        amount: res.amount,
        type: 'TOPUP',
        senderName: selectedChannel.name,
        receiverName: user?.fullName,
        receiverPhone: user?.phone,
        timestamp: new Date().toISOString(),
        paymentMethod: selectedChannel.name,
        balanceAfter: res.balanceAfter,
      });

      loadWallet();
    } catch (err: any) {
      showError(err.message || 'Top up gagal');
    }
  };

  return (
    <View style={styles.screenContainer}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Isi Saldo PayWave</Text>
          <Text style={styles.subtitle}>
            Pilih metode isi saldo favoritmu tanpa antre
          </Text>
        </View>

        {/* Current Balance */}
        <View style={styles.balancePill}>
          <WalletIcon size={16} color={Colors.primary} />
          <Text style={styles.balancePillLabel}>Saldo Saat Ini:</Text>
          <Text style={styles.balancePillValue}>{formatCurrency(currentBalance)}</Text>
        </View>

        {/* Amount Selection Card */}
        <Card variant="elevated" style={styles.formCard}>
          <Input
            label="Nominal Isi Saldo"
            value={amount ? formatCurrency(numAmount).replace('Rp ', '') : ''}
            onChangeText={(text) => {
              const raw = text.replace(/\D/g, '');
              setAmount(raw);
            }}
            placeholder="0"
            prefixText="Rp"
            keyboardType="number-pad"
            helperText="Minimal Rp 10.000 • Maksimal Rp 10.000.000"
          />

          <Text style={styles.presetLabel}>Pilih Nominal Cepat</Text>
          <View style={styles.presetsGrid}>
            {PRESET_AMOUNTS.map((val) => (
              <TouchableOpacity
                key={val}
                style={[
                  styles.presetChip,
                  numAmount === val && styles.presetChipActive,
                ]}
                onPress={() => setAmount(val.toString())}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.presetText,
                    numAmount === val && styles.presetTextActive,
                  ]}
                >
                  {formatCurrency(val)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Payment Methods Section */}
        <Text style={styles.sectionHeader}>Metode Pembayaran</Text>

        {PAYMENT_CHANNELS.map((group, gIdx) => (
          <View key={gIdx} style={styles.methodGroup}>
            <Text style={styles.groupTitle}>{group.category}</Text>
            <Card variant="elevated" style={styles.methodCard}>
              {group.items.map((item, idx) => {
                const isSelected = selectedChannel.id === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.methodRow,
                      idx < group.items.length - 1 && styles.methodDivider,
                      isSelected && styles.methodRowSelected,
                    ]}
                    onPress={() => setSelectedChannel(item)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.bankIconCircle}>
                      <Building2 size={18} color={Colors.primary} />
                    </View>
                    <View style={styles.methodInfo}>
                      <Text style={styles.methodName}>{item.name}</Text>
                      <Text style={styles.methodSub}>Biaya Admin: Rp 0</Text>
                    </View>
                    <View
                      style={[
                        styles.radioCircle,
                        isSelected && styles.radioCircleActive,
                      ]}
                    >
                      {isSelected && <View style={styles.radioInner} />}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </Card>
          </View>
        ))}

        {/* Action Button */}
        <Button
          title={`Isi Saldo ${numAmount > 0 ? formatCurrency(numAmount) : ''}`}
          variant="primary"
          size="lg"
          disabled={numAmount < 10000}
          onPress={handleOpenPayment}
          style={{ marginVertical: Typography.spacing.lg }}
        />
      </ScrollView>

      {/* Payment Instructions Sheet Modal */}
      <Modal
        visible={showPaymentSheet}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPaymentSheet(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.paymentSheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Instruksi Pembayaran</Text>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Tutup instruksi pembayaran"
                onPress={() => setShowPaymentSheet(false)}
                style={styles.sheetCloseBtn}
              >
                <X size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Payment Summary */}
              <View style={styles.summaryBox}>
                <Text style={styles.summaryLabel}>Total Pembayaran</Text>
                <Text style={styles.summaryAmount}>{formatCurrency(numAmount)}</Text>
                <Text style={styles.summaryMethod}>{selectedChannel.name}</Text>
              </View>

              {/* VA Code Box */}
              <View style={styles.vaBox}>
                <Text style={styles.vaLabel}>Nomor Virtual Account PayWave</Text>
                <View style={styles.vaCodeRow}>
                  <Text style={styles.vaCodeText}>{getVaNumber()}</Text>
                  <TouchableOpacity
                    style={styles.copyBtn}
                    onPress={handleCopyVa}
                    activeOpacity={0.7}
                  >
                    <Copy size={16} color={Colors.primary} />
                    <Text style={styles.copyBtnText}>Salin</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.vaHelp}>
                  Proses verifikasi instan otomatis dalam hitungan detik
                </Text>
              </View>

              {/* Step Guide */}
              <View style={styles.guideContainer}>
                <Text style={styles.guideTitle}>Cara Pembayaran:</Text>
                <View style={styles.stepRow}>
                  <Text style={styles.stepNum}>1</Text>
                  <Text style={styles.stepText}>
                    Buka aplikasi m-Banking atau ATM bank Anda.
                  </Text>
                </View>
                <View style={styles.stepRow}>
                  <Text style={styles.stepNum}>2</Text>
                  <Text style={styles.stepText}>
                    Pilih menu <Text style={{ fontWeight: 'bold' }}>Transfer / Bayar Virtual Account</Text>.
                  </Text>
                </View>
                <View style={styles.stepRow}>
                  <Text style={styles.stepNum}>3</Text>
                  <Text style={styles.stepText}>
                    Masukkan nomor VA <Text style={{ fontWeight: 'bold' }}>{getVaNumber()}</Text> dan nominal <Text style={{ fontWeight: 'bold' }}>{formatCurrency(numAmount)}</Text>.
                  </Text>
                </View>
                <View style={styles.stepRow}>
                  <Text style={styles.stepNum}>4</Text>
                  <Text style={styles.stepText}>
                    Konfirmasi pembayaran dan saldo PayWave akan bertambah otomatis.
                  </Text>
                </View>
              </View>

              {/* Instant Execution Simulation Trigger */}
              <Button
                title="⚡ Bayar Sekarang (Simulasi Instan)"
                variant="primary"
                size="lg"
                loading={isTopupLoading}
                onPress={handleExecuteTopup}
                style={{ marginTop: Typography.spacing.lg }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Receipt Modal */}
      <ReceiptModal
        visible={!!receiptData}
        data={receiptData}
        onClose={() => setReceiptData(null)}
      />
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
    paddingBottom: 32,
    maxWidth: 540,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    marginBottom: Typography.spacing.sm,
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
  balancePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primarySoft,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: Typography.borderRadius.lg,
    alignSelf: 'flex-start',
    marginVertical: Typography.spacing.sm,
  },
  balancePillLabel: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
  },
  balancePillValue: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primary,
  },
  formCard: {
    padding: Typography.spacing.lg,
    marginVertical: Typography.spacing.sm,
  },
  presetLabel: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textSecondary,
    marginBottom: Typography.spacing.xs,
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChip: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: Typography.borderRadius.md,
  },
  presetChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  presetText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textPrimary,
  },
  presetTextActive: {
    color: '#FFFFFF',
  },
  sectionHeader: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
    marginTop: Typography.spacing.base,
    marginBottom: Typography.spacing.xs,
  },
  methodGroup: {
    marginBottom: Typography.spacing.sm,
  },
  groupTitle: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  methodCard: {
    padding: 0,
    overflow: 'hidden',
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Typography.spacing.md,
  },
  methodRowSelected: {
    backgroundColor: Colors.primarySoft,
  },
  methodDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  bankIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Typography.spacing.md,
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textPrimary,
  },
  methodSub: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.successDark,
    marginTop: 2,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleActive: {
    borderColor: Colors.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  paymentSheet: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '85%',
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Typography.borderRadius['2xl'],
    borderTopRightRadius: Typography.borderRadius['2xl'],
    padding: Typography.spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    ...Typography.shadows.lg,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Typography.spacing.md,
  },
  sheetTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  sheetCloseBtn: {
    padding: 6,
    borderRadius: Typography.borderRadius.full,
    backgroundColor: Colors.surfaceMuted,
  },
  summaryBox: {
    alignItems: 'center',
    backgroundColor: Colors.primarySoft,
    padding: Typography.spacing.md,
    borderRadius: Typography.borderRadius.lg,
    marginBottom: Typography.spacing.md,
  },
  summaryLabel: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
  },
  summaryAmount: {
    fontSize: Typography.fontSizes['3xl'],
    fontWeight: Typography.fontWeights.heavy,
    color: Colors.primary,
    marginVertical: 2,
  },
  summaryMethod: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.primaryDark,
  },
  vaBox: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Typography.borderRadius.lg,
    padding: Typography.spacing.md,
    marginBottom: Typography.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  vaLabel: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  vaCodeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  vaCodeText: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.heavy,
    color: Colors.textPrimary,
    letterSpacing: 1,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: Typography.borderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  copyBtnText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primary,
  },
  vaHelp: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textTertiary,
    marginTop: 6,
  },
  guideContainer: {
    gap: 8,
  },
  guideTitle: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  stepNum: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    color: Colors.primary,
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    textAlign: 'center',
    lineHeight: 20,
  },
  stepText: {
    flex: 1,
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
});
