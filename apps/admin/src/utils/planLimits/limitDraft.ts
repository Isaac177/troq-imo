import { MAX_ACTIVE_LIMIT, MAX_ITEMS, MAX_WEIGHT, type LimitRowDraft, type PlanCategoryLimit, type PlanLimitsBody } from '@/types/planLimits/planLimits';

export const rowFromLimit = (item: PlanCategoryLimit): LimitRowDraft => ({
  categoryId: item.categoryId,
  path: item.categoryPath,
  nameEn: item.nameEn ?? null,
  nameFr: item.nameFr ?? null,
  weight: String(item.weight),
  limit: item.activeLimit === null || item.activeLimit === undefined ? '' : String(item.activeLimit),
});

export const newRow = (categoryId: string, path: string, name: string): LimitRowDraft => ({ categoryId, path, nameEn: name, nameFr: name, weight: '1', limit: '' });

export const sortRows = (rows: LimitRowDraft[]): LimitRowDraft[] => [...rows].sort((left, right) => left.path.localeCompare(right.path));

const weightValue = (row: LimitRowDraft) => Number(row.weight.trim());

export const validateRows = (rows: LimitRowDraft[]): string | null => {
  if (rows.length > MAX_ITEMS) return 'tooMany';
  for (const row of rows) {
    const weight = weightValue(row);
    if (row.weight.trim() === '' || !Number.isFinite(weight) || weight < 0 || weight > MAX_WEIGHT || Math.abs(weight * 100 - Math.round(weight * 100)) > 1e-6) return 'weightInvalid';
    if (row.limit.trim() !== '') {
      const limit = Number(row.limit);
      if (!Number.isInteger(limit) || limit < 0 || limit > MAX_ACTIVE_LIMIT) return 'limitInvalid';
    }
  }
  return null;
};

export const rowsBody = (rows: LimitRowDraft[], expectedVersion: number): PlanLimitsBody => ({
  expectedVersion,
  items: rows.map((row) => ({
    categoryId: row.categoryId,
    weight: weightValue(row),
    activeLimit: row.limit.trim() === '' ? null : Number(row.limit),
  })),
});
