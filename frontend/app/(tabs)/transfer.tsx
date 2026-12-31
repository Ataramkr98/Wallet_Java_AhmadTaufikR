import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { useWalletStore } from '../../src/store/walletStore';
import { useToast } from '../../src/components/feedback/Toast';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Input } from '../../src/components/common/Input';
import { Button } from '../../src/components/common/Button';
import { Card } from '../../src/components/common/Card';
import { PinPad } from '../../src/components/common/PinPad';
import { ReceiptModal, ReceiptData } from '../../src/components/common/ReceiptModal';
import { ContactPicker } from '../../src/components/wallet/ContactPicker';
import { formatCurrency, formatPhone } from '../../src/utils/format';
import {
  Phone,
  ArrowUpRight,
  ShieldCheck,
  UserCheck,
  X,
  Wallet as WalletIcon,
  MessageSquare,
} from 'lucide-react-native';

const QUICK_AMOUNTS = [10000, 25000, 50000, 100000, 250000, 500000];

export default function TransferScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone?: string; name?: string }>();
  const { user } = useAuthStore();
  const {
    wallet,
    recentContacts,
    transfer,
    lookupContact,
    isTransferLoading,
    loadWallet,
  } = useWalletStore();
  const { showError, showSuccess } = useToast();

  // Form State
  const [receiverPhone, setReceiverPhone] = useState(params.phone || '');
  const [receiverName, setReceiverName] = useState(params.name || '');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [isLookingUp, setIsLookingUp] = useState(false);

  // Modals
  const [showConfirmSheet, setShowConfirmSheet] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);

  useEffect(() => {
    if (params.phone) {
      setReceiverPhone(params.phone);
      if (params.name) setReceiverName(params.name);
    }
  }, [params.phone, params.name]);

  // Lookup contact name when typing phone
  useEffect(() => {
    const clean = receiverPhone.replace(/\D/g, '');
    if (clean.length >= 10) {
      setIsLookingUp(true);
      const timer = setTimeout(async () => {
        const found = await lookupContact(receiverPhone);
        if (found) {
          setReceiverName(found.fullName);
        }
        setIsLookingUp(false);
      }, 300);
      return () => clearTimeout(timer);
    } else if (!params.name) {
      setReceiverName('');
    }
  }, [receiverPhone]);

  const numAmount = parseInt(amount.replace(/\D/g, '') || '0', 10);
  const currentBalance = wallet?.balance || 0;

  const handleSelectQuickAmount = (val: number) => {
    setAmount(val.toString());
  };

  const handleSelectContact = (c: { phone: string; fullName: string }) => {
    setReceiverPhone(c.phone);
    setReceiverName(c.fullName);
  };

  const validateTransfer = () => {
    if (!receiverPhone.trim()) {
      showError('Masukkan nomor handphone penerima');
      return false;
    }
    const cleanRec = receiverPhone.replace(/\D/g, '');
    const cleanUser = (user?.phone || '').replace(/\D/g, '');
    if (cleanRec === cleanUser) {
      showError('Tidak dapat mentransfer ke nomor akun sendiri');
      return false;
    }
    if (numAmount < 10000) {
      showError('Minimal transfer adalah Rp 10.000');
      return false;
    }
    if (numAmount > currentBalance) {
      showError('Saldo PayWave Anda tidak mencukupi untuk nominal transfer ini');
      return false;
    }
    return true;
  };

  const handleContinue = () => {
    if (validateTransfer()) {
      setShowConfirmSheet(true);
    }
  };

  const handleConfirmReview = () => {
    setShowConfirmSheet(false);
    setPinError(null);
    setShowPinModal(true);
  };

  const handlePinComplete = async (enteredPin: string) => {
    try {
      setPinError(null);
      const result = await transfer({
        receiverPhone: receiverPhone.trim(),
        amount: numAmount,
        note: note.trim() || undefined,
        pin: enteredPin,
      });

      setShowPinModal(false);
      showSuccess('Transfer berhasil dikirim!');

      // Set receipt data
      setReceiptData({
        title: 'Transfer Berhasil',
        reference: result.reference,
        amount: result.amount,
        type: 'TRANSFER',
        senderName: user?.fullName,
        senderPhone: user?.phone,
        receiverName: receiverName || result.receiverName || 'Penerima PayWave',
        receiverPhone: receiverPhone,
        note: note.trim() || null,
        timestamp: new Date().toISOString(),
        balanceAfter: result.senderBalanceAfter,
      });

      // Reset form
      setReceiverPhone('');
      setReceiverName('');
      setAmount('');
      setNote('');
      loadWallet();
    } catch (err: any) {
      setPinError(err.message || 'PIN transaksi salah');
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
        {/* Screen Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Kirim Saldo PayWave</Text>
          <Text style={styles.subtitle}>
            Transfer instan 24/7 bebas biaya ke seluruh pengguna PayWave
          </Text>
        </View>

        {/* Available Balance Pill */}
        <View style={styles.balancePill}>
          <WalletIcon size={16} color={Colors.primary} />
          <Text style={styles.balancePillLabel}>Saldo Tersedia:</Text>
          <Text style={styles.balancePillValue}>{formatCurrency(currentBalance)}</Text>
        </View>

        {/* Quick Contacts */}
        <ContactPicker
          contacts={recentContacts}
          selectedPhone={receiverPhone}
          onSelect={handleSelectContact}
        />

        {/* Transfer Form Card */}
        <Card variant="elevated" style={styles.formCard}>
          {/* Destination Phone */}
          <Input
            label="Nomor HP Penerima"
            value={receiverPhone}
            onChangeText={(text) => {
              setReceiverPhone(text);
              if (!text) setReceiverName('');
            }}
            placeholder="+62 812 3456 7890"
            keyboardType="phone-pad"
            iconLeft={<Phone size={18} color={Colors.textSecondary} />}
            iconRight={
              receiverName ? (
                <View style={styles.verifiedBadge}>
                  <UserCheck size={14} color={Colors.success} />
                  <Text style={styles.verifiedText}>{receiverName}</Text>
                </View>
              ) : undefined
            }
          />

          {/* Amount Input */}
          <Input
            label="Nominal Transfer"
            value={amount ? formatCurrency(numAmount).replace('Rp ', '') : ''}
            onChangeText={(text) => {
              const raw = text.replace(/\D/g, '');
              setAmount(raw);
            }}
            placeholder="0"
            prefixText="Rp"
            keyboardType="number-pad"
            helperText={
              numAmount > currentBalance ? '⚠️ Melebihi saldo aktif Anda' : 'Minimal Rp 10.000'
            }
            error={numAmount > currentBalance ? 'Saldo tidak mencukupi' : null}
          />

          {/* Quick Amount Chips */}
          <Text style={styles.quickLabel}>Pilih Nominal Cepat</Text>
          <View style={styles.chipsGrid}>
            {QUICK_AMOUNTS.map((val) => (
              <TouchableOpacity
                key={val}
                style={[
                  styles.amountChip,
                  numAmount === val && styles.amountChipActive,
                ]}
                onPress={() => handleSelectQuickAmount(val)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.chipText,
                    numAmount === val && styles.chipTextActive,
                  ]}
                >
                  {formatCurrency(val)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Note Input */}
          <Input
            label="Catatan (Opsional)"
            value={note}
            onChangeText={setNote}
            placeholder="Contoh: Uang makan siang, patungan bioskop..."
            maxLength={100}
            iconLeft={<MessageSquare size={18} color={Colors.textSecondary} />}
            helperText={`${note.length}/100 karakter`}
            containerStyle={{ marginTop: Typography.spacing.md }}
          />

          {/* Continue Button */}
          <Button
            title="Lanjutkan Transfer"
            variant="primary"
            size="lg"
            disabled={!receiverPhone || numAmount < 10000 || numAmount > currentBalance}
            onPress={handleContinue}
            style={{ marginTop: Typography.spacing.base }}
          />
        </Card>
      </ScrollView>

      {/* Review Confirmation Bottom Sheet Modal */}
      <Modal
        visible={showConfirmSheet}
        transparent
        animationType="slide"
        onRequestClose={() => setShowConfirmSheet(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmCard}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Konfirmasi Transfer</Text>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Tutup konfirmasi transfer"
                onPress={() => setShowConfirmSheet(false)}
                style={styles.sheetCloseBtn}
              >
                <X size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.confirmSummary}>
              <Text style={styles.summaryLabel}>Total Nominal</Text>
              <Text style={styles.summaryAmount}>{formatCurrency(numAmount)}</Text>
            </View>

            <View style={styles.breakdownTable}>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownKey}>Penerima</Text>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.breakdownValBold}>{receiverName || 'Pengguna PayWave'}</Text>
                  <Text style={styles.breakdownSubVal}>{formatPhone(receiverPhone)}</Text>
                </View>
              </View>

              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownKey}>Pengirim</Text>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.breakdownVal}>{user?.fullName}</Text>
                  <Text style={styles.breakdownSubVal}>{formatPhone(user?.phone)}</Text>
                </View>
              </View>

              {note ? (
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownKey}>Catatan</Text>
                  <Text style={styles.breakdownNote}>"{note}"</Text>
                </View>
              ) : null}

              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownKey}>Biaya Admin</Text>
                <Text style={[styles.breakdownVal, { color: Colors.success, fontWeight: '700' }]}>
                  GRATIS (Rp 0)
                </Text>
              </View>
            </View>

            <Button
              title="Konfirmasi & Masukkan PIN"
              variant="primary"
              size="lg"
              onPress={handleConfirmReview}
              style={{ marginTop: Typography.spacing.lg }}
            />
          </View>
        </View>
      </Modal>

      {/* 6-Digit PIN Pad Security Modal */}
      <Modal
        visible={showPinModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPinModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.pinModalCard}>
            <TouchableOpacity
              style={styles.sheetCloseBtn}
              accessibilityRole="button"
              accessibilityLabel="Tutup konfirmasi PIN"
              onPress={() => setShowPinModal(false)}
            >
              <X size={20} color={Colors.textSecondary} />
            </TouchableOpacity>

            <PinPad
              title="Konfirmasi PIN Transaksi"
              subtitle={`Masukkan PIN untuk mengirim ${formatCurrency(numAmount)} ke ${receiverName || receiverPhone}`}
              onComplete={handlePinComplete}
              error={pinError}
              disabled={isTransferLoading}
            />
          </View>
        </View>
      </Modal>

      {/* Receipt Modal */}
      <ReceiptModal
        visible={!!receiptData}
        data={receiptData}
        onClose={() => setReceiptData(null)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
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
    marginTop: Typography.spacing.xs,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: Typography.borderRadius.full,
    gap: 4,
  },
  verifiedText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.successDark,
  },
  quickLabel: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textSecondary,
    marginBottom: Typography.spacing.xs,
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amountChip: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: Typography.borderRadius.md,
  },
  amountChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textPrimary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  confirmCard: {
    width: '100%',
    maxWidth: 500,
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
  confirmSummary: {
    alignItems: 'center',
    backgroundColor: Colors.primarySoft,
    padding: Typography.spacing.md,
    borderRadius: Typography.borderRadius.lg,
    marginBottom: Typography.spacing.md,
  },
  summaryLabel: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  summaryAmount: {
    fontSize: Typography.fontSizes['3xl'],
    fontWeight: Typography.fontWeights.heavy,
    color: Colors.primary,
  },
  breakdownTable: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Typography.borderRadius.lg,
    padding: Typography.spacing.md,
    gap: 12,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakdownKey: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
  },
  breakdownVal: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    color: Colors.textPrimary,
  },
  breakdownValBold: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  breakdownSubVal: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
  },
  breakdownNote: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textPrimary,
    fontStyle: 'italic',
    maxWidth: '60%',
    textAlign: 'right',
  },
  pinModalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: Colors.surface,
    borderRadius: Typography.borderRadius['2xl'],
    padding: Typography.spacing.lg,
    margin: Typography.spacing.base,
    position: 'relative',
    ...Typography.shadows.lg,
  },
});
