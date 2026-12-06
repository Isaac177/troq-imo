import { useCallback, useState } from 'react';
import { Activity, Coins, ListChecks, Wallet } from 'lucide-react';
import { useSession } from '@mungini/session';
import { formatCdf, formatNumber } from '@mungini/utils';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useCreditAdjust } from '@/hooks/assistantConsumption/useCreditAdjust';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import { useStayFormat } from '@/hooks/stayDetail/useStayFormat';
import type { ConsumptionOwnerRecord } from '@/types/detail/moneyDetail';
import { CONSUMPTION_OWNER_CONFIG } from './moneyConfigs';

export const useConsumptionOwnerDetail = (id: string) => {
  const view = useRecordDetail<ConsumptionOwnerRecord>(CONSUMPTION_OWNER_CONFIG, id);
  const { can } = useSession();
  const [version, setVersion] = useState(0);
  const refresh = view.refresh;
  const done = useCallback(() => {
    setVersion((value) => value + 1);
    refresh();
  }, [refresh]);
  const adjust = useCreditAdjust(done);
  const f = useStayFormat(view);
  const record = view.record;
  const t = view.t;
  const language = view.labels.language;
  const money = (value: number) => formatCdf(value, language, 0);
  const count = (value: number) => formatNumber(value, language, 0);
  const fields: Field[] = record
    ? [
        { label: t('fields.assistant'), value: record.assistantEnabled ? t('fields.enabled') : t('fields.disabled') },
        { label: t('fields.owner'), value: record.ownerName },
        { label: t('fields.balance'), value: money(record.balanceCdf) },
        { label: t('fields.price'), value: `${money(record.cdfPerCredit)}${record.customPrice ? ` (${t('fields.custom')})` : ''}` },
        { label: t('fields.bought'), value: count(record.creditsBought) },
        { label: t('fields.granted'), value: count(record.creditsGranted) },
        { label: t('fields.removed'), value: count(record.creditsRemoved) },
        { label: t('fields.spentMonth'), value: `${count(record.creditsSpentMonth)} (${money(record.cdfSpentMonth)})` },
        { label: t('fields.tasksMonth'), value: count(record.tasksMonth) },
        { label: t('fields.tokensMonth'), value: count(record.tokensMonth) },
        { label: t('fields.tasksTotal'), value: count(record.tasksTotal) },
        { label: t('fields.tasksFailed'), value: count(record.tasksFailed) },
        { label: t('fields.lastActivity'), value: f.when(record.lastActivityAt ?? null) },
        { label: t('fields.termsUpdatedBy'), value: record.termsUpdatedByName },
        { label: t('fields.termsUpdatedAt'), value: f.when(record.termsUpdatedAt) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.balance'), value: money(record.balanceCdf), icon: <Wallet /> },
        { label: t('figures.spentMonth'), value: count(record.creditsSpentMonth), icon: <Coins /> },
        { label: t('figures.tasksMonth'), value: count(record.tasksMonth), icon: <ListChecks /> },
        { label: t('figures.tokensMonth'), value: count(record.tokensMonth), icon: <Activity /> },
      ]
    : [];
  return { view, record, fields, figures, adjust, version, canAdjust: can('plans.approve') && record !== null };
};
