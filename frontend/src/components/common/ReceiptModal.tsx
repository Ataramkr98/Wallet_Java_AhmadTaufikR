import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { formatCurrency, formatDate, formatPhone } from '../../utils/format';
import { CheckCircle2, Copy, Share2, X, ArrowUpRight, ArrowDownLeft } from 'lucide-react-native';
import { Button } from './Button';
import { useShareActions } from '../../utils/share';
import type { Transaction } from '../../types/api';
import { AlertCircle } from 'lucide-react-native';

export interface ReceiptData {
  status?: Transaction['status'];
  incoming?: boolean;
  title?: string;
  reference: string;
  amount: number;
  type: 'TOPUP' | 'TRANSFER';
  senderName?: string;
  senderPhone?: string;
  receiverName?: string;
  receiverPhone?: string;
  note?: string | null;
  timestamp?: string;
  paymentMethod?: string;
  balanceAfter?: number;
}

export function receiptFor(tx: Transaction): ReceiptData {
  const incoming = tx.type === 'TOPUP' || tx.direction === 'CREDIT';
  return {
    ...tx,
    incoming,
    timestamp: tx.completedAt || tx.createdAt,
    balanceAfter: incoming ? tx.receiverBalanceAfter : tx.senderBalanceAfter,
  };
}

export interface ReceiptModalProps {
  visible: boolean;
  data: ReceiptData | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  visible,
  data,
  onClose,
}) => {
  const { copy, share } = useShareActions();

  if (!data) return null;

  const isTopup = data.type === 'TOPUP';
  const completed = !data.status || data.status === 'COMPLETED';
  const title = data.status === 'FAILED' ? 'Transaksi gagal'
    : data.status === 'PENDING' ? 'Transaksi diproses'
    : data.title || (isTopup ? 'Top Up Berhasil' : data.incoming ? 'Transfer diterima' : 'Transfer Berhasil');
  const handleShare = () => share([
    'PayWave Demo', title, formatCurrency(data.amount), data.reference,
    data.timestamp && formatDate(data.timestamp),
  ].filter(Boolean).join('\n'));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          {/* Header Close button */}
          <TouchableOpacity style={styles.closeBtn} onPress={onClose} accessibilityRole="button" accessibilityLabel="Tutup detail transaksi" hitSlop={12}>
            <X size={20} color={Colors.textSecondary} />
          </TouchableOpacity>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Top Success Icon */}
            <View style={styles.successIconWrapper}>
              <View style={styles.iconCircle}>
                {completed ? <CheckCircle2 size={44} color={Colors.successDark} /> : <AlertCircle size={44} color={Colors.dangerDark} />}
              </View>
            </View>

            <Text style={styles.statusTitle}>
              {title}
            </Text>
            <Text style={styles.statusSubtitle}>
              {data.timestamp ? formatDate(data.timestamp) : 'Waktu tidak tersedia'}
            </Text>

            {/* Big Amount */}
            <View style={styles.amountBox}>
              <Text style={styles.amountText}>{formatCurrency(data.amount)}</Text>
              <View style={styles.typeBadge}>
                {isTopup || data.incoming ? (
                  <ArrowDownLeft size={14} color={Colors.primary} />
                ) : (
                  <ArrowUpRight size={14} color={Colors.danger} />
                )}
                <Text style={styles.typeBadgeText}>
                  {isTopup ? 'Top Up Saldo' : 'Transfer Antar Pengguna'}
                </Text>
              </View>
            </View>

            {/* Receipt Detail Table */}
            <View style={styles.detailsContainer}>
              {/* Reference */}
              <View style={styles.row}>
                <Text style={styles.rowLabel}>No. Referensi</Text>
                <TouchableOpacity
                  style={styles.referenceCopyBtn}
                  accessibilityRole="button"
                  accessibilityLabel={`Salin nomor referensi ${data.reference}`}
                  onPress={() => copy(data.reference, 'Nomor referensi disalin.')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.referenceText}>{data.reference}</Text>
                  <Copy size={14} color={Colors.primary} style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              </View>

              {/* Source / Method */}
              {isTopup ? (
                <View style={styles.row}>
                  <Text style={styles.rowLabel}>Metode Pembayaran</Text>
                  <Text style={styles.rowValue}>{data.paymentMethod || 'Tidak tercatat'}</Text>
                </View>
              ) : (
                <>
                  <View style={styles.row}>
                    <Text style={styles.rowLabel}>Penerima</Text>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.rowValueBold}>{data.receiverName || 'User PayWave'}</Text>
                      {data.receiverPhone ? (
                        <Text style={styles.rowSubValue}>{formatPhone(data.receiverPhone)}</Text>
                      ) : null}
                    </View>
                  </View>
                  {data.senderName ? (
                    <View style={styles.row}>
                      <Text style={styles.rowLabel}>Pengirim</Text>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.rowValue}>{data.senderName}</Text>
                        {data.senderPhone ? (
                          <Text style={styles.rowSubValue}>{formatPhone(data.senderPhone)}</Text>
                        ) : null}
                      </View>
                    </View>
                  ) : null}
                </>
              )}

              {/* Note */}
              {data.note ? (
                <View style={styles.row}>
                  <Text style={styles.rowLabel}>Catatan</Text>
                  <Text style={styles.rowValueNote}>"{data.note}"</Text>
                </View>
              ) : null}

              {/* Fee */}
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Biaya Admin</Text>
                <Text style={[styles.rowValue, { color: Colors.success, fontWeight: '600' }]}>
                  GRATIS (Rp 0)
                </Text>
              </View>

              {/* Balance after if available */}
              {completed && data.balanceAfter != null && (
                <View style={[styles.row, styles.totalRow]}>
                  <Text style={styles.totalLabel}>Sisa Saldo PayWave</Text>
                  <Text style={styles.totalValue}>{formatCurrency(data.balanceAfter)}</Text>
                </View>
              )}
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonGroup}>
              <Button
                title="Bagikan detail transaksi"
                variant="outline"
                iconLeft={<Share2 size={18} color={Colors.textPrimary} />}
                onPress={handleShare}
                style={{ marginBottom: 10 }}
              />
              <Button
                title="Selesai"
                variant="primary"
                onPress={onClose}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Typography.spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: Colors.surface,
    borderRadius: Typography.borderRadius['2xl'],
    maxHeight: '90%',
    position: 'relative',
    ...Typography.shadows.lg,
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    padding: 6,
    borderRadius: Typography.borderRadius.full,
    backgroundColor: Colors.surfaceMuted,
  },
  scrollContent: {
    padding: Typography.spacing.xl,
    alignItems: 'center',
  },
  successIconWrapper: {
    marginTop: Typography.spacing.sm,
    marginBottom: Typography.spacing.md,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusTitle: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
    textAlign: 'center',
  },
  statusSubtitle: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    marginBottom: Typography.spacing.lg,
  },
  amountBox: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primarySoft,
    paddingVertical: Typography.spacing.md,
    paddingHorizontal: Typography.spacing.xl,
    borderRadius: Typography.borderRadius.lg,
    width: '100%',
    marginBottom: Typography.spacing.lg,
  },
  amountText: {
    fontSize: Typography.fontSizes['3xl'],
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primary,
    marginBottom: 4,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  typeBadgeText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textSecondary,
  },
  detailsContainer: {
    width: '100%',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Typography.borderRadius.lg,
    padding: Typography.spacing.base,
    marginBottom: Typography.spacing.xl,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLabel: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
  },
  rowValue: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeights.medium,
  },
  rowValueBold: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeights.bold,
  },
  rowSubValue: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
  },
  rowValueNote: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textPrimary,
    fontStyle: 'italic',
    maxWidth: '60%',
    textAlign: 'right',
  },
  referenceCopyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  referenceText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primary,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 10,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  totalValue: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primary,
  },
  buttonGroup: {
    width: '100%',
  },
});
