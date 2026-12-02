import type { RankingSetting } from '@/types/searchRanking/searchRanking';

export type Draft = Record<string, string>;

export const toDraft = (items: RankingSetting[]): Draft => Object.fromEntries(items.map((item) => [item.key, String(item.value)]));

export const parsed = (text: string | undefined) => {
  const trimmed = (text ?? '').trim();
  return trimmed === '' ? Number.NaN : Number(trimmed);
};

export const isValid = (item: RankingSetting, draft: Draft) => {
  const value = parsed(draft[item.key]);
  return Number.isFinite(value) && value >= item.min && value <= item.max;
};

export const changedValues = (items: RankingSetting[], draft: Draft): Record<string, number> =>
  Object.fromEntries(items.filter((item) => parsed(draft[item.key]) !== item.value).map((item) => [item.key, parsed(draft[item.key])]));
