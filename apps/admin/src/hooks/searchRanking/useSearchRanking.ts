import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { listRankingSettings, saveRankingSettings } from '@/services/searchRanking/searchRanking.api';
import { changedValues, isValid, toDraft, type Draft } from '@/utils/searchRanking/rankingDraft';
import { RANKING_ERROR_CODES, RANKING_GROUPS, type RankingSetting } from '@/types/searchRanking/searchRanking';

const isFailureCode = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

export const useSearchRanking = () => {
  const { t } = useTranslation('adminSearchRanking');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [items, setItems] = useState<RankingSetting[]>([]);
  const [draft, setDraft] = useState<Draft>({});
  const [loading, setLoading] = useState(true);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState('');

  const apply = (next: RankingSetting[]) => {
    setItems(next);
    setDraft(toDraft(next));
  };

  useEffect(() => {
    let alive = true;
    setLoading(true);
    void listRankingSettings(client).then((result) => {
      if (!alive) return;
      setLoading(false);
      if (!result.data) {
        setErrorCode(result.error ?? 'INTERNAL_ERROR');
        return;
      }
      setErrorCode(null);
      apply(result.data);
    }).catch(() => {
      if (!alive) return;
      setLoading(false);
      setErrorCode('INTERNAL_ERROR');
    });
    return () => {
      alive = false;
    };
  }, [client]);

  const changes = changedValues(items, draft);
  const invalidKeys = items.filter((item) => !isValid(item, draft)).map((item) => item.key);

  const change = (key: string, value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setProblem('');
  };

  const restore = (item: RankingSetting) => change(item.key, String(item.default));

  const discard = () => {
    setDraft(toDraft(items));
    setProblem('');
  };

  const save = async () => {
    if (invalidKeys.length > 0) {
      setProblem(translate('errors.invalid'));
      return;
    }
    setSaving(true);
    const result = await saveRankingSettings(client, changes).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      const code = result?.error ?? null;
      setProblem(code && (RANKING_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));
      return;
    }
    apply(result.data);
    toast({ title: translate('saved'), tone: 'success' });
  };

  return {
    groups: RANKING_GROUPS.map((id) => ({ id, items: items.filter((item) => item.group === id) })).filter((group) => group.items.length > 0),
    draft,
    problem,
    saving,
    loading,
    forbidden: isFailureCode(errorCode),
    failed: errorCode !== null && !isFailureCode(errorCode),
    dirty: Object.keys(changes).length > 0,
    invalid: (key: string) => invalidKeys.includes(key),
        isDefault: (item: RankingSetting) => Number(draft[item.key]) === item.default,
    change,
    restore,
    discard,
    save,
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      save: translate('save'),
      discard: translate('discard'),
      restore: translate('restore'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
      failed: translate('failed'),
      failedHint: translate('failedHint'),
      group: (id: string) => translate(`groups.${id}.title`),
      groupHint: (id: string) => translate(`groups.${id}.hint`),
      name: (key: string) => translate(`settings.${key}.name`),
      help: (key: string) => translate(`settings.${key}.help`),
      range: (item: RankingSetting) => translate('rangeHint', { min: item.min, max: item.max, value: item.default }),
    },
  };
};

export type SearchRankingView = ReturnType<typeof useSearchRanking>;
