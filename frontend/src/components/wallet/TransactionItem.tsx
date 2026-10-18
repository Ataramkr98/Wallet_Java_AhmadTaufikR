import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { Transaction } from '../../types/api';
import { formatCurrency, formatRelativeTime } from '../../utils/format';
import {
  ArrowDownLeft,
  ArrowUpRight,
  PlusCircle,
  Clock,
  XCircle,
} from 'lucide-react-native';
import { Badge } from '../common/Badge';

export interface TransactionItemProps {
  transaction: Transaction;
  currentUserId?: string;
  onPress?: (tx: Transaction) => void;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  currentUserId,
  onPress,
}) => {
  const isTopup = transaction.type === 'TOPUP';
  const isOutgoing = !isTopup && (transaction.direction === 'DEBIT' || transaction.senderId === currentUserId);

  const getTitle = () => {
    if (isTopup) {
      return transaction.paymentMethod ? `Top Up (${transaction.paymentMethod})` : 'Top Up Saldo';
    }
    if (isOutgoing) {
      return `Transfer ke ${transaction.receiverName || 'Pengguna'}`;
    }
    return `Dari ${transaction.senderName || 'Pengguna'}`;
  };

  const getIcon = () => {
    if (transaction.status === 'FAILED') {
      return (
        <View style={[styles.iconBox, { backgroundColor: Colors.dangerLight }]}>
          <XCircle size={20} color={Colors.danger} />
        </View>
      );
    }
    if (transaction.status === 'PENDING') {
      return (
        <View style={[styles.iconBox, { backgroundColor: Colors.warningLight }]}>
          <Clock size={20} color={Colors.warning} />
        </View>
      );
    }
    if (isTopup) {
      return (
        <View style={[styles.iconBox, { backgroundColor: Colors.topupBg }]}>
          <PlusCircle size={20} color={Colors.primary} />
        </View>
      );
    }
    if (isOutgoing) {
      return (
        <View style={[styles.iconBox, { backgroundColor: Colors.transferOutBg }]}>
          <ArrowUpRight size={20} color={Colors.danger} />
        </View>
      );
    }
    return (
      <View style={[styles.iconBox, { backgroundColor: Colors.transferInBg }]}>
        <ArrowDownLeft size={20} color={Colors.success} />
      </View>
    );
  };

  const getAmountColor = () => {
    if (transaction.status === 'FAILED') return Colors.textTertiary;
    if (isTopup || !isOutgoing) return Colors.success;
    return Colors.textPrimary;
  };

  const getAmountPrefix = () => {
    if (transaction.status === 'FAILED') return '';
    if (isTopup || !isOutgoing) return '+';
    return '-';
  };

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.7}
      onPress={() => onPress?.(transaction)}
    >
      {/* Icon */}
      {getIcon()}

      {/* Center Details */}
      <View style={styles.centerCol}>
        <Text style={styles.titleText} numberOfLines={1}>
          {getTitle()}
        </Text>
        <View style={styles.subRow}>
          <Text style={styles.dateText}>
            {formatRelativeTime(transaction.createdAt)}
          </Text>
          {transaction.note ? (
            <>
              <Text style={styles.dotSeparator}>•</Text>
              <Text style={styles.noteText} numberOfLines={1}>
                {transaction.note}
              </Text>
            </>
          ) : null}
        </View>
      </View>

      {/* Right Amount & Status */}
      <View style={styles.rightCol}>
        <Text style={[styles.amountText, { color: getAmountColor() }]}>
          {getAmountPrefix()}
          {formatCurrency(transaction.amount)}
        </Text>
        {transaction.status !== 'COMPLETED' && (
          <Badge
            status={transaction.status}
            size="sm"
            style={{ marginTop: 2, alignSelf: 'flex-end' }}
          />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Typography.spacing.md,
    paddingHorizontal: Typography.spacing.base,
    backgroundColor: Colors.surface,
    borderRadius: Typography.borderRadius.lg,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Typography.spacing.md,
  },
  centerCol: {
    flex: 1,
    justifyContent: 'center',
    marginRight: Typography.spacing.sm,
  },
  titleText: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
  },
  dotSeparator: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textTertiary,
    marginHorizontal: 4,
  },
  noteText: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    flexShrink: 1,
    fontStyle: 'italic',
  },
  rightCol: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  amountText: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
  },
});
