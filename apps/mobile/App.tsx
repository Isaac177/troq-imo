import './global.css';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nextProvider } from '@mungini/i18n';
import { NativeThemeRoot } from '@mungini/ui-native';
import AppCatalogCopy from '@/components/copy/AppCatalogCopy';
import SessionGate from '@/components/session/SessionGate';
import { i18n } from '@/i18n/instance';
import { useAppFonts } from '@/hooks/theme/useAppFonts';
import { useThemeBoot } from '@/hooks/theme/useThemeBoot';

export default function App() {
  const fontsReady = useAppFonts();
  useThemeBoot();

  if (!fontsReady) return null;

  return (
    <I18nextProvider i18n={i18n}>
      <SafeAreaProvider>
        <NativeThemeRoot>
          <StatusBar style="auto" />
          <AppCatalogCopy>
            <SessionGate />
          </AppCatalogCopy>
        </NativeThemeRoot>
      </SafeAreaProvider>
    </I18nextProvider>
  );
}
