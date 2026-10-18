import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { TransactionStatus } from '../../types/api';

export interface BadgeProps {
  status?: TransactionStatus | 'CREDIT' | 'DEBIT' | 'PROMO' | 'VERIFIED';
  label?: string;
  style?: ViewStyle;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  status = 'COMPLETED',
  label,
  style,
  size = 'md',
}) => {
  const getBadgeConfig = () => {
    switch (status) {
      case 'COMPLETED':
        return {
          bg: Colors.successLight,
          color: Colors.successDark,
          text: label || 'Berhasil',
        };
      case 'PENDING':
        return {
          bg: Colors.warningLight,
          color: '#D97706',
          text: label || 'Diproses',
        };
      case 'FAILED':
        return {
          bg: Colors.dangerLight,
          color: Colors.dangerDark,
          text: label || 'Gagal',
        };
      case 'CREDIT':
        return {
          bg: Colors.transferInBg,
          color: Colors.transferInText,
          text: label || 'Masuk',
        };
      case 'DEBIT':
        return {
          bg: Colors.transferOutBg,
          color: Colors.transferOutText,
          text: label || 'Keluar',
        };
      case 'PROMO':
        return {
          bg: Colors.primaryLight,
          color: Colors.primaryDark,
          text: label || 'Promo',
        };
      case 'VERIFIED':
        return {
          bg: '#F0FDF4',
          color: '#15803D',
          text: label || 'Terverifikasi',
        };
      default:
        return {
          bg: Colors.surfaceMuted,
          color: Colors.textSecondary,
          text: label || String(status),
        };
    }
  };

  const config = getBadgeConfig();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: config.bg,
          paddingVertical: size === 'sm' ? 2 : 4,
          paddingHorizontal: size === 'sm' ? 6 : 8,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: config.color,
            fontSize: size === 'sm' ? Typography.fontSizes.xs : Typography.fontSizes.sm,
          },
        ]}
      >
        {config.text}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: Typography.borderRadius.full,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: Typography.fontWeights.semibold,
  },
});
