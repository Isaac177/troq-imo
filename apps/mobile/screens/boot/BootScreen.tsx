import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from '@mungini/i18n';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { styles } from './BootScreen.styles';

export default function BootScreen() {
  const { t } = useTranslation('common');
  const colors = useThemeColors();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <ActivityIndicator color={colors.primary} />
        <Text style={[styles.label, { color: colors.mutedForeground }]}>{t('loading')}</Text>
      </View>
    </SafeAreaView>
  );
}
