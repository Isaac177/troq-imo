export const parseAmountText = (text: string): number | null => {
  if (text === '') return null;
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : null;
};

export const amountTextOf = (value: number | null | undefined): string => (value === null || value === undefined ? '' : `${value}`);
