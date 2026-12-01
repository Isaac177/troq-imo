import { useTranslation } from '@mungini/i18n';
import { createNumberFormat, formatIsoDay, formatNumber } from '@mungini/utils';

type Translate = (key: string, options?: Record<string, string | number>) => string;

export const useAnalyticsFormat = () => {
  const { t, i18n } = useTranslation('analytics');
  const translate = t as unknown as Translate;
  const language = i18n.language;
  const number = (value: number, digits = 0) => formatNumber(value, language, digits);
  const percent = (ratio: number) => createNumberFormat(language, { style: 'percent', maximumFractionDigits: ratio >= 0.1 ? 0 : 1 }).format(ratio);
  const duration = (seconds: number) => {
    const total = Math.round(seconds);
    if (total < 60) return `${number(total)} ${translate('time.seconds')}`;
    const minutes = Math.floor(total / 60);
    const rest = total % 60;
    return `${number(minutes)} ${translate('time.minutes')} ${number(rest)} ${translate('time.seconds')}`;
  };
  const day = (iso: string) => formatIsoDay(iso);
  const shortDay = (iso: string) => day(iso).slice(0, 5);
  const pick = (english: string, french: string) => (language.startsWith('fr') ? french || english : english || french);
  const lookup = (prefix: string, code: string) => {
    const key = `${prefix}.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };
  return { translate, language, number, percent, duration, day, shortDay, pick, lookup };
};

export type AnalyticsFormat = ReturnType<typeof useAnalyticsFormat>;
