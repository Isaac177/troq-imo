import { Appearance, useColorScheme } from 'react-native';
import { useTranslation } from '@mungini/i18n';
import { writeThemePreference } from '@/storage/themePreference';

export const useThemeToggle = () => {
  const { t } = useTranslation('common');
  const dark = useColorScheme() === 'dark';

  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    Appearance.setColorScheme(next);
    writeThemePreference(next);
  };

  return { dark, toggle, label: dark ? t('switchToLight') : t('switchToDark') };
};
