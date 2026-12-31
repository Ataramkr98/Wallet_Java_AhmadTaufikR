import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { Delete, Fingerprint } from 'lucide-react-native';

export interface PinPadProps {
  title?: string;
  subtitle?: string;
  pinLength?: number;
  onComplete: (pin: string) => void;
  error?: string | null;
  onBiometricPress?: () => void;
  disabled?: boolean;
}

export const PinPad: React.FC<PinPadProps> = ({
  title = 'Masukkan PIN PayWave',
  subtitle = 'Masukkan 6 digit PIN keamanan transaksi kamu',
  pinLength = 6,
  onComplete,
  error,
  onBiometricPress,
  disabled = false,
}) => {
  const [pin, setPin] = useState<string>('');
  const shakeAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (error) {
      // Trigger shake animation
      Animated.sequence([
        Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(shakeAnimation, { toValue: -10, duration: 50, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(shakeAnimation, { toValue: 0, duration: 50, useNativeDriver: Platform.OS !== 'web' }),
      ]).start(() => {
        setPin(''); // Reset PIN on error
      });
    }
  }, [error, shakeAnimation]);

  const handleKeyPress = (num: string) => {
    if (disabled || pin.length >= pinLength) return;
    const nextPin = pin + num;
    setPin(nextPin);

    if (nextPin.length === pinLength) {
      onComplete(nextPin);
    }
  };

  const handleDelete = () => {
    if (disabled || pin.length === 0) return;
    setPin(pin.slice(0, -1));
  };

  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

      {/* Pin Dots */}
      <Animated.View
        style={[
          styles.dotsContainer,
          { transform: [{ translateX: shakeAnimation }] },
        ]}
      >
        {Array.from({ length: pinLength }).map((_, index) => {
          const isFilled = index < pin.length;
          return (
            <View
              key={index}
              style={[
                styles.dot,
                isFilled ? styles.dotFilled : styles.dotEmpty,
                error ? styles.dotError : null,
              ]}
            />
          );
        })}
      </Animated.View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {/* Keypad */}
      <View style={styles.keypad}>
        {[
          ['1', '2', '3'],
          ['4', '5', '6'],
          ['7', '8', '9'],
        ].map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.keyButton}
                activeOpacity={0.6}
                accessibilityRole="button"
                accessibilityLabel={`Angka ${item}`}
                accessibilityState={{ disabled }}
                disabled={disabled}
                onPress={() => handleKeyPress(item)}
              >
                <Text style={styles.keyText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        {/* Bottom row: Biometric, 0, Backspace */}
        <View style={styles.row}>
          {onBiometricPress ? (
            <TouchableOpacity
              style={styles.keyButtonSpecial}
              activeOpacity={0.6}
              accessibilityRole="button"
              accessibilityLabel="Verifikasi biometrik"
              accessibilityState={{ disabled }}
              disabled={disabled}
              onPress={onBiometricPress}
            >
              <Fingerprint size={28} color={Colors.primary} />
            </TouchableOpacity>
          ) : (
            <View style={styles.keyButtonEmpty} />
          )}

          <TouchableOpacity
            style={styles.keyButton}
            activeOpacity={0.6}
            accessibilityRole="button"
            accessibilityLabel="Angka 0"
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={() => handleKeyPress('0')}
          >
            <Text style={styles.keyText}>0</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.keyButtonSpecial}
            activeOpacity={0.6}
            accessibilityRole="button"
            accessibilityLabel="Hapus digit terakhir"
            accessibilityState={{ disabled: disabled || pin.length === 0 }}
            disabled={disabled || pin.length === 0}
            onPress={handleDelete}
          >
            <Delete
              size={24}
              color={pin.length > 0 ? Colors.textPrimary : Colors.textMuted}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Typography.spacing.lg,
    width: '100%',
  },
  title: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Typography.spacing.xs,
  },
  subtitle: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Typography.spacing.xl,
    paddingHorizontal: Typography.spacing.lg,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Typography.spacing.xl,
    gap: 16,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  dotEmpty: {
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: 'transparent',
  },
  dotFilled: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    transform: [{ scale: 1.15 }],
  },
  dotError: {
    backgroundColor: Colors.danger,
    borderColor: Colors.danger,
  },
  errorText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.danger,
    fontWeight: Typography.fontWeights.medium,
    marginBottom: Typography.spacing.md,
  },
  keypad: {
    width: '100%',
    maxWidth: 320,
    marginTop: Typography.spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  keyButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...Typography.shadows.sm,
  },
  keyButtonSpecial: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyButtonEmpty: {
    width: 72,
    height: 72,
  },
  keyText: {
    fontSize: Typography.fontSizes['2xl'],
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
});
