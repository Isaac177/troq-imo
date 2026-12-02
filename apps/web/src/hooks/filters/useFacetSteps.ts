import { useTranslation } from '@mungini/i18n';
import { useFilterParams } from '@/hooks/filters/useFilterParams';

type Translate = (key: string) => string;

export const useFacetSteps = (minParam: string, maxParam: string, steps: number[]) => {
  const { i18n } = useTranslation();
  const params = useFilterParams();
  const t = i18n.getFixedT(i18n.language, 'guestFilters') as unknown as Translate;
  const current = params.read(minParam);

  const options = [
    { value: '', label: t('any') },
    ...steps.map((step) => ({ value: String(step), label: `${step}+` })),
  ];

  const exact = !params.read(maxParam) && options.some((option) => option.value !== '' && option.value === current);

  return {
    options: options.map((option) => ({ ...option, selected: option.value === '' ? !exact : option.value === current && exact })),
    choose: (value: string) => params.setRange(minParam, maxParam, value, ''),
  };
};
