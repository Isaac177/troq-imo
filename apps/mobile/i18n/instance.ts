import { createI18n, type Language } from '@mungini/i18n';

const detectLanguage = (): Language => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase().startsWith('fr') ? 'fr' : 'en';
  } catch {
    return 'en';
  }
};

export const i18n = createI18n(detectLanguage());
