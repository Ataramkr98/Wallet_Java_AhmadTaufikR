import { View, Text, StyleSheet } from 'react-native';
import { Link } from 'expo-router';
import { Colors } from '../src/theme/colors';
import { Typography } from '../src/theme/typography';
import { Card } from '../src/components/common/Card';
import { Button } from '../src/components/common/Button';
import { FileQuestion } from 'lucide-react-native';

export default function NotFoundScreen() {
  return (
    <View style={styles.container}>
      <Card variant="flat" style={styles.card}>
        <FileQuestion size={40} color={Colors.primary} />
        <Text style={styles.title}>Halaman tidak ditemukan</Text>
        <Text style={styles.subtitle}>Tautan yang kamu buka tidak tersedia atau sudah dipindahkan.</Text>
        <Link href="/(tabs)/home" asChild>
          <Button title="Kembali ke Beranda" />
        </Link>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 420, alignItems: 'center', gap: 8, padding: 24 },
  title: { fontSize: Typography.fontSizes.lg, fontWeight: Typography.fontWeights.bold, color: Colors.textPrimary },
  subtitle: { fontSize: Typography.fontSizes.sm, color: Colors.textSecondary, textAlign: 'center', marginBottom: 12 },
});
