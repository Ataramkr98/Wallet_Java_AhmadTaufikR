import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Switch,
  Platform,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/authStore';
import { useWalletStore } from '../../src/store/walletStore';
import { useToast } from '../../src/components/feedback/Toast';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Card } from '../../src/components/common/Card';
import { Button } from '../../src/components/common/Button';
import { Input } from '../../src/components/common/Input';
import { formatPhone, formatDate } from '../../src/utils/format';
import {
  Lock,
  KeyRound,
  Fingerprint,
  Server,
  RotateCcw,
  HelpCircle,
  FileText,
  LogOut,
  ChevronRight,
  Edit3,
  X,
  FlaskConical,
} from 'lucide-react-native';

const AVATAR_OPTIONS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateProfile, changePin, isLoading } = useAuthStore();
  const {
    isMockMode,
    baseUrl,
    toggleMockMode,
    setBaseUrl,
    resetMockData,
  } = useWalletStore();
  const { showSuccess, showError } = useToast();

  const [biometricsEnabled, setBiometricsEnabled] = useState(true);

  // Modals
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editName, setEditName] = useState(user?.fullName || '');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatarUrl || AVATAR_OPTIONS[0]);

  const [showChangePin, setShowChangePin] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const [showServerConfig, setShowServerConfig] = useState(false);
  const [customUrl, setCustomUrl] = useState(baseUrl);

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleUpdateProfile = async () => {
    if (!editName.trim()) {
      showError('Nama lengkap tidak boleh kosong');
      return;
    }
    try {
      await updateProfile({
        fullName: editName.trim(),
        avatarUrl: selectedAvatar,
      });
      setShowEditProfile(false);
      showSuccess('Profil berhasil diperbarui!');
    } catch (err: any) {
      showError(err.message || 'Gagal memperbarui profil');
    }
  };

  const handleChangePin = async () => {
    if (currentPin.length !== 6) {
      showError('PIN saat ini harus 6 digit');
      return;
    }
    if (newPin.length !== 6) {
      showError('PIN baru harus 6 digit');
      return;
    }
    if (newPin !== confirmPin) {
      showError('Konfirmasi PIN baru tidak sesuai');
      return;
    }
    try {
      await changePin({
        currentPin,
        newPin,
      });
      setShowChangePin(false);
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      showSuccess('PIN keamanan transaksi berhasil diubah!');
    } catch (err: any) {
      showError(err.message || 'Gagal mengganti PIN');
    }
  };

  const handleSaveServerConfig = async () => {
    await setBaseUrl(customUrl);
    setShowServerConfig(false);
    showSuccess('URL Server Backend berhasil disimpan!');
  };

  const handleResetData = async () => {
    await resetMockData();
    showSuccess('Database mock berhasil di-reset ke nilai awal!');
  };

  const handleLogout = async () => {
    setShowLogoutModal(false);
    await logout();
    showSuccess('Anda telah keluar dari PayWave.');
    router.replace('/(auth)/login');
  };

  return (
    <View style={styles.screenContainer}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Profil & Pengaturan</Text>
        </View>

        {/* User Card */}
        <Card variant="elevated" style={styles.userCard}>
          <View style={styles.userRow}>
            {user?.avatarUrl ? (
              <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitials}>
                  {user?.fullName?.charAt(0) || 'U'}
                </Text>
              </View>
            )}
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.fullName || 'Pengguna PayWave'}</Text>
              <Text style={styles.userPhone}>{formatPhone(user?.phone)}</Text>
              <View style={styles.verifiedBadge}>
                <FlaskConical size={12} color={Colors.successDark} />
                <Text style={styles.verifiedText}>{isMockMode ? 'Mock Mode' : 'Live API'}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => {
                setEditName(user?.fullName || '');
                setSelectedAvatar(user?.avatarUrl || AVATAR_OPTIONS[0]);
                setShowEditProfile(true);
              }}
            >
              <Edit3 size={18} color={Colors.primary} />
            </TouchableOpacity>
          </View>
        </Card>

        {/* Security Section */}
        <Text style={styles.sectionTitle}>Keamanan Akun</Text>
        <Card variant="elevated" style={styles.menuCard}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => setShowChangePin(true)}
            activeOpacity={0.7}
          >
            <View style={styles.menuIconCircle}>
              <KeyRound size={18} color={Colors.primary} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuLabel}>Ubah PIN Transaksi</Text>
              <Text style={styles.menuSub}>Ganti 6-digit PIN keamanan transaksi</Text>
            </View>
            <ChevronRight size={18} color={Colors.textTertiary} />
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          <View style={styles.menuItem}>
            <View style={styles.menuIconCircle}>
              <Fingerprint size={18} color={Colors.primary} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuLabel}>Biometrik (Sidik Jari / Face ID)</Text>
              <Text style={styles.menuSub}>Login & otorisasi lebih cepat</Text>
            </View>
            <Switch
              value={biometricsEnabled}
              onValueChange={setBiometricsEnabled}
              trackColor={{ false: Colors.border, true: Colors.primary }}
            />
          </View>
        </Card>

        {/* Developer & API Settings */}
        <Text style={styles.sectionTitle}>Pengaturan Server & Mode</Text>
        <Card variant="elevated" style={styles.menuCard}>
          <View style={styles.menuItem}>
            <View style={styles.menuIconCircle}>
              <FlaskConical size={18} color={isMockMode ? '#D97706' : Colors.primary} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuLabel}>Mode Simulasi (Mock Offline)</Text>
              <Text style={styles.menuSub}>
                {isMockMode ? 'Aktif (Berjalan tanpa backend lokal)' : 'Nonaktif (Tersambung ke Spring Boot)'}
              </Text>
            </View>
            <Switch
              value={isMockMode}
              onValueChange={toggleMockMode}
              trackColor={{ false: Colors.border, true: Colors.primary }}
            />
          </View>

          <View style={styles.menuDivider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              setCustomUrl(baseUrl);
              setShowServerConfig(true);
            }}
            activeOpacity={0.7}
          >
            <View style={styles.menuIconCircle}>
              <Server size={18} color={Colors.primary} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuLabel}>Konfigurasi REST API URL</Text>
              <Text style={styles.menuSub} numberOfLines={1}>{baseUrl}</Text>
            </View>
            <ChevronRight size={18} color={Colors.textTertiary} />
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={handleResetData}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: Colors.warningLight }]}>
              <RotateCcw size={18} color={Colors.warning} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuLabel}>Reset Data Simulasi</Text>
              <Text style={styles.menuSub}>Kembalikan saldo & transaksi awal</Text>
            </View>
          </TouchableOpacity>
        </Card>

        {/* Info & App Version */}
        <Text style={styles.sectionTitle}>Tentang Aplikasi</Text>
        <Card variant="elevated" style={styles.menuCard}>
          <View style={styles.menuItem}>
            <View style={styles.menuIconCircle}>
              <HelpCircle size={18} color={Colors.primary} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuLabel}>Pusat Bantuan & FAQ</Text>
              <Text style={styles.menuSub}>Solusi pertanyaan seputar PayWave</Text>
            </View>
            <ChevronRight size={18} color={Colors.textTertiary} />
          </View>

          <View style={styles.menuDivider} />

          <View style={styles.menuItem}>
            <View style={styles.menuIconCircle}>
              <FileText size={18} color={Colors.primary} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuLabel}>Versi PayWave</Text>
              <Text style={styles.menuSub}>v1.0.0 (MVP Portfolio Edition)</Text>
            </View>
          </View>
        </Card>

        {/* Logout Button */}
        <Button
          title="Keluar dari Akun"
          variant="danger"
          size="lg"
          iconLeft={<LogOut size={18} color="#FFFFFF" />}
          onPress={() => setShowLogoutModal(true)}
          style={{ marginVertical: Typography.spacing.xl }}
        />
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={showEditProfile}
        transparent
        animationType="fade"
        onRequestClose={() => setShowEditProfile(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ubah Profil</Text>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Tutup edit profil" onPress={() => setShowEditProfile(false)}>
                <X size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.avatarSelectLabel}>Pilih Avatar</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.avatarPickerRow}>
              {AVATAR_OPTIONS.map((uri, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.avatarOption,
                    selectedAvatar === uri && styles.avatarOptionSelected,
                  ]}
                  onPress={() => setSelectedAvatar(uri)}
                >
                  <Image source={{ uri }} style={styles.avatarOptionImg} />
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Input
              label="Nama Lengkap"
              value={editName}
              onChangeText={setEditName}
              placeholder="Nama lengkap Anda"
            />

            <Button
              title="Simpan Perubahan"
              variant="primary"
              loading={isLoading}
              onPress={handleUpdateProfile}
              style={{ marginTop: 8 }}
            />
          </View>
        </View>
      </Modal>

      {/* Change PIN Modal */}
      <Modal
        visible={showChangePin}
        transparent
        animationType="fade"
        onRequestClose={() => setShowChangePin(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ganti PIN Transaksi</Text>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Tutup ubah PIN" onPress={() => setShowChangePin(false)}>
                <X size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Input
              label="PIN Saat Ini (6 Digit)"
              value={currentPin}
              onChangeText={(t) => setCurrentPin(t.replace(/\D/g, '').slice(0, 6))}
              keyboardType="number-pad"
              maxLength={6}
              isPassword
              placeholder="••••••"
            />

            <Input
              label="PIN Baru (6 Digit)"
              value={newPin}
              onChangeText={(t) => setNewPin(t.replace(/\D/g, '').slice(0, 6))}
              keyboardType="number-pad"
              maxLength={6}
              isPassword
              placeholder="••••••"
            />

            <Input
              label="Konfirmasi PIN Baru"
              value={confirmPin}
              onChangeText={(t) => setConfirmPin(t.replace(/\D/g, '').slice(0, 6))}
              keyboardType="number-pad"
              maxLength={6}
              isPassword
              placeholder="••••••"
            />

            <Button
              title="Simpan PIN Baru"
              variant="primary"
              loading={isLoading}
              onPress={handleChangePin}
              style={{ marginTop: 8 }}
            />
          </View>
        </View>
      </Modal>

      {/* Server Config Modal */}
      <Modal
        visible={showServerConfig}
        transparent
        animationType="fade"
        onRequestClose={() => setShowServerConfig(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>URL Backend Spring Boot</Text>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Tutup konfigurasi server" onPress={() => setShowServerConfig(false)}>
                <X size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Input
              label="Base API URL"
              value={customUrl}
              onChangeText={setCustomUrl}
              placeholder="http://localhost:8080/v1"
              helperText="Endpoint API REST Spring Boot lokal atau server staging"
            />

            <Button
              title="Simpan Konfigurasi"
              variant="primary"
              onPress={handleSaveServerConfig}
              style={{ marginTop: 8 }}
            />
          </View>
        </View>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.logoutTitle}>Keluar dari PayWave?</Text>
            <Text style={styles.logoutDesc}>
              Anda harus memasukkan PIN lagi saat ingin masuk kembali.
            </Text>

            <View style={styles.logoutBtnGroup}>
              <Button
                title="Batal"
                variant="outline"
                onPress={() => setShowLogoutModal(false)}
                style={{ flex: 1 }}
              />
              <Button
                title="Ya, Keluar"
                variant="danger"
                onPress={handleLogout}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 40,
    maxWidth: 540,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    marginBottom: Typography.spacing.md,
  },
  title: {
    fontSize: Typography.fontSizes['2xl'],
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  userCard: {
    padding: Typography.spacing.lg,
    marginBottom: Typography.spacing.lg,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: Colors.primaryLight,
  },
  avatarFallback: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: Typography.fontSizes['2xl'],
    fontWeight: Typography.fontWeights.bold,
    color: Colors.primary,
  },
  userInfo: {
    flex: 1,
    marginLeft: Typography.spacing.md,
  },
  userName: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  userPhone: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: Typography.borderRadius.full,
    alignSelf: 'flex-start',
    marginTop: 6,
    gap: 4,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.successDark,
  },
  editBtn: {
    padding: 8,
    borderRadius: Typography.borderRadius.full,
    backgroundColor: Colors.primarySoft,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Typography.spacing.xs,
    marginTop: Typography.spacing.sm,
  },
  menuCard: {
    padding: 0,
    marginBottom: Typography.spacing.base,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Typography.spacing.md,
  },
  menuDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  menuIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Typography.spacing.md,
  },
  menuTextCol: {
    flex: 1,
  },
  menuLabel: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textPrimary,
  },
  menuSub: {
    fontSize: Typography.fontSizes.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  modalOverlay: {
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
    padding: Typography.spacing.xl,
    ...Typography.shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Typography.spacing.md,
  },
  modalTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
  },
  avatarSelectLabel: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semibold,
    color: Colors.textSecondary,
    marginBottom: Typography.spacing.xs,
  },
  avatarPickerRow: {
    marginBottom: Typography.spacing.md,
  },
  avatarOption: {
    padding: 3,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'transparent',
    marginRight: 8,
  },
  avatarOptionSelected: {
    borderColor: Colors.primary,
  },
  avatarOptionImg: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  logoutTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: 6,
    textAlign: 'center',
  },
  logoutDesc: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Typography.spacing.lg,
  },
  logoutBtnGroup: {
    flexDirection: 'row',
    gap: 12,
  },
});
