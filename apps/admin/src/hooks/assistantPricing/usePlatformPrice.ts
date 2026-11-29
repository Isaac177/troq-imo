import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { createNumberFormat, formatCdf, formatDateTime } from '@mungini/utils';
import { useCityTimezone } from '@/hooks/credits/useCityTimezone';
import { useAssistantPricingLabels } from '@/hooks/assistantPricing/useAssistantPricingLabels';
import { getAssistantPricing, saveAssistantPricing } from '@/services/assistantCredits/pricing.api';
import type { AssistantPricing } from '@/types/assistantCredits/assistantCredits';

const EXAMPLE_TOKENS = 501;

export const usePlatformPrice = () => {
  const labels = useAssistantPricingLabels();
  const { client, can } = useSession();
  const { timezone } = useCityTimezone();
  const allowed = can('plans.manage');
  const [pricing, setPricing] = useState<AssistantPricing | null>(null);
  const [cdfText, setCdfText] = useState('');
  const [tokensText, setTokensText] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const apply = useCallback((value: AssistantPricing) => {
    setPricing(value);
    setCdfText(String(value.cdfPerCredit));
    setTokensText(String(value.tokensPerCredit));
  }, []);

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    void getAssistantPricing(client).then((result) => {
      if (!active) return;
      if (result.data) apply(result.data);
      else setError(labels.error(result.error));
    }).catch(() => undefined);
    return () => { active = false; };
  }, [client, allowed, apply]);

  const cdf = Number(cdfText || 0);
  const tokens = Number(tokensText || 0);
  const exampleCredits = tokens > 0 ? Math.max(1, Math.ceil(EXAMPLE_TOKENS / tokens)) : 0;
  const number = createNumberFormat(labels.language === 'fr' ? 'fr-FR' : 'en-US');
  const changed = Boolean(pricing) && (cdf !== pricing?.cdfPerCredit || tokens !== pricing?.tokensPerCredit);

  const save = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await saveAssistantPricing(client, { cdfPerCredit: cdf, tokensPerCredit: tokens, reason: reason.trim() || null });
      if (result.data) {
        apply(result.data);
        setReason('');
        setNotice(labels.t('saved'));
      } else setError(labels.error(result.error));
    } catch {
      setError(labels.error(null));
    } finally {
      setBusy(false);
    }
  };

  return {
    labels, visible: allowed, pricing, cdfText, setCdfText, tokensText, setTokensText, reason, setReason, busy, error, notice, save,
    canSave: changed && cdf > 0 && tokens > 0,
    cdfSource: pricing ? labels.t(pricing.cdfSource === 'SETTING' ? 'sourceSetting' : 'sourceEnv') : '',
    tokensSource: pricing ? labels.t(pricing.tokensSource === 'SETTING' ? 'sourceSetting' : 'sourceEnv') : '',
    updatedAt: pricing?.updatedAt ? formatDateTime(pricing.updatedAt, timezone) : '',
    example: exampleCredits > 0 ? { tokens: number.format(EXAMPLE_TOKENS), credits: number.format(exampleCredits), charge: formatCdf(exampleCredits * cdf, labels.language, 0) } : null,
  };
};

export type PlatformPriceView = ReturnType<typeof usePlatformPrice>;
