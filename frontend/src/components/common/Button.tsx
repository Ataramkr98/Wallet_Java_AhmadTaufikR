import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
  View,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  iconLeft,
  iconRight,
  style,
  textStyle,
  ...props
}) => {
  const getContainerStyle = (): ViewStyle => {
    const base: ViewStyle = { ...styles.base };

    // Size
    if (size === 'sm') {
      base.paddingVertical = 8;
      base.paddingHorizontal = 12;
      base.borderRadius = Typography.borderRadius.md;
    } else if (size === 'lg') {
      base.paddingVertical = 16;
      base.paddingHorizontal = 24;
      base.borderRadius = Typography.borderRadius.xl;
    } else {
      base.paddingVertical = 12;
      base.paddingHorizontal = 18;
      base.borderRadius = Typography.borderRadius.lg;
    }

    // Variant
    switch (variant) {
      case 'primary':
        base.backgroundColor = Colors.primary;
        break;
      case 'secondary':
        base.backgroundColor = Colors.primaryLight;
        break;
      case 'outline':
        base.backgroundColor = 'transparent';
        base.borderWidth = 1.5;
        base.borderColor = Colors.border;
        break;
      case 'ghost':
        base.backgroundColor = 'transparent';
        break;
      case 'danger':
        base.backgroundColor = Colors.danger;
        break;
      case 'success':
        base.backgroundColor = Colors.success;
        break;
    }

    if (disabled || loading) {
      base.opacity = 0.55;
    }

    return base;
  };

  const getTextStyle = (): TextStyle => {
    const base: TextStyle = { ...styles.baseText };

    // Size
    if (size === 'sm') {
      base.fontSize = Typography.fontSizes.sm;
    } else if (size === 'lg') {
      base.fontSize = Typography.fontSizes.md;
      base.fontWeight = Typography.fontWeights.bold;
    } else {
      base.fontSize = Typography.fontSizes.base;
      base.fontWeight = Typography.fontWeights.semibold;
    }

    // Variant text color
    switch (variant) {
      case 'primary':
      case 'danger':
      case 'success':
        base.color = Colors.textInverse;
        break;
      case 'secondary':
        base.color = Colors.primary;
        break;
      case 'outline':
        base.color = Colors.textPrimary;
        break;
      case 'ghost':
        base.color = Colors.textSecondary;
        break;
    }

    return base;
  };

  const getSpinnerColor = () => {
    if (variant === 'primary' || variant === 'danger' || variant === 'success') {
      return Colors.textInverse;
    }
    return Colors.primary;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      style={[getContainerStyle(), style]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color={getSpinnerColor()} />
      ) : (
        <View style={styles.contentRow}>
          {iconLeft && <View style={styles.iconLeft}>{iconLeft}</View>}
          <Text style={[getTextStyle(), textStyle]}>{title}</Text>
          {iconRight && <View style={styles.iconRight}>{iconRight}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  baseText: {
    textAlign: 'center',
    fontWeight: Typography.fontWeights.semibold,
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});
