import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { useWalletStore } from '../../src/store/walletStore';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { BalanceCard } from '../../src/components/wallet/BalanceCard';
import { TransactionItem } from '../../src/components/wallet/TransactionItem';
import { ContactPicker } from '../../src/components/wallet/ContactPicker';
import { Card } from '../../src/components/common/Card';
import { ReceiptModal, ReceiptData } from '../../src/components/common/ReceiptModal';
import { formatCurrency, formatPhone } from '../../src/utils/format';
import {
  Bell,
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  ChevronRight,
  ReceiptText,
  Send,
} from 'lucide-react-native';
import { Transaction } from '../../src/types/api';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const {
    wallet,
    transactions,
    recentContacts,
    unreadCount,
    isMockMode,
    isWalletLoading,
    isRefreshing,
    loadWallet,
    loadTransactions,
    loadRecentContacts,
    loadNotifications,
  } = useWalletStore();

  const [selectedTx, setSelectedTx] = useState<ReceiptData | null>(null);

  const fetchData = useCallback(async (refresh = false) => {
    await Promise.all([
      loadWallet(),
      loadTransactions(refresh),
      loadRecentContacts(),
      loadNotifications(),
    ]);
  }, [loadWallet, loadTransactions, loadRecentContacts, loadNotifications]);

  useEffect(() => {
    fetchData();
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

  const handleQuickContactSelect = (contact: { phone: string; fullName: string }) => {
    router.push({
      pathname: '/(tabs)/transfer',
      params: { phone: contact.phone, name: contact.fullName },
    });
  };

  // Calculate monthly stats from loaded transactions
  const totalMoneyIn = transactions
    .filter((tx) => tx.type === 'TOPUP' || tx.receiverId === user?.id)
    .reduce((acc, tx) => acc + (tx.amount || 0), 0);

  const totalMoneyOut = transactions
    .filter((tx) => tx.type === 'TRANSFER' && tx.senderId === user?.id)
    .reduce((acc, tx) => acc + (tx.amount || 0), 0);

  return (
    <View style={styles.screenContainer}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => fetchData(true)}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.profileSnippet}
            activeOpacity={0.8}
            onPress={() => router.push('/(tabs)/profile')}
          >
            {user?.avatarUrl ? (
              <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitials}>
                  {user?.fullName?.charAt(0) || 'U'}
                </Text>
              </View>
            )}
            <View>
              <Text style={styles.greetingText}>Halo, {user?.fullName?.split(' ')[0] || 'User'}</Text>
              <Text style={styles.phoneText}>{formatPhone(user?.phone)}</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.headerRight}>
            {/* Mode Tag */}
            <View
              style={[
                styles.modeTag,
                { backgroundColor: isMockMode ? '#FEF3C7' : '#ECFDF5' },
              ]}
            >
              <View
                style={[
                  styles.modeDot,
                  { backgroundColor: isMockMode ? '#D97706' : '#10B981' },
                ]}
              />
              <Text
                style={[
                  styles.modeText,
                  { color: isMockMode ? '#92400E' : '#047857' },
                ]}
              >
                {isMockMode ? 'Mock Mode' : 'Live API'}
              </Text>
            </View>

            {/* Notification Bell */}
            <TouchableOpacity
              style={styles.bellBtn}
              accessibilityRole="button"
              accessibilityLabel={unreadCount > 0 ? `Notifikasi, ${unreadCount} belum dibaca` : 'Notifikasi'}
              onPress={() => router.push('/modal/notifications')}
              activeOpacity={0.7}
            >
              <Bell size={20} color={Colors.textPrimary} />
              {unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero Balance Card */}
        <BalanceCard
          balance={wallet?.balance}
          isLoading={isWalletLoading}
          onTopup={() => router.push('/(tabs)/topup')}
          onTransfer={() => router.push('/(tabs)/transfer')}
          onReceive={() => router.push('/modal/qr-receive')}
          onHistory={() => router.push('/(tabs)/history')}
        />

        {/* Financial Flow Overview */}
        <Card variant="flat" style={styles.flowCard}>
          <View style={styles.flowRow}>
            <View style={styles.flowItem}>
              <View style={[styles.flowIconCircle, { backgroundColor: Colors.transferInBg }]}>
                <TrendingDown size={18} color={Colors.success} />
              </View>
              <View>
                <Text style={styles.flowLabel}>Total Masuk</Text>
                <Text style={styles.flowValueIn}>{formatCurrency(totalMoneyIn)}</Text>
              </View>
            </View>

            <View style={styles.flowDivider} />

            <View style={styles.flowItem}>
              <View style={[styles.flowIconCircle, { backgroundColor: Colors.transferOutBg }]}>
                <TrendingUp size={18} color={Colors.danger} />
              </View>
              <View>
                <Text style={styles.flowLabel}>Total Keluar</Text>
                <Text style={styles.flowValueOut}>{formatCurrency(totalMoneyOut)}</Text>
              </View>
            </View>
          </View>
        </Card>

        {/* Quick Send to Contacts */}
        <ContactPicker
          contacts={recentContacts}
          onSelect={handleQuickContactSelect}
        />

        {/* Promo & Feature Banner */}
        <Card variant="elevated" style={styles.bannerCard}>
          <View style={styles.bannerIcon}>
            <Send size={22} color={Colors.primary} />
          </View>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>Transfer Tanpa Biaya Tambahan</Text>
            <Text style={styles.bannerSubtitle}>
              Kirim uang antar nomor PayWave tanpa biaya admin di mode demo ini.
            </Text>
          </View>
        </Card>

        {/* Recent Transactions List */}
        <View style={styles.txHeaderRow}>
          <Text style={styles.sectionTitle}>Transaksi Terkini</Text>
          <TouchableOpacity
            style={styles.seeAllBtn}
            onPress={() => router.push('/(tabs)/history')}
          >
            <Text style={styles.seeAllText}>Lihat Semua</Text>
            <ChevronRight size={16} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {transactions.length === 0 ? (
          <Card variant="flat" style={styles.emptyCard}>
            <ReceiptText size={32} color={Colors.primary} style={{ marginBottom: 8 }} />
            <Text style={styles.emptyTitle}>Belum Ada Transaksi</Text>
            <Text style={styles.emptySubtitle}>
              Isi saldo atau transfer ke temanmu sekarang untuk memulai.
            </Text>
          </Card>
        ) : (
          <View style={styles.txList}>
            {transactions.slice(0, 5).map((tx) => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                currentUserId={user?.id}
                onPress={handleTransactionPress}
              />
            ))}
          </View>
        )}
      </ScrollView>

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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Typography.spacing.md,
  },
  profileSnippet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: Colors.primaryLight,
  },
  avatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primary,
  },
  greetingText: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  phoneText: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: Typography.borderRadius.full,
  },
  modeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  modeText: {
    fontSize: 10,
    fontWeight: Typography.fontWeights.bold,
  },
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...Typography.shadows.sm,
  },
  unreadBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: Colors.danger,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  unreadText: {
    fontSize: 10,
    fontWeight: Typography.fontWeights.bold,
    color: '#FFFFFF',
  },
  flowCard: {
    marginVertical: Typography.spacing.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  flowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flowItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  flowDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.border,
    marginHorizontal: 8,
  },
  flowIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowLabel: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
  },
  flowValueIn: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.successDark,
  },
  flowValueOut: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.dangerDark,
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primarySoft,
    borderColor: '#BFDBFE',
    borderWidth: 1,
    marginVertical: Typography.spacing.sm,
    gap: 12,
  },
  bannerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...Typography.shadows.sm,
  },
  bannerContent: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primaryDark,
  },
  bannerSubtitle: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  txHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Typography.spacing.md,
    marginBottom: Typography.spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.primary,
  },
  txList: {
    gap: 2,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Typography.spacing.xl,
    marginVertical: Typography.spacing.sm,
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
