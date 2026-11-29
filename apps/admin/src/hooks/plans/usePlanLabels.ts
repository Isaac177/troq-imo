import { useTranslation } from '@mungini/i18n';

export const usePlanLabels = () => {
  const { t, i18n } = useTranslation('adminPlans');
  const translate = t as unknown as (key: string) => string;
  const lookup = (prefix: string, code: string | null | undefined) => {
    if (!code) return '';
    const key = `${prefix}.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };
  return {
    t: translate,
    language: i18n.language,
    planStatus: (code: string) => lookup('planStatuses', code),
    paymentStatus: (code: string) => lookup('paymentStatuses', code),
    reason: (code: string | null | undefined) => lookup('reasons', code),
    error: (code: string | null, fallback = 'error') => {
      const key = `errors.${code ?? ''}`;
      const text = translate(key);
      return text === key ? translate(fallback) : text;
    },
    planName: (plan: { nameEn: string; nameFr: string }) => (i18n.language === 'fr' ? plan.nameFr || plan.nameEn : plan.nameEn || plan.nameFr),
  };
};
