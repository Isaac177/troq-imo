import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { formatDay } from '@mungini/ui-web';
import { trustOwnerColumns } from './trustOwnerColumns';
import { useTrustActions } from './useTrustActions';
import { useTrustDetail } from './useTrustDetail';
import { useTrustOwnerList } from './useTrustOwnerList';
import { TRUST_FLAGS, TRUST_KINDS, TRUST_LEVELS, type TrustOwner } from '@/types/sellerTrust/sellerTrust';

const isFailureCode = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

export const useAdminSellerTrust = () => {
  const { t, i18n } = useTranslation('adminSellerTrust');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const french = i18n.language.startsWith('fr');
  const [refreshToken, setRefreshToken] = useState(0);
  const refresh = () => setRefreshToken((value) => value + 1);
  const navigate = useNavigate();
  const location = useLocation();
  const list = useTrustOwnerList(refreshToken);
  const [selected, setSelected] = useState<TrustOwner | null>(null);
  const detail = useTrustDetail(selected?.ownerId ?? null, refreshToken);
  const actions = useTrustActions({ ownerId: selected?.ownerId ?? null, summary: detail.summary, onChanged: refresh });
  const forbidden = isFailureCode(list.error);

  useEffect(() => {
    const manage = (location.state as { manage?: TrustOwner } | null)?.manage;
    if (!manage) return;
    navigate(location.pathname, { replace: true, state: null });
    setSelected(manage);
  }, [location.state]);

  return {
    ...list,
    forbidden,
    error: forbidden || !list.error ? null : translate('errors.generic'),
    columns: trustOwnerColumns(translate),
    selected,
    select: (row: TrustOwner) => navigate(`/seller-trust/${row.ownerId}`),
    manage: setSelected,
    closeDetail: () => setSelected(null),
    detail,
    actions,
    french,
    levelOptions: [{ value: 'all', label: translate('allLevels') }, ...TRUST_LEVELS.map((value) => ({ value, label: translate(`levels.${value}`) }))],
    flagOptions: [{ value: 'all', label: translate('allFlags') }, ...TRUST_FLAGS.map((value) => ({ value, label: translate(`flags.${value}`) }))],
    kindOptions: [{ value: 'all', label: translate('allEvents') }, ...TRUST_KINDS.map((value) => ({ value, label: translate(`kindsEvent.${value}`) }))],
    day: (value: string | null | undefined) => (value ? formatDay(value, 'UTC') : ''),
    translate,
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      search: translate('search'),
      level: translate('columns.level'),
      flag: translate('flag'),
      table: translate('table'),
      empty: translate(list.search || list.level !== 'all' || list.flag !== 'all' ? 'emptySearch' : 'empty'),
      emptyHint: translate(list.search || list.level !== 'all' || list.flag !== 'all' ? 'emptySearchHint' : 'emptyHint'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
      revokeTitle: translate('revokeTitle'),
      revokeBody: translate('revokeBody'),
      revokeConfirm: translate('actions.revoke'),
    },
  };
};

export type AdminSellerTrustView = ReturnType<typeof useAdminSellerTrust>;
