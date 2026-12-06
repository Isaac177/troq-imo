import type { BarRow, ColumnRow } from '@/types/insights/charts';
import { shortDay } from './format';

export const toBars = <T extends { key: string }>(items: T[], value: (item: T) => number, label: (item: T) => string, display?: (item: T) => string): BarRow[] => {
  const peak = Math.max(1, ...items.map(value));
  return items.map((item) => ({ key: item.key, label: label(item), value: value(item), display: display ? display(item) : String(value(item)), share: value(item) / peak }));
};

export const toColumns = <T extends { day: string }>(items: T[], value: (item: T) => number): ColumnRow[] =>
  items.map((item) => ({ key: item.day, label: shortDay(item.day), value: value(item) }));

export const labelEveryFor = (count: number): number => Math.max(1, Math.ceil(count / 8));

export const daysChoices = [7, 14, 30, 90, 365];
