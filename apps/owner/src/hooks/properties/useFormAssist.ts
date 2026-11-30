import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useAssistantLabels } from '@/hooks/assistant/useAssistantLabels';
import { requestFieldAssist, type FieldAssistMode } from '@/services/assistant/fieldAssist.api';

const PAIRS: Record<string, { counterpart: string; lang: 'En' | 'Fr' }> = {
  nameEn: { counterpart: 'nameFr', lang: 'En' }, nameFr: { counterpart: 'nameEn', lang: 'Fr' },
  titleEn: { counterpart: 'titleFr', lang: 'En' }, titleFr: { counterpart: 'titleEn', lang: 'Fr' },
  descriptionEn: { counterpart: 'descriptionFr', lang: 'En' }, descriptionFr: { counterpart: 'descriptionEn', lang: 'Fr' },
  houseRulesEn: { counterpart: 'houseRulesFr', lang: 'En' }, houseRulesFr: { counterpart: 'houseRulesEn', lang: 'Fr' },
};

const WRITABLE = Object.keys(PAIRS);
const CONTEXT = [...WRITABLE, 'neighborhood', 'addressLine'];

type Options = {
  values: Record<string, string>;
  apply: (field: string, value: string) => void;
  ownerId?: string;
  propertyId?: string | null;
  getDraftId?: () => string | null;
  getOfferId?: () => string | null;
  hasPhotos?: boolean;
  flush?: () => Promise<void>;
};

export type FormHint = { text: string; busy: boolean; onClick: () => void };

export const useFormAssist = ({ values, apply, ownerId, propertyId, getDraftId, getOfferId, hasPhotos = false, flush }: Options) => {
  const { t } = useTranslation('ownerPosts');
  const text = t as unknown as (key: string) => string;
  const labels = useAssistantLabels();
  const { session, client } = useSession();
  const owner = ownerId || session?.owners[0]?.ownerId || '';
  const [working, setWorking] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const filled = (field: string) => Boolean((values[field] ?? '').trim());

  const run = async (mode: FieldAssistMode, fields: string[], sourceText?: string) => {
    const linked = Boolean(getOfferId);
    const known = CONTEXT.filter(filled).map((field) => ({ field, value: values[field] ?? '' }));
    if (!owner || (!linked && mode === 'prefill' && known.length === 0 && !hasPhotos && !propertyId)) {
      setMessage(text('aiNeedsContext'));
      return;
    }
    setMessage(null);
    setWorking((current) => [...current, ...fields]);
    try {
      if (flush) await flush();
      const offerId = getOfferId?.() ?? null;
      const draftId = offerId ? null : getDraftId?.() ?? null;
      const result = await requestFieldAssist(client, { ownerId: owner, mode, fields, sourceText, known: offerId || draftId ? [] : known, draftId, propertyId, offerId });
      if (result.error) {
        setMessage(labels.error(result.error));
        return;
      }
      if (result.values.length === 0) setMessage(text('aiNothing'));
      result.values.forEach((item) => apply(item.field, item.value));
    } catch {
      setMessage(labels.error(null));
    } finally {
      setWorking((current) => current.filter((field) => !fields.includes(field)));
    }
  };

  const hintFor = (field: string): FormHint | null => {
    const pair = PAIRS[field];
    if (!pair || filled(field)) return null;
    const busy = working.includes(field);
    const translating = filled(pair.counterpart);
    const targets = translating ? [field] : [field, pair.counterpart].filter((item) => !filled(item));
    return {
      busy,
      text: busy ? text('aiHintWorking') : translating ? text(pair.lang === 'En' ? 'aiHintTranslateFr' : 'aiHintTranslateEn') : text('aiHintPrefill'),
      onClick: () => void (busy ? undefined : run(translating ? 'translate' : 'prefill', targets, translating ? values[pair.counterpart] : undefined)),
    };
  };

  const photosHint = (): FormHint => {
    const targets = WRITABLE.filter((field) => !filled(field));
    const busy = targets.some((field) => working.includes(field));
    return {
      busy,
      text: busy ? text('aiHintWorking') : text('aiHintPhotos'),
      onClick: () => void (busy || targets.length === 0 ? undefined : run('prefill', targets)),
    };
  };

  return { hintFor, photosHint, message };
};
