import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { resources, type Language } from './resources';
import './typing';

export const defaultLanguage: Language = 'fr';
const fallbackLanguage: Language = 'en';

export const createI18n = (language: Language = defaultLanguage) => {
  const instance = createInstance();
  instance.use(initReactI18next).init({
    resources,
    lng: language,
    fallbackLng: fallbackLanguage,
    defaultNS: 'common',
    ns: Object.keys(resources[fallbackLanguage]),
    interpolation: { escapeValue: false },
    initAsync: false,
  });
  return instance;
};
