import { useTranslation } from '@mungini/i18n';
import { MOUNT_REQUIRED } from '@/types/categories/mounts';

export const useMountFormLabels = (isEdit: boolean) => {
  const { t } = useTranslation('adminCategoryRules');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  return {
    title: translate(isEdit ? 'attributes.form.editTitle' : 'attributes.form.createTitle'),
    description: translate('attributes.form.description'),
    target: translate('attributes.form.target'),
    targetItems: [
      { value: 'attribute', label: translate('attributes.form.targetAttribute') },
      { value: 'group', label: translate('attributes.form.targetGroup') },
    ],
    attribute: translate('attributes.form.attribute'),
    attributePlaceholder: translate('attributes.form.attributePlaceholder'),
    attributeSearch: translate('attributes.form.attributeSearch'),
    attributeEmpty: translate('attributes.form.attributeEmpty'),
    group: translate('attributes.form.group'),
    groupPlaceholder: translate('attributes.form.groupPlaceholder'),
    required: translate('attributes.form.required'),
    requiredOptions: MOUNT_REQUIRED.map((value) => ({ value, label: translate(`attributes.required.${value}`) })),
    position: translate('attributes.form.position'),
    positionHelp: translate('attributes.form.positionHelp'),
    showOnCard: translate('attributes.form.showOnCard'),
    cardPosition: translate('attributes.form.cardPosition'),
    cardPositionOptions: ['1', '2', '3'].map((value) => ({ value, label: value })),
    showOnDetail: translate('attributes.form.showOnDetail'),
    filterPosition: translate('attributes.form.filterPosition'),
    filterHelp: translate('attributes.form.filterHelp'),
    excluded: translate('attributes.form.excluded'),
    excludedHelp: translate('attributes.form.excludedHelp'),
    cancel: translate('form.cancel'),
    save: translate('form.save'),
  };
};
