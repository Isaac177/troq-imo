import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { useApplyImage } from '@/hooks/catalogImages/useApplyImage';
import { dropImage, pickImage } from '@/utils/catalogImages/imageDraft';
import { createPropertyType, updatePropertyType } from '@/services/propertyTypes/propertyTypes.api';
import { newPropertyType, propertyTypeBody, propertyTypeFromRow, validatePropertyType } from '@/utils/propertyTypes/propertyTypeDraft';
import { PROPERTY_TYPE_ERROR_CODES, type PropertyType, type PropertyTypeDraft } from '@/types/propertyTypes/propertyTypes';

type Options = { onSaved: () => void };

export const usePropertyTypeEditor = ({ onSaved }: Options) => {
  const { t } = useTranslation('adminPropertyTypes');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const applyImage = useApplyImage('propertyType');
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<PropertyTypeDraft>(newPropertyType);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setError(null);
    setDraft(newPropertyType());
    setOpen(true);
  };

  const openEdit = (row: PropertyType) => {
    setError(null);
    setDraft(propertyTypeFromRow(row));
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setSaving(false);
    setError(null);
  };

  const patch = (changes: Partial<PropertyTypeDraft>) => setDraft((current) => ({ ...current, ...changes }));

  const pickFile = (file: File) => patch(pickImage(file));

  const dropFile = () => patch(dropImage(draft));

  const toggleField = (field: string) => setDraft((current) => (current.fields.includes(field)
    ? { ...current, fields: current.fields.filter((item) => item !== field), requiredFields: current.requiredFields.filter((item) => item !== field) }
    : { ...current, fields: [...current.fields, field] }));

  const toggleRequired = (field: string) => setDraft((current) => ({
    ...current,
    requiredFields: current.requiredFields.includes(field) ? current.requiredFields.filter((item) => item !== field) : [...current.requiredFields, field],
  }));

  const save = async () => {
    const problem = validatePropertyType(draft);
    if (problem) {
      setError(translate(`errors.${problem}`));
      return;
    }
    setSaving(true);
    setError(null);
    const body = propertyTypeBody(draft);
    const result = await (draft.code ? updatePropertyType(client, draft.code, body) : createPropertyType(client, body)).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      const code = result?.error ?? null;
      setError(code && (PROPERTY_TYPE_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));
      return;
    }
    await applyImage(result.data.code, draft);
    toast({ title: translate('saved'), tone: 'success' });
    close();
    onSaved();
  };

  return { open, isEdit: draft.code !== null, draft, saving, error, openCreate, openEdit, close, patch, toggleField, toggleRequired, save, pickFile, dropFile };
};

export type PropertyTypeEditor = ReturnType<typeof usePropertyTypeEditor>;
