import { useRouter } from 'next/navigation';
import { useTranslation } from '@mungini/i18n';

export const useAccountPreferences = () => {
  const { i18n } = useTranslation();
  const router = useRouter();
  const common = i18n.getFixedT(i18n.language, 'common') as unknown as (key: string) => string;

  return {
    changeLanguage: (language: string) => {
      void i18n.changeLanguage(language);
      document.documentElement.lang = language;
      document.cookie = `mungini-language=${language}; path=/; max-age=31536000; samesite=lax`;
      router.refresh();
    },
    labels: { light: common('switchToLight'), dark: common('switchToDark') },
  };
};
