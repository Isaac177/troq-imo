import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useNativeTheme } from '@mungini/ui-native';
import { useCities } from '@/hooks/cities/useCities';
import { useThemeToggle } from '@/hooks/theme/useThemeToggle';
import { updateProfile } from '@/services/account/account.api';

export const useAccountPreferences = () => {
  const { client, city, setCity, session, reload } = useSession();
  const { t, i18n } = useTranslation('mobile');
  const { t: tCommon } = useTranslation('common');
  const { cities } = useCities(client);
  const theme = useThemeToggle();
  const colors = useNativeTheme();
  const [cityOpen, setCityOpen] = useState(false);
  const [pendingWhatsapp, setPendingWhatsapp] = useState<boolean | null>(null);
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const whatsappNotifications = pendingWhatsapp ?? session?.user.whatsappNotifications ?? true;

  const changeWhatsapp = async (value: boolean) => {
    setPendingWhatsapp(value);
    try {
      await updateProfile(client, { whatsappNotifications: value });
      await reload();
    } catch {
      return;
    } finally {
      setPendingWhatsapp(null);
    }
  };

  const changeLanguage = async (value: string) => {
    await i18n.changeLanguage(value);
    if (!session?.user) return;
    try {
      await updateProfile(client, { preferredLanguage: value });
      await reload();
    } catch {
      return;
    }
  };

  return {
    language,
    languageItems: [
      { value: 'en', label: t('account.languageEnglish') },
      { value: 'fr', label: t('account.languageFrench') },
    ],
    changeLanguage: (value: string) => void changeLanguage(value),
    signedIn: Boolean(session?.user),
    whatsappNotifications,
    changeWhatsapp: (value: boolean) => void changeWhatsapp(value),
    whatsappTrack: { true: colors.primary, false: colors.border },
    themeValue: theme.dark ? t('account.themeDark') : t('account.themeLight'),
    toggleTheme: theme.toggle,
    city,
    cityName: cities.find((item) => item.code === city)?.name ?? '',
    cityOptions: cities.map((item) => ({ value: item.code, label: item.name })),
    cityOpen,
    openCity: () => setCityOpen(true),
    closeCity: () => setCityOpen(false),
    pickCity: (value: string) => {
      setCityOpen(false);
      void setCity(value);
    },
    labels: {
      preferences: t('account.preferences'),
      language: t('account.language'),
      appearance: t('account.appearance'),
      whatsappNotifications: t('account.whatsappNotifications'),
      city: t('account.city'),
      chooseCity: t('account.city'),
      close: tCommon('close'),
    },
  };
};
