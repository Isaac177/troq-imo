import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useAssistantLabels } from '@/hooks/assistant/useAssistantLabels';
import { requestFieldAssist, type FieldAssistMode, type FieldAssistValue } from '@/services/assistant/fieldAssist.api';

const PAIRS: Record<string, { counterpart: string; lang: 'En' | 'Fr' }> = {
  nameEn: { counterpart: 'nameFr', lang: 'En' }, nameFr: { counterpart: 'nameEn', lang: 'Fr' },
  titleEn: { counterpart: 'titleFr', lang: 'En' }, titleFr: { counterpart: 'titleEn', lang: 'Fr' },
  descriptionEn: { counterpart: 'descriptionFr', lang: 'En' }, descriptionFr: { counterpart: 'descriptionEn', lang: 'Fr' },
  houseRulesEn: { counterpart: 'houseRulesFr', lang: 'En' }, houseRulesFr: { counterpart: 'houseRulesEn', lang: 'Fr' },
};

export const REFINE_GROUPS = {
  description: ['descriptionEn', 'descriptionFr'],
  rules: ['houseRulesEn', 'houseRulesFr'],
} as const;

export type RefineGroup = keyof typeof REFINE_GROUPS;

const WRITABLE = Object.keys(PAIRS);
const CONTEXT = [...WRITABLE, 'neighborhood', 'addressLine'];

type Options = {
  values: Record<string, string>;
  apply: (field: string, value: string) => void;
  ownerId?: string;
  propertyId?: string | null;
  getDraftId?: () => string | null;
  getOfferId?: () => string | null;
  context?: Record<string, string>;
  hasPhotos?: boolean;
  flush?: () => Promise<void>;
};

export type FormHint = { text: string; busy: boolean; onClick: () => void };

export type RefineBoxView = { visible: boolean; busy: boolean; instruction: string; setInstruction: (value: string) => void; submit: () => void };

export const useFormAssist = ({ values, apply, ownerId, propertyId, getDraftId, getOfferId, context, hasPhotos = false, flush }: Options) => {
  const { t } = useTranslation('ownerPosts');
  const text = t as unknown as (key: string) => string;
  const labels = useAssistantLabels();
  const { session, client } = useSession();
  const owner = ownerId || session?.owners[0]?.ownerId || '';
  const [working, setWorking] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [instructions, setInstructions] = useState<Partial<Record<RefineGroup, string>>>({});
  const [histories, setHistories] = useState<Partial<Record<RefineGroup, string[]>>>({});
  const filled = (field: string) => Boolean((values[field] ?? '').trim());

  const knownValues = (): FieldAssistValue[] => (context
    ? Object.entries(context).map(([field, value]) => ({ field, value }))
    : CONTEXT.filter(filled).map((field) => ({ field, value: values[field] ?? '' })));

  const run = async (mode: FieldAssistMode, fields: string[], sourceText?: string) => {
    const linked = Boolean(getOfferId);
    const known = knownValues();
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
      const result = await requestFieldAssist(client, { ownerId: owner, mode, fields, sourceText, known, draftId, propertyId, offerId });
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

  const refine = async (group: RefineGroup) => {
    const instruction = (instructions[group] ?? '').trim();
    const fields: string[] = [...REFINE_GROUPS[group]];
    if (!owner || !instruction || fields.every((field) => !filled(field))) return;
    setMessage(null);
    setWorking((current) => [...current, ...fields]);
    try {
      if (flush) await flush();
      const offerId = getOfferId?.() ?? null;
      const draftId = offerId ? null : getDraftId?.() ?? null;
      const current = fields.map((field) => ({ field, value: values[field] ?? '' }));
      const result = await requestFieldAssist(client, {
        ownerId: owner, mode: 'refine', fields, sourceText: instruction, known: knownValues(), current,
        history: histories[group] ?? [], draftId, propertyId, offerId,
      });
      if (result.error) {
        setMessage(labels.error(result.error));
        return;
      }
      if (result.values.length === 0) {
        setMessage(text('aiNothing'));
        return;
      }
      result.values.forEach((item) => apply(item.field, item.value));
      setHistories((current) => ({ ...current, [group]: [...(current[group] ?? []), instruction] }));
      setInstructions((current) => ({ ...current, [group]: '' }));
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

  const refining = (group: RefineGroup) => REFINE_GROUPS[group].some((field) => working.includes(field));
  const groupFilled = (group: RefineGroup) => REFINE_GROUPS[group].some((field) => filled(field));

  const refineBox = (group: RefineGroup) => ({
    visible: groupFilled(group),
    busy: refining(group),
    instruction: instructions[group] ?? '',
    setInstruction: (value: string) => setInstructions((current) => ({ ...current, [group]: value })),
    submit: () => void refine(group),
  });

  return { hintFor, photosHint, message, refineBox };
};
