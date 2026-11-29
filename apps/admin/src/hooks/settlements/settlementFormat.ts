import { formatCdf, formatDateTime, formatDay, formatIsoDay, createNumberFormat } from '@mungini/utils';
import type { SettlementItem, SettlementItemLine, SettlementState } from '@/types/settlements/settlements';
import { SETTLEMENT_STATES } from '@/types/settlements/settlements';
import type { SettlementTranslate } from '@/hooks/settlements/useSettlementCopy';

export const settlementMoney = (value: string | number | null | undefined, language: string): string =>
  value === null || value === undefined ? '—' : formatCdf(value, language);

export const settlementPeriod = (periodFrom: string, periodTo: string): string => `${formatIsoDay(periodFrom)} – ${formatIsoDay(periodTo)}`;

export const settlementStateLabel = (translate: SettlementTranslate, value: string): string =>
  SETTLEMENT_STATES.includes(value as SettlementState) ? translate(`states.${value}`) : value;

export const settlementRate = (rateBps: number, language: string): string =>
  createNumberFormat(language, { style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(rateBps / 10000);

export const maskAccountNumber = (value: string): string => (value.length <= 4 ? value : `•••• ${value.slice(-4)}`);

export const settlementKeyLabel = (translate: SettlementTranslate, group: string, value: string): string => {
  const key = `${group}.${value}`;
  const label = translate(key);
  return label === key ? value : label;
};

export const settlementClock = (value: string | null | undefined, timezone: string): string => (value ? formatDateTime(value, timezone) : '—');

export const settlementDay = (value: string | null | undefined, timezone: string): string => (value ? formatDay(value, timezone) : '—');

export const settlementItemLines = (
  items: SettlementItem[],
  options: { translate: SettlementTranslate; language: string; timezone: string },
): SettlementItemLine[] =>
  items.map((item) => ({
    id: item.id,
    reference: item.reservationReference ?? options.translate('unavailableReference'),
    referenceMissing: !item.reservationReference,
    rateText: settlementRate(item.rateBps, options.language),
    baseText: settlementMoney(item.baseAmount, options.language),
    commissionText: settlementMoney(item.commissionAmount, options.language),
    earnedText: settlementDay(item.earnedAt, options.timezone),
  }));
