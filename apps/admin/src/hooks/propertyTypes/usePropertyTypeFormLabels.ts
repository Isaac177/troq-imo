import { useTranslation } from '@mungini/i18n';
import { PROPERTY_TYPE_FIELDS } from '@/types/propertyTypes/propertyTypes';

export const usePropertyTypeFormLabels = (isEdit: boolean) => {
  const { t } = useTranslation('adminPropertyTypes');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const images = useTranslation('adminCatalogImages').t as unknown as (key: string) => string;
  const f = (key: string) => translate(`form.${key}`);
  return {
    f,
    image: images('label'),
    title: f(isEdit ? 'editTitle' : 'createTitle'),
    description: f(isEdit ? 'editDescription' : 'createDescription'),
    fieldsCount: (count: number) => translate('form.fieldsCount', { count }),
    fieldRows: PROPERTY_TYPE_FIELDS.map((field) => ({ field, label: translate(`fields.${field}`) })),
  };
};
