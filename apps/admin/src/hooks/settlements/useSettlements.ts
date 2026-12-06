import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { buildSettlementColumns } from '@/hooks/settlements/settlementColumns';
import { useSettlementActions } from '@/hooks/settlements/useSettlementActions';
import { useSettlementCopy } from '@/hooks/settlements/useSettlementCopy';
import { useSettlementCreate } from '@/hooks/settlements/useSettlementCreate';
import { useSettlementDetail } from '@/hooks/settlements/useSettlementDetail';
import { useSettlementOwners } from '@/hooks/settlements/useSettlementOwners';
import { useSettlementList } from '@/hooks/settlements/useSettlementList';
import { useSettlementTimezone } from '@/hooks/settlements/useSettlementTimezone';
import { SETTLEMENT_STATES, type Settlement } from '@/types/settlements/settlements';

export const useSettlements = () => {
  const { translate, language } = useSettlementCopy();
  const timezone = useSettlementTimezone();
  const owners = useSettlementOwners();
  const [state, setState] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const incoming = location.state as { open?: string; ownerId?: string } | null;
    if (!incoming?.open) return;
    if (incoming.ownerId) owners.setOwnerId(incoming.ownerId);
    setSelectedId(incoming.open);
    navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

  const list = useSettlementList({ ownerId: owners.ownerId, state, translate });
  const detail = useSettlementDetail({ ownerId: owners.ownerId, settlementId: selectedId, timezone, language, translate });

  const refreshAll = () => {
    list.refresh();
    detail.reload();
  };

  const actions = useSettlementActions({
    ownerId: owners.ownerId,
    detail: detail.detail,
    payout: detail.payout.account
      ? { methodLabel: detail.payout.methodLabel, accountName: detail.payout.accountName, maskedNumber: detail.payout.maskedNumber }
      : null,
    translate,
    onDone: refreshAll,
  });

  const create = useSettlementCreate({
    ownerOptions: owners.options,
    currentOwnerId: owners.ownerId,
    translate,
    onCreated: (batchId, ownerId) => {
      owners.setOwnerId(ownerId);
      setSelectedId(batchId);
    },
    onDone: () => list.refresh(),
  });

  const changeOwner = (value: string) => {
    setSelectedId(null);
    owners.setOwnerId(value);
  };

  const openRow = (row: Settlement) => navigate(`/settlements/${row.id}`);

  const onDetailOpenChange = (next: boolean) => {
    if (!next) setSelectedId(null);
  };

  return {
    ownerId: owners.ownerId,
    ownerOptions: owners.options,
    ownerName: owners.ownerName,
    ownerLoading: owners.loading,
    ownersEmpty: owners.empty,
    changeOwner,
    state,
    setState,
    rows: list.rows,
    columns: buildSettlementColumns({ translate, language, timezone }),
    page: list.page,
    setPage: list.setPage,
    pageSize: list.pageSize,
    total: list.total,
    loading: list.loading,
    error: list.error,
    forbidden: owners.forbidden || list.forbidden,
    tableKey: `${owners.ownerId}:${state}:${list.page}:${list.total}`,
    selectedId,
    openRow,
    rowId: (row: Settlement) => row.id,
    closeDetail: () => setSelectedId(null),
    onDetailOpenChange,
    detail,
    actions,
    create,
    notice: actions.notice,
    stateOptions: [
      { value: 'all', label: translate('allStates') },
      ...SETTLEMENT_STATES.map((value) => ({ value, label: translate(`states.${value}`) })),
    ],
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      owner: translate('owner'),
      ownerPlaceholder: translate('ownerPlaceholder'),
      state: translate('state'),
      newBatch: translate('newBatch'),
      empty: translate('empty'),
      emptyHint: translate('emptyHint'),
      error: translate('error'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
      noOwner: translate('noOwner'),
      noOwnerHint: translate('noOwnerHint'),
    },
  };
};

export type SettlementsView = ReturnType<typeof useSettlements>;
