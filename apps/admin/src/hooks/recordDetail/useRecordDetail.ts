import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useCityTimezone } from '@/hooks/assistantCredits/useCityTimezone';
import { getOverview } from '@/services/detail/detail.api';
import type { SectionDef, TabGroup } from '@/types/detail/detail';

export type RecordConfig = {
  namespace: string;
  basePath: (id: string) => string;
  groups: TabGroup[];
  sections: SectionDef[];
  gates?: Record<string, string>;
};

export const useRecordDetail = <R,>(config: RecordConfig, id: string) => {
  const { t, i18n } = useTranslation(config.namespace as 'adminOwnerDetail');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client, city, can } = useSession();
  const timezone = useCityTimezone();
  const [params, setParams] = useSearchParams();
  const [record, setRecord] = useState<R | null>(null);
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
    void getOverview<R>(client, config.basePath(id))
      .then((result) => {
        if (!active) return;
        setLoading(false);
        if (!result.data) {
          setError(failure(result.error));
          return;
        }
        setRecord(result.data.record);
        setCounts(result.data.counts);
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
        setError(failure(null));
      });
    return () => {
      active = false;
    };
  }, [client, city, id, reload]);

  const groups = config.groups.filter((item) => !config.gates?.[item.key] || can(config.gates[item.key] ?? ''));
  const group = groups.find((item) => item.key === params.get('tab'))?.key ?? 'overview';
  const groupSections = groups.find((item) => item.key === group)?.sections ?? [];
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
    def: config.sections.find((item) => item.key === section) ?? null,
    groups,
    chooseGroup: (key: string) => choose({ tab: key }),
    chooseSection: (key: string) => choose({ tab: group, section: key }),
    refresh: useCallback(() => setReload((value) => value + 1), []),
    base: config.basePath(id),
    failure,
    labels: {
      header: (key: string) => translate(`columns.${key}`),
      status: (code: string) => lookup('statuses', code),
      code: (code: string) => lookup('codes', code),
      yes: translate('yes'),
      no: translate('no'),
      language,
      timezone,
    },
    lookup,
  };
};

export type RecordDetailState<R> = ReturnType<typeof useRecordDetail<R>>;
