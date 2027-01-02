import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useWalletStore } from '../../src/store/walletStore';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Card } from '../../src/components/common/Card';
import { formatRelativeTime } from '../../src/utils/format';
import {
  ArrowLeft,
  CheckCheck,
  ArrowDownLeft,
  ArrowUpRight,
  PlusCircle,
  ShieldAlert,
  BellOff,
} from 'lucide-react-native';
import { NotificationItem } from '../../src/types/api';

export default function NotificationsModal() {
  const router = useRouter();
  const {
    notifications,
    notificationState,
    unreadCount,
    loadNotifications,
    markAllNotificationsAsRead,
  } = useWalletStore();

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    await markAllNotificationsAsRead();
  };

  const getNotifIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'TRANSFER_RECEIVED':
        return (
          <View style={[styles.iconBox, { backgroundColor: Colors.transferInBg }]}>
            <ArrowDownLeft size={20} color={Colors.success} />
          </View>
        );
      case 'TRANSFER_SENT':
        return (
          <View style={[styles.iconBox, { backgroundColor: Colors.transferOutBg }]}>
            <ArrowUpRight size={20} color={Colors.danger} />
          </View>
        );
      case 'TOPUP_SUCCESS':
        return (
          <View style={[styles.iconBox, { backgroundColor: Colors.topupBg }]}>
            <PlusCircle size={20} color={Colors.primary} />
          </View>
        );
      default:
        return (
          <View style={[styles.iconBox, { backgroundColor: Colors.warningLight }]}>
            <ShieldAlert size={20} color={Colors.warning} />
          </View>
        );
    }
  };

  return (
    <View style={styles.screenContainer}>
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
        <Text style={styles.headerTitle}>Pemberitahuan</Text>
        <TouchableOpacity
          style={styles.markReadBtn}
          accessibilityRole="button"
          disabled={!unreadCount || notificationState === 'loading' || notificationState === 'saving'}
          onPress={handleMarkAllRead}
          activeOpacity={0.7}
        >
          <CheckCheck size={18} color={Colors.primary} />
          <Text style={styles.markReadText}>{notificationState === 'saving' ? 'Menyimpan…' : 'Baca Semua'}</Text>
        </TouchableOpacity>
      </View>

      {notificationState === 'saveError' && (
        <Text accessibilityRole="alert" style={styles.emptySubtitle}>Perubahan gagal disimpan. Ketuk Baca Semua untuk mencoba lagi.</Text>
      )}
      <FlatList
        data={notificationState === 'loading' ? [] : notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Card
            variant={item.read ? 'flat' : 'elevated'}
            style={[styles.notifCard, !item.read && styles.notifCardUnread]}
          >
            <View style={styles.cardRow}>
              {getNotifIcon(item.type)}
              <View style={styles.cardContent}>
                <View style={styles.cardTop}>
                  <Text style={styles.notifTitle}>{item.title}</Text>
                  <Text style={styles.notifTime}>{formatRelativeTime(item.timestamp)}</Text>
                </View>
                <Text style={styles.notifMessage}>{item.message}</Text>
              </View>
            </View>
          </Card>
        )}
        ListEmptyComponent={notificationState === 'loading' ? (
          <Text accessibilityLiveRegion="polite" style={styles.emptySubtitle}>Memuat pemberitahuan…</Text>
        ) : notificationState === 'error' ? (
          <View style={styles.emptyContainer}>
            <Text accessibilityRole="alert" style={styles.emptyTitle}>Gagal memuat pemberitahuan</Text>
            <TouchableOpacity accessibilityRole="button" style={styles.markReadBtn} onPress={loadNotifications}>
              <Text style={styles.markReadText}>Coba lagi</Text>
            </TouchableOpacity>
          </View>
        ) :
          <View style={styles.emptyContainer}>
            <BellOff size={44} color={Colors.textTertiary} style={{ marginBottom: 12 }} />
            <Text style={styles.emptyTitle}>Belum Ada Pemberitahuan</Text>
            <Text style={styles.emptySubtitle}>
              Semua info mutasi saldo dan aktivitas penting akan muncul di sini.
            </Text>
          </View>
        }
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Typography.spacing.base,
    marginBottom: Typography.spacing.md,
    maxWidth: 540,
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
  },
  headerTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  markReadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 6,
  },
  markReadText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.primary,
  },
  listContent: {
    paddingHorizontal: Typography.spacing.base,
    paddingBottom: 32,
    maxWidth: 540,
    width: '100%',
    alignSelf: 'center',
    gap: 8,
  },
  notifCard: {
    padding: Typography.spacing.md,
  },
  notifCardUnread: {
    borderColor: '#BFDBFE',
    backgroundColor: Colors.primarySoft,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  notifTitle: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  notifTime: {
    fontSize: 10,
    color: Colors.textSecondary,
  },
  notifMessage: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 40,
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
