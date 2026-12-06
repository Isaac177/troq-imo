import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useCityTimezone } from '@/hooks/assistantCredits/useCityTimezone';
import { getOverview } from '@/services/detail/detail.api';
import type { OwnerRecord } from '@/types/detail/ownerDetail';
import { OWNER_GROUPS, OWNER_SECTIONS } from './ownerSections';

export const useOwnerDetail = (ownerId: string) => {
  const { t, i18n } = useTranslation('adminOwnerDetail');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client, city } = useSession();
  const timezone = useCityTimezone();
  const [params, setParams] = useSearchParams();
  const [record, setRecord] = useState<OwnerRecord | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  const lookup = (prefix: string, code: string) => {
    const key = `${prefix}.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };
  const failure = (code: string | null) => (code === 'NOT_FOUND' ? translate('notFound') : translate('error'));

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void getOverview<OwnerRecord>(client, `/api/admin/owners/${ownerId}`).then((result) => {
      if (!active) return;
      setLoading(false);
      if (!result.data) {
        setError(failure(result.error));
        return;
      }
      setRecord(result.data.record);
      setCounts(result.data.counts);
    }).catch(() => {
      if (!active) return;
      setLoading(false);
      setError(failure(null));
    });
    return () => {
      active = false;
    };
  }, [client, city, ownerId, reload]);

  const group = OWNER_GROUPS.find((item) => item.key === params.get('tab'))?.key ?? 'overview';
  const groupSections = OWNER_GROUPS.find((item) => item.key === group)?.sections ?? [];
  const section = groupSections.includes(params.get('section') ?? '') ? (params.get('section') as string) : (groupSections[0] ?? '');
  const choose = (next: Record<string, string>) => setParams(next, { replace: true });
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';

  return {
    t: translate,
    record,
    counts,
    loading,
    error,
    group,
    section,
    def: OWNER_SECTIONS.find((item) => item.key === section) ?? null,
    groups: OWNER_GROUPS,
    chooseGroup: (key: string) => choose({ tab: key }),
    chooseSection: (key: string) => choose({ tab: group, section: key }),
    refresh: useCallback(() => setReload((value) => value + 1), []),
    base: `/api/admin/owners/${ownerId}`,
    failure,
    labels: {
      header: (key: string) => translate(`columns.${key}`),
      status: (code: string) => lookup('statuses', code),
      yes: translate('yes'),
      no: translate('no'),
      language,
      timezone,
    },
    lookup,
  };
};

export type OwnerDetailView = ReturnType<typeof useOwnerDetail>;
