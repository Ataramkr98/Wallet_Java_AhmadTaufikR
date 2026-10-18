import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { formatPhone } from '../../utils/format';

export interface ContactItem {
  fullName: string;
  phone: string;
  avatarUrl?: string;
}

export interface ContactPickerProps {
  contacts: ContactItem[];
  selectedPhone?: string;
  onSelect: (contact: ContactItem) => void;
}

export const ContactPicker: React.FC<ContactPickerProps> = ({
  contacts,
  selectedPhone,
  onSelect,
}) => {
  if (contacts.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.sectionLabel}>Kontak Cepat</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollList}
      >
        {contacts.map((c) => {
          const isSelected = selectedPhone === c.phone;
          const initials = c.fullName
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();

          return (
            <TouchableOpacity
              key={c.phone}
              style={[styles.contactCard, isSelected && styles.contactCardSelected]}
              onPress={() => onSelect(c)}
              activeOpacity={0.7}
            >
              {c.avatarUrl ? (
                <Image source={{ uri: c.avatarUrl }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarInitials}>{initials}</Text>
                </View>
              )}
              <Text style={styles.contactName} numberOfLines={1}>
                {c.fullName.split(' ')[0]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: Typography.spacing.sm,
  },
  sectionLabel: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textSecondary,
    marginBottom: Typography.spacing.sm,
  },
  scrollList: {
    paddingRight: Typography.spacing.base,
    gap: 12,
  },
  contactCard: {
    alignItems: 'center',
    width: 68,
    paddingVertical: 6,
    borderRadius: Typography.borderRadius.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  contactCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySoft,
  },
  avatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginBottom: 6,
  },
  avatarFallback: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  avatarInitials: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primary,
  },
  contactName: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.medium,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
});
