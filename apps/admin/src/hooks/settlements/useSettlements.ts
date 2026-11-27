import { useState } from 'react';
import { buildSettlementColumns } from '@/hooks/settlements/settlementColumns';
import { useSettlementActions } from '@/hooks/settlements/useSettlementActions';
import { useSettlementCopy } from '@/hooks/settlements/useSettlementCopy';
import { useSettlementCreate } from '@/hooks/settlements/useSettlementCreate';
import { useSettlementDetail } from '@/hooks/settlements/useSettlementDetail';
import { useSettlementHosts } from '@/hooks/settlements/useSettlementHosts';
import { useSettlementList } from '@/hooks/settlements/useSettlementList';
import { useSettlementTimezone } from '@/hooks/settlements/useSettlementTimezone';
import { SETTLEMENT_STATES, type Settlement } from '@/types/settlements/settlements';

export const useSettlements = () => {
  const { translate, language } = useSettlementCopy();
  const timezone = useSettlementTimezone();
  const hosts = useSettlementHosts();
  const [state, setState] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const list = useSettlementList({ hostId: hosts.hostId, state, translate });
  const detail = useSettlementDetail({ hostId: hosts.hostId, settlementId: selectedId, timezone, language, translate });

  const refreshAll = () => {
    list.refresh();
    detail.reload();
  };

  const actions = useSettlementActions({
    hostId: hosts.hostId,
    detail: detail.detail,
    payout: detail.payout.account
      ? { methodLabel: detail.payout.methodLabel, accountName: detail.payout.accountName, maskedNumber: detail.payout.maskedNumber }
      : null,
    translate,
    onDone: refreshAll,
  });

  const create = useSettlementCreate({
    hostOptions: hosts.options,
    currentHostId: hosts.hostId,
    translate,
    onCreated: (batchId, hostId) => {
      hosts.setHostId(hostId);
      setSelectedId(batchId);
    },
    onDone: () => list.refresh(),
  });

  const changeHost = (value: string) => {
    setSelectedId(null);
    hosts.setHostId(value);
  };

  const openRow = (row: Settlement) => setSelectedId(row.id);

  const onDetailOpenChange = (next: boolean) => {
    if (!next) setSelectedId(null);
  };

  return {
    hostId: hosts.hostId,
    hostOptions: hosts.options,
    hostName: hosts.hostName,
    hostLoading: hosts.loading,
    hostsEmpty: hosts.empty,
    changeHost,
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
    forbidden: hosts.forbidden || list.forbidden,
    tableKey: `${hosts.hostId}:${state}:${list.page}:${list.total}`,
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
      host: translate('host'),
      hostPlaceholder: translate('hostPlaceholder'),
      state: translate('state'),
      newBatch: translate('newBatch'),
      empty: translate('empty'),
      emptyHint: translate('emptyHint'),
      error: translate('error'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
      noHost: translate('noHost'),
      noHostHint: translate('noHostHint'),
    },
  };
};

export type SettlementsView = ReturnType<typeof useSettlements>;
