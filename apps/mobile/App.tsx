import './global.css';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nextProvider } from '@mungini/i18n';
import { NativeThemeRoot } from '@mungini/ui-native';
import AppPromptSheet from '@/components/app/AppPromptSheet';
import AppCatalogCopy from '@/components/copy/AppCatalogCopy';
import AppMediaUrls from '@/components/media/AppMediaUrls';
import AnimatedSplash from '@/components/splash/AnimatedSplash';
import SessionGate from '@/components/session/SessionGate';
import { i18n } from '@/i18n/instance';
import { useAppFonts } from '@/hooks/theme/useAppFonts';
import { useSessionBoot } from '@/hooks/session/useSessionBoot';
import { useThemeBoot } from '@/hooks/theme/useThemeBoot';

export default function App() {
  const fontsReady = useAppFonts();
  const sessionReady = useSessionBoot();
  useThemeBoot();
  const ready = fontsReady && sessionReady;

  return (
    <KeyboardProvider statusBarTranslucent navigationBarTranslucent preserveEdgeToEdge>
      {fontsReady ? (
        <I18nextProvider i18n={i18n}>
          <SafeAreaProvider>
            <NativeThemeRoot>
              <StatusBar style="auto" />
              <AppMediaUrls>
                <AppCatalogCopy>
                  <SessionGate ready={sessionReady} />
                  {sessionReady ? <AppPromptSheet /> : null}
                </AppCatalogCopy>
              </AppMediaUrls>
            </NativeThemeRoot>
          </SafeAreaProvider>
        </I18nextProvider>
      ) : null}
      <AnimatedSplash ready={ready} />
    </KeyboardProvider>
  );
}
