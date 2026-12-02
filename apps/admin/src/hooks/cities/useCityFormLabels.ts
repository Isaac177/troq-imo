import { useTranslation } from '@mungini/i18n';
import { CITY_COUNTRIES, CITY_TIMEZONES } from '@/types/cities/cities';

export const useCityFormLabels = (isEdit: boolean) => {
  const { t, i18n } = useTranslation('adminCities');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const f = (key: string) => translate(`form.${key}`);
  const countries = new Intl.DisplayNames([i18n.language], { type: 'region' });
  const languages = new Intl.DisplayNames([i18n.language], { type: 'language' });
  return {
    f,
    title: f(isEdit ? 'editTitle' : 'createTitle'),
    description: f(isEdit ? 'editDescription' : 'createDescription'),
    codeHelp: f(isEdit ? 'codeLocked' : 'codeHelp'),
    countryOptions: CITY_COUNTRIES.map((code) => ({ value: code, label: countries.of(code) ?? code })),
    timezoneOptions: CITY_TIMEZONES.map((zone) => ({ value: zone, label: translate(`timezones.${zone.split('/')[1]}`) })),
    languageOption: (code: string) => ({ value: code, label: languages.of(code) ?? code }),
  };
};
