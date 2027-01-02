import * as Clipboard from 'expo-clipboard';
import { Platform, Share } from 'react-native';
import { useToast } from '../components/feedback/Toast';

export function useShareActions() {
  const { showSuccess, showError } = useToast();

  const copy = async (text: string, confirmation: string) => {
    try {
      if (text && await Clipboard.setStringAsync(text)) {
        showSuccess(confirmation);
        return;
      }
    } catch {
      // Browsers can block clipboard access even on HTTPS.
    }
    showError('Gagal menyalin. Izinkan akses papan klip lalu coba lagi.');
  };

  const share = async (message: string) => {
    try {
      if (Platform.OS !== 'web') {
        await Share.share({ message });
      } else if (navigator.share) {
        await navigator.share({ text: message });
      } else {
        await copy(message, 'Teks disalin. Tempel di aplikasi pesan untuk membagikannya.');
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      showError('Gagal membuka menu berbagi. Coba lagi.');
    }
  };

  return { copy, share };
}
