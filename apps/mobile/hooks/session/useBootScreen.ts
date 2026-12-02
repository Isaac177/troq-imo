import { useTranslation } from '@mungini/i18n';
import { useThemeColors } from '@/hooks/theme/useThemeColors';

export const useBootScreen = () => {
  const { t } = useTranslation('common');
  const colors = useThemeColors();

  return {
    label: t('loading'),
    spinnerColor: colors.primary,
    labelColor: colors.mutedForeground,
  };
};
