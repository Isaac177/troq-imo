import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nextProvider } from '@mungini/i18n';
import SessionGate from '@/components/session/SessionGate';
import { i18n } from '@/i18n/instance';
import { useAppFonts } from '@/hooks/theme/useAppFonts';

export default function App() {
  const fontsReady = useAppFonts();

  if (!fontsReady) return null;

  return (
    <I18nextProvider i18n={i18n}>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <SessionGate />
      </SafeAreaProvider>
    </I18nextProvider>
  );
}
