import { useTranslation } from '@mungini/i18n';


export const useCategoryFormLabels = (isEdit: boolean) => {
  const { t } = useTranslation('adminCategories');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const images = useTranslation('adminCatalogImages').t as unknown as (key: string) => string;
  return {
    image: images('label'),
    title: translate(isEdit ? 'form.editTitle' : 'form.createTitle'),
    dialogDescription: translate(isEdit ? 'form.editDescription' : 'form.createDescription'),
    language: translate('form.language'),
    name: translate('form.name'),
    shortName: translate('form.shortName'),
    description: translate('form.descriptionField'),
    seoTitle: translate('form.seoTitle'),
    seoDescription: translate('form.seoDescription'),
    slug: translate('form.slug'),
    slugHelp: translate('form.slugHelp'),
    slugLocked: translate('form.slugLocked'),
    status: translate('form.status'),
    icon: translate('form.icon'),
    iconSearch: translate('form.iconSearch'),
    iconEmpty: translate('form.iconEmpty'),
    iconCaption: translate('form.iconCaption'),
    loading: translate('form.loading'),
    cancel: translate('form.cancel'),
    save: translate('form.save'),
    statusOptions: [
      { value: 'ACTIVE', label: translate('states.ACTIVE') },
      { value: 'HIDDEN', label: translate('states.HIDDEN') },
    ],
  };
};

export type CategoryFormLabels = ReturnType<typeof useCategoryFormLabels>;
