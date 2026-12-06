import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useCityTimezone } from '@/hooks/assistantCredits/useCityTimezone';
import { getOverview } from '@/services/detail/detail.api';
import type { UserRecord } from '@/types/detail/userDetail';
import { USER_GROUPS, USER_SECTIONS } from './userSections';

export const useUserDetail = (userId: string) => {
  const { t, i18n } = useTranslation('adminUserDetail');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client, city, can } = useSession();
  const timezone = useCityTimezone();
  const [params, setParams] = useSearchParams();
  const [record, setRecord] = useState<UserRecord | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accessOpen, setAccessOpen] = useState(false);
  const [reload, setReload] = useState(0);

  const lookup = (prefix: string, code: string) => {
    const key = `${prefix}.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };
  const failure = (code: string | null) => (code === 'IDENTITY_USER_NOT_FOUND' || code === 'NOT_FOUND' ? translate('notFound') : translate('error'));

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void getOverview<UserRecord>(client, `/api/admin/users/${userId}`).then((result) => {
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
  }, [client, city, userId, reload]);

  const groups = USER_GROUPS.filter((item) => (item.key !== 'activity' || can('analytics.read')) && (item.key !== 'audit' || can('audit.read')));
  const group = groups.find((item) => item.key === params.get('tab'))?.key ?? 'overview';
  const groupSections = groups.find((item) => item.key === group)?.sections ?? [];
  const section = groupSections.includes(params.get('section') ?? '') ? (params.get('section') as string) : (groupSections[0] ?? '');
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';

  return {
    t: translate,
    record,
    counts,
    loading,
    error,
    group,
    section,
    groups,
    def: USER_SECTIONS.find((item) => item.key === section) ?? null,
    chooseGroup: (key: string) => setParams({ tab: key }, { replace: true }),
    chooseSection: (key: string) => setParams({ tab: group, section: key }, { replace: true }),
    accessOpen,
    setAccessOpen,
    refresh: () => setReload((value) => value + 1),
    base: `/api/admin/users/${userId}`,
    canAccess: can('users.manage'),
    failure,
    lookup,
    labels: {
      header: (key: string) => translate(`columns.${key}`),
      status: (code: string) => lookup('statuses', code),
      yes: translate('yes'),
      no: translate('no'),
      language,
      timezone,
    },
  };
};

export type UserDetailView = ReturnType<typeof useUserDetail>;
