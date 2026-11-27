import { useCallback } from 'react';
import { useTranslation } from '@mungini/i18n';

export const SETTLEMENTS_NAMESPACE = 'adminSettlements';

export type SettlementTranslate = (key: string, options?: Record<string, unknown>) => string;

export const useSettlementCopy = () => {
  const { t, i18n } = useTranslation();
  const raw = t as unknown as SettlementTranslate;
  const translate = useCallback<SettlementTranslate>((key, options) => raw(key, { ...options, ns: SETTLEMENTS_NAMESPACE }), [raw]);
  return { translate, language: i18n.language, french: i18n.language.startsWith('fr') };
};

export type SettlementCopy = ReturnType<typeof useSettlementCopy>;
