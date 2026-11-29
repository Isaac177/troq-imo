import { useEffect, useState } from 'react';
import { useDebouncedValue } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { createNumberFormat, formatCdf } from '@mungini/utils';
import { useConsumptionLabels } from '@/hooks/assistantConsumption/useConsumptionLabels';
import { adjustAssistantCredits, listConsumptionOwners } from '@/services/assistantCredits/consumption.api';
import type { AssistantConsumptionOwner } from '@/types/assistantCredits/assistantCredits';

const digits = (text: string) => text.replace(/\D/g, '').replace(/^0+(?=\d)/, '');

export const useCreditAdjust = (onDone: () => void) => {
  const labels = useConsumptionLabels();
  const t = labels.t;
  const { client, can, city } = useSession();
  const allowed = can('plans.approve');
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const term = useDebouncedValue(search, 250);
  const [options, setOptions] = useState<AssistantConsumptionOwner[]>([]);
  const [searching, setSearching] = useState(false);
  const [owner, setOwner] = useState<AssistantConsumptionOwner | null>(null);
  const [direction, setDirection] = useState<'GRANT' | 'REMOVE'>('GRANT');
  const [creditsText, setCreditsText] = useState('');
  const [amountText, setAmountText] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !allowed) return;
    let active = true;
    setSearching(true);
    void listConsumptionOwners(client, term, 'name', false, 1, 20).then((result) => {
      if (active && result.data) setOptions(result.data.items);
    }).catch(() => undefined).finally(() => { if (active) setSearching(false); });
    return () => { active = false; };
  }, [client, open, allowed, term, city]);

  const price = owner?.cdfPerCredit ?? 0;
  const credits = Number(creditsText || 0);
  const total = credits * price;
  const sign = direction === 'REMOVE' ? -1 : 1;
  const balance = owner?.balanceCdf ?? 0;
  const after = balance + sign * total;
  const typedAmount = Number(amountText || 0);
  const exceeds = direction === 'REMOVE' && total > balance;
  const language = labels.language;
  const number = createNumberFormat(language === 'fr' ? 'fr-FR' : 'en-US');
  const money = (value: number) => formatCdf(value, language, 0);

  const reset = (preset: AssistantConsumptionOwner | null) => {
    setOwner(preset);
    setDirection('GRANT');
    setCreditsText('');
    setAmountText('');
    setReason('');
    setSearch('');
    setFormError(null);
  };

  const submit = async () => {
    if (!owner) return;
    setBusy(true);
    setFormError(null);
    try {
      const result = await adjustAssistantCredits(client, { ownerId: owner.ownerId, direction, credits, amountCdf: null, reason: reason.trim() });
      if (result.error) {
        setFormError(labels.error(result.error));
        return;
      }
      setOpen(false);
      setNotice(t('adjusted'));
      onDone();
    } catch {
      setFormError(labels.error(null));
    } finally {
      setBusy(false);
    }
  };

  return {
    labels, t, allowed, open, setOpen, notice, openFor: (preset: AssistantConsumptionOwner | null) => { reset(preset); setOpen(true); },
    search, setSearch, searching, owner, busy, formError, submit, direction, setDirection: (value: string) => setDirection(value === 'REMOVE' ? 'REMOVE' : 'GRANT'),
    ownerOptions: options.map((item) => ({ value: item.ownerId, label: item.ownerName })),
    chooseOwner: (id: string) => {
      const next = options.find((item) => item.ownerId === id) ?? null;
      setOwner(next);
      setCreditsText('');
      setAmountText('');
    },
    directionItems: [{ value: 'GRANT', label: t('directions.GRANT') }, { value: 'REMOVE', label: t('directions.REMOVE') }],
    creditsText, amountText, reason, setReason,
    changeCredits: (text: string) => {
      const clean = digits(text);
      setCreditsText(clean);
      setAmountText(clean ? String(Number(clean) * price) : '');
    },
    changeAmount: (text: string) => {
      const clean = digits(text);
      setAmountText(clean);
      const whole = price > 0 ? Math.floor(Number(clean || 0) / price) : 0;
      setCreditsText(whole > 0 ? String(whole) : '');
    },
    roundedDown: typedAmount > 0 && price > 0 && typedAmount !== total,
    appliedText: money(total),
    priceText: owner ? `${t('priceNow')}: ${money(price)}` : '',
    balanceNowText: owner ? `${t('balanceNow')}: ${money(balance)}` : '',
    balanceAfterText: owner && credits > 0 ? `${t('balanceAfter')}: ${money(after)}` : '',
    creditsPreview: number.format(credits),
    exceeds,
    assistantOff: Boolean(owner && !owner.assistantEnabled),
    ready: Boolean(owner) && credits > 0 && reason.trim().length >= 3 && !exceeds,
  };
};

export type CreditAdjustView = ReturnType<typeof useCreditAdjust>;
