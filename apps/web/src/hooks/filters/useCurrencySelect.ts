import { useFilterLabels } from '@/hooks/filters/useFilterLabels';
import { useFilterParams } from '@/hooks/filters/useFilterParams';

const OPTIONS = [
  { value: 'CDF', label: 'CDF' },
  { value: 'USD', label: 'USD' },
];

export const useCurrencySelect = () => {
  const labels = useFilterLabels();
  const params = useFilterParams();
  return { options: OPTIONS, value: params.read('currency') || 'CDF', label: labels.currency, change: params.setCurrency };
};
