import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { formatCurrency } from '../../utils/format';
import {
  Eye,
  EyeOff,
  PlusCircle,
  ArrowUpRight,
  QrCode,
  History,
  FlaskConical,
} from 'lucide-react-native';
import { Skeleton } from '../common/Skeleton';

export interface BalanceCardProps {
  balance: number | undefined;
  isLoading?: boolean;
  onTopup?: () => void;
  onTransfer?: () => void;
  onReceive?: () => void;
  onHistory?: () => void;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({
  balance,
  isLoading = false,
  onTopup,
  onTransfer,
  onReceive,
  onHistory,
}) => {
  const [showBalance, setShowBalance] = useState(true);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardGradient}
      >
        {/* Card Top Row: PayWave Brand & Tier Badge */}
        <View style={styles.topRow}>
          <View style={styles.brandGroup}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoLetter}>P</Text>
            </View>
            <Text style={styles.brandTitle}>PayWave</Text>
          </View>

          <View style={styles.tierBadge}>
            <FlaskConical size={13} color="#FFFFFF" />
            <Text style={styles.tierBadgeText}>Demo</Text>
          </View>
        </View>

        {/* Card Middle: Available Balance */}
        <View style={styles.balanceSection}>
          <View style={styles.balanceLabelRow}>
            <Text style={styles.balanceLabel}>Saldo Aktif</Text>
            <TouchableOpacity
              onPress={() => setShowBalance(!showBalance)}
              accessibilityRole="button"
              accessibilityLabel={showBalance ? 'Sembunyikan saldo' : 'Tampilkan saldo'}
              style={styles.eyeToggle}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              {showBalance ? (
                <Eye size={16} color="rgba(255, 255, 255, 0.85)" />
              ) : (
                <EyeOff size={16} color="rgba(255, 255, 255, 0.85)" />
              )}
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <Skeleton
              width={180}
              height={36}
              borderRadius={8}
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.25)', marginTop: 4 }}
            />
          ) : (
            <Text style={styles.balanceValue}>
              {!showBalance ? 'Rp ••••••••' : balance == null ? 'Saldo tidak tersedia' : formatCurrency(balance)}
            </Text>
          )}
        </View>

        {/* Card Bottom: Quick Actions Bar */}
        <View style={styles.actionsBar}>
          <TouchableOpacity
            style={styles.actionBtn}
            accessibilityRole="button"
            onPress={onTopup}
            activeOpacity={0.75}
          >
            <View style={styles.actionIconCircle}>
              <PlusCircle size={20} color={Colors.primary} />
            </View>
            <Text style={styles.actionLabel}>Isi Saldo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            accessibilityRole="button"
            onPress={onTransfer}
            activeOpacity={0.75}
          >
            <View style={styles.actionIconCircle}>
              <ArrowUpRight size={20} color={Colors.primary} />
            </View>
            <Text style={styles.actionLabel}>Transfer</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            accessibilityRole="button"
            onPress={onReceive}
            activeOpacity={0.75}
          >
            <View style={styles.actionIconCircle}>
              <QrCode size={20} color={Colors.primary} />
            </View>
            <Text style={styles.actionLabel}>Minta / QR</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            accessibilityRole="button"
            onPress={onHistory}
            activeOpacity={0.75}
          >
            <View style={styles.actionIconCircle}>
              <History size={20} color={Colors.primary} />
            </View>
            <Text style={styles.actionLabel}>Riwayat</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: Typography.spacing.sm,
    ...Typography.shadows.md,
  },
  cardGradient: {
    borderRadius: Typography.borderRadius['2xl'],
    padding: Typography.spacing.lg,
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Typography.spacing.md,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: {
    fontSize: Typography.fontSizes.md,
    fontWeight: Typography.fontWeights.heavy,
    color: Colors.primary,
  },
  brandTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: Typography.borderRadius.full,
  },
  tierBadgeText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: '#FFFFFF',
  },
  balanceSection: {
    marginVertical: Typography.spacing.sm,
  },
  balanceLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  balanceLabel: {
    fontSize: Typography.fontSizes.sm,
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: Typography.fontWeights.medium,
  },
  eyeToggle: {
    padding: 2,
  },
  balanceValue: {
    fontSize: Typography.fontSizes['3xl'],
    fontWeight: Typography.fontWeights.heavy,
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  actionsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: Typography.borderRadius.xl,
    paddingVertical: Typography.spacing.md,
    paddingHorizontal: Typography.spacing.base,
    marginTop: Typography.spacing.md,
  },
  actionBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    flex: 1,
  },
  actionIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...Typography.shadows.sm,
  },
  actionLabel: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: '#FFFFFF',
  },
});
