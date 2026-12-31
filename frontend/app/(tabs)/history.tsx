import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useAuthStore } from '../../src/store/authStore';
import { useWalletStore } from '../../src/store/walletStore';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Input } from '../../src/components/common/Input';
import { TransactionItem } from '../../src/components/wallet/TransactionItem';
import { Card } from '../../src/components/common/Card';
import { ReceiptModal, ReceiptData } from '../../src/components/common/ReceiptModal';
import { Search, Filter, ReceiptText } from 'lucide-react-native';
import { Transaction } from '../../src/types/api';

const FILTER_TABS: Array<{ id: 'ALL' | 'TOPUP' | 'TRANSFER_IN' | 'TRANSFER_OUT'; label: string }> = [
  { id: 'ALL', label: 'Semua' },
  { id: 'TOPUP', label: 'Top Up' },
  { id: 'TRANSFER_IN', label: 'Uang Masuk' },
  { id: 'TRANSFER_OUT', label: 'Uang Keluar' },
];

export default function HistoryScreen() {
  const { user } = useAuthStore();
  const {
    transactions,
    filterType,
    searchQuery,
    isTransactionsLoading,
    isRefreshing,
    setFilterType,
    setSearchQuery,
    loadTransactions,
    loadMoreTransactions,
  } = useWalletStore();

  const [selectedTx, setSelectedTx] = useState<ReceiptData | null>(null);

  useEffect(() => {
    loadTransactions();
  }, []);

  const handleTransactionPress = (tx: Transaction) => {
    const isTopup = tx.type === 'TOPUP';
    setSelectedTx({
      title: isTopup ? 'Top Up Berhasil' : 'Transfer Berhasil',
      reference: tx.reference,
      amount: tx.amount,
      type: tx.type,
      senderName: tx.senderName,
      senderPhone: tx.senderPhone,
      receiverName: tx.receiverName,
      receiverPhone: tx.receiverPhone,
      note: tx.note,
      timestamp: tx.createdAt,
      paymentMethod: tx.paymentMethod,
      balanceAfter: isTopup ? tx.receiverBalanceAfter : tx.senderBalanceAfter,
    });
  };

  return (
    <View style={styles.screenContainer}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Riwayat Transaksi</Text>
        <Text style={styles.subtitle}>
          Catatan mutasi saldo dan aktivitas transfer Anda
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Input
          placeholder="Cari transaksi, nama, no. HP, referensi..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          iconLeft={<Search size={18} color={Colors.textSecondary} />}
          containerStyle={{ marginBottom: 0 }}
        />
      </View>

      {/* Filter Tabs Horizontal */}
      <View style={styles.tabsRow}>
        {FILTER_TABS.map((tab) => {
          const isActive = filterType === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tabChip, isActive && styles.tabChipActive]}
              onPress={() => setFilterType(tab.id)}
              activeOpacity={0.7}
            >
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Transactions List */}
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TransactionItem
            transaction={item}
            currentUserId={user?.id}
            onPress={handleTransactionPress}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => loadTransactions(true)}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        onEndReached={loadMoreTransactions}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={
          !isTransactionsLoading ? (
            <Card variant="flat" style={styles.emptyCard}>
              <ReceiptText size={36} color={Colors.primary} style={{ marginBottom: 8 }} />
              <Text style={styles.emptyTitle}>Tidak Ada Transaksi</Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery
                  ? `Tidak ada transaksi yang cocok dengan "${searchQuery}"`
                  : 'Belum ada catatan mutasi untuk kategori ini.'}
              </Text>
            </Card>
          ) : null
        }
      />

      {/* Detail Receipt Modal */}
      <ReceiptModal
        visible={!!selectedTx}
        data={selectedTx}
        onClose={() => setSelectedTx(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Platform.OS === 'ios' ? 56 : 28,
  },
  header: {
    paddingHorizontal: Typography.spacing.base,
    marginBottom: Typography.spacing.sm,
    maxWidth: 540,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontSize: Typography.fontSizes['2xl'],
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
  },
  searchContainer: {
    paddingHorizontal: Typography.spacing.base,
    marginBottom: Typography.spacing.sm,
    maxWidth: 540,
    width: '100%',
    alignSelf: 'center',
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: Typography.spacing.base,
    gap: 8,
    marginBottom: Typography.spacing.md,
    maxWidth: 540,
    width: '100%',
    alignSelf: 'center',
  },
  tabChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: Typography.borderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  tabLabel: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textSecondary,
  },
  tabLabelActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: Typography.spacing.base,
    paddingBottom: 32,
    maxWidth: 540,
    width: '100%',
    alignSelf: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Typography.spacing.xl,
    marginTop: Typography.spacing.xl,
  },
  emptyTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
