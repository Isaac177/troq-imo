import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import type { SelectOption } from '@mungini/ui-web';
import { createCategory, updateCategory } from '@/services/catalog/catalog.api';
import { useCatalogError } from './useCatalogError';
import { CATEGORY_ICON_NAMES, type CatalogCategory, type CatalogCategoryInput } from '@/types/catalog/catalog';

const iconLabel = (name: string) => `categories.icons.${name}`;

export const useCategoryEditor = (onSaved: () => void) => {
  const { t } = useTranslation('adminCatalog');
  const translate = t as unknown as (key: string) => string;
  const message = useCatalogError();
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<CatalogCategory | null>(null);
  const [nameEn, setNameEn] = useState('');
  const [nameFr, setNameFr] = useState('');
  const [icon, setIcon] = useState<string>(CATEGORY_ICON_NAMES[0]);
  const [sortOrder, setSortOrder] = useState('');
  const [active, setActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const openCreate = () => {
    setTarget(null);
    setNameEn('');
    setNameFr('');
    setIcon(CATEGORY_ICON_NAMES[0]);
    setSortOrder('');
    setActive(true);
    setFormError(null);
    setOpen(true);
  };

  const openEdit = (category: CatalogCategory) => {
    setTarget(category);
    setNameEn(category.nameEn);
    setNameFr(category.nameFr);
    setIcon(category.icon);
    setSortOrder(String(category.sortOrder));
    setActive(category.active);
    setFormError(null);
    setOpen(true);
  };

  const closeDialog = () => {
    setFormError(null);
    setOpen(false);
  };

  const orderValid = sortOrder.trim() === '' || (Number.isInteger(Number(sortOrder)) && Number(sortOrder) >= 0);
  const namesValid = nameEn.trim().length > 0 && nameFr.trim().length > 0 && nameEn.trim().length <= 80 && nameFr.trim().length <= 80;
  const canSubmit = Boolean(namesValid && orderValid && !busy);

  const submit = async () => {
    if (!canSubmit) {
      setFormError(translate('categories.invalidForm'));
      return;
    }
    setBusy(true);
    setFormError(null);
    const input: CatalogCategoryInput = {
      nameEn: nameEn.trim(),
      nameFr: nameFr.trim(),
      icon,
      active,
      ...(sortOrder.trim() === '' ? {} : { sortOrder: Number(sortOrder) }),
    };
    const result = target
      ? await updateCategory(client, target.code, input)
      : await createCategory(client, input);
    setBusy(false);
    if (result.error || !result.data) {
      setFormError(message(result.error));
      return;
    }
    setOpen(false);
    onSaved();
  };

  const iconOptions: SelectOption[] = [
    ...(target && !(CATEGORY_ICON_NAMES as readonly string[]).includes(target.icon)
      ? [{ value: target.icon, label: translate('categories.currentIcon') }]
      : []),
    ...CATEGORY_ICON_NAMES.map((name) => ({ value: name, label: translate(iconLabel(name)) })),
  ];

  return {
    open,
    target,
    openCreate,
    openEdit,
    closeDialog,
    nameEn,
    setNameEn,
    nameFr,
    setNameFr,
    icon,
    setIcon,
    iconOptions,
    sortOrder,
    setSortOrder,
    active,
    setActive,
    busy,
    formError,
    canSubmit,
    submit: () => void submit(),
    labels: {
      createTitle: translate('categories.createTitle'),
      editTitle: translate('categories.editTitle'),
      formHint: translate('categories.formHint'),
      nameEn: translate('categories.nameEn'),
      nameFr: translate('categories.nameFr'),
      icon: translate('categories.icon'),
      sortOrder: translate('categories.sortOrder'),
      sortOrderHint: translate('categories.sortOrderHint'),
      active: translate('categories.active'),
      activeHint: translate('categories.activeHint'),
      code: translate('categories.code'),
      codeGenerated: translate('categories.codeGenerated'),
      codeReadOnly: translate('categories.codeReadOnly'),
      save: translate('categories.save'),
      cancel: translate('categories.cancel'),
    },
  };
};

export type CategoryEditorView = ReturnType<typeof useCategoryEditor>;
