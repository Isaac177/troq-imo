import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import type { SelectOption } from '@mungini/ui-web';
import { createTemplate, updateTemplate } from '@/services/catalog/catalog.api';
import { useCatalogError } from './useCatalogError';
import { INVENTORY_MODELS, TEMPLATE_STATUSES, type CatalogCategory, type CatalogTemplate, type CatalogTemplateInput } from '@/types/catalog/catalog';

const whole = (value: string) => Math.max(0, Math.round(Number(value) || 0));

type Options = {
  ownerChoices: SelectOption[];
  categories: CatalogCategory[];
  ownerNameOf: (ownerId: string) => string;
  french: boolean;
  onSaved: () => void;
};

export const useAdminTemplateEditor = ({ ownerChoices, categories, ownerNameOf, french, onSaved }: Options) => {
  const { t } = useTranslation('adminCatalog');
  const translate = t as unknown as (key: string) => string;
  const message = useCatalogError();
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<CatalogTemplate | null>(null);
  const [ownerId, setOwnerId] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [nameFr, setNameFr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionFr, setDescriptionFr] = useState('');
  const [categoryCode, setCategoryCode] = useState('');
  const [inventoryModel, setInventoryModel] = useState<string>(INVENTORY_MODELS[0]);
  const [maxAdults, setMaxAdults] = useState('2');
  const [maxChildren, setMaxChildren] = useState('0');
  const [bedrooms, setBedrooms] = useState('1');
  const [beds, setBeds] = useState('1');
  const [bathrooms, setBathrooms] = useState('1');
  const [baseNightlyAmount, setBaseNightlyAmount] = useState('0.00');
  const [status, setStatus] = useState<string>(TEMPLATE_STATUSES[0]);
  const [accessibility, setAccessibility] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const defaultCategory = () => categories.find((category) => category.active)?.code ?? categories[0]?.code ?? '';

  const openCreate = () => {
    setTarget(null);
    setOwnerId('');
    setNameEn('');
    setNameFr('');
    setDescriptionEn('');
    setDescriptionFr('');
    setCategoryCode(defaultCategory());
    setInventoryModel(INVENTORY_MODELS[0]);
    setMaxAdults('2');
    setMaxChildren('0');
    setBedrooms('1');
    setBeds('1');
    setBathrooms('1');
    setBaseNightlyAmount('0.00');
    setStatus(TEMPLATE_STATUSES[0]);
    setAccessibility([]);
    setFormError(null);
    setOpen(true);
  };

  const openEdit = (template: CatalogTemplate) => {
    setTarget(template);
    setOwnerId(template.ownerId);
    setNameEn(template.nameEn);
    setNameFr(template.nameFr);
    setDescriptionEn(template.descriptionEn);
    setDescriptionFr(template.descriptionFr);
    setCategoryCode(template.categoryCode);
    setInventoryModel(template.inventoryModel);
    setMaxAdults(String(template.maxAdults));
    setMaxChildren(String(template.maxChildren));
    setBedrooms(String(template.bedroomCount));
    setBeds(String(template.bedCount));
    setBathrooms(String(template.bathroomCount));
    setBaseNightlyAmount(template.baseNightlyAmount);
    setStatus(template.status);
    setAccessibility(template.accessibility);
    setFormError(null);
    setOpen(true);
  };

  const closeDialog = () => {
    setFormError(null);
    setOpen(false);
  };

  const amountValue = Number(baseNightlyAmount);
  const amountValid = Number.isFinite(amountValue) && amountValue >= 1 && amountValue <= 999999999;
  const namesValid = nameEn.trim().length > 0 && nameFr.trim().length > 0 && nameEn.trim().length <= 200 && nameFr.trim().length <= 200;
  const capacityValid = Number(maxAdults) >= 1 && Number(maxChildren) >= 0 && Number(bedrooms) >= 0 && Number(beds) >= 0 && Number(bathrooms) >= 0;
  const canSubmit = Boolean(ownerId && categoryCode && namesValid && amountValid && capacityValid && !busy);

  const submit = async () => {
    if (!canSubmit) {
      setFormError(translate('templates.invalidForm'));
      return;
    }
    setBusy(true);
    setFormError(null);
    const input: CatalogTemplateInput = {
      ownerId,
      categoryCode,
      inventoryModel,
      nameEn: nameEn.trim(),
      nameFr: nameFr.trim(),
      descriptionEn,
      descriptionFr,
      maxAdults: whole(maxAdults) || 1,
      maxChildren: whole(maxChildren),
      bedroomCount: whole(bedrooms),
      bedCount: whole(beds),
      bathroomCount: whole(bathrooms),
      accessibility,
      baseNightlyAmount,
      status,
      ...(target ? { expectedVersion: target.version } : {}),
    };
    const result = target
      ? await updateTemplate(client, target.id, input)
      : await createTemplate(client, input);
    setBusy(false);
    if (result.error || !result.data) {
      setFormError(message(result.error));
      return;
    }
    setOpen(false);
    onSaved();
  };

  const ownerOptions = target && !ownerChoices.some((option) => option.value === target.ownerId)
    ? [...ownerChoices, { value: target.ownerId, label: ownerNameOf(target.ownerId) }]
    : ownerChoices;
  const categoryOptions: SelectOption[] = categories
    .filter((category) => category.active || category.code === target?.categoryCode)
    .map((category) => ({ value: category.code, label: (french ? category.nameFr : category.nameEn) || category.nameEn || category.nameFr }));

  return {
    open,
    target,
    openCreate,
    openEdit,
    closeDialog,
    ownerId,
    setOwnerId,
    ownerOptions,
    ownerLocked: target !== null,
    nameEn,
    setNameEn,
    nameFr,
    setNameFr,
    descriptionEn,
    setDescriptionEn,
    descriptionFr,
    setDescriptionFr,
    categoryCode,
    setCategoryCode,
    categoryOptions,
    inventoryModel,
    setInventoryModel,
    modelOptions: INVENTORY_MODELS.map((value) => ({ value, label: translate(`inventoryModels.${value}`) })),
    maxAdults,
    setMaxAdults,
    maxChildren,
    setMaxChildren,
    bedrooms,
    setBedrooms,
    beds,
    setBeds,
    bathrooms,
    setBathrooms,
    baseNightlyAmount,
    setBaseNightlyAmount,
    status,
    setStatus,
    statusOptions: TEMPLATE_STATUSES.map((value) => ({ value, label: translate(`statuses.${value}`) })),
    busy,
    formError,
    canSubmit,
    submit: () => void submit(),
    labels: {
      createTitle: translate('templates.createTitle'),
      editTitle: translate('templates.editTitle'),
      formHint: translate('templates.formHint'),
      owner: translate('templates.owner'),
      ownerPlaceholder: translate('templates.ownerPlaceholder'),
      ownerEmpty: translate('templates.ownerEmpty'),
      nameEn: translate('templates.nameEn'),
      nameFr: translate('templates.nameFr'),
      descriptionEn: translate('templates.descriptionEn'),
      descriptionFr: translate('templates.descriptionFr'),
      category: translate('templates.category'),
      categoryPlaceholder: translate('templates.categoryPlaceholder'),
      categoryEmpty: translate('templates.categoryEmpty'),
      model: translate('templates.inventoryModel'),
      maxAdults: translate('templates.maxAdults'),
      maxChildren: translate('templates.maxChildren'),
      bedrooms: translate('templates.bedrooms'),
      beds: translate('templates.beds'),
      bathrooms: translate('templates.bathrooms'),
      amount: translate('templates.baseAmount'),
      amountHint: translate('templates.amountHint'),
      status: translate('templates.status'),
      save: translate('templates.save'),
      cancel: translate('templates.cancel'),
    },
  };
};

export type AdminTemplateEditorView = ReturnType<typeof useAdminTemplateEditor>;
