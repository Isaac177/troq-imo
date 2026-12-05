import { createI18n } from '@mungini/i18n';
import { readStoredLanguage } from '@/utils/language/storedLanguage';

const stored = readStoredLanguage();

export const i18n = createI18n(stored === 'en' ? 'en' : 'fr');
