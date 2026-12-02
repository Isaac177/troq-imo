import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { createDocumentType, updateDocumentType } from '@/services/documentTypes/documentTypes.api';
import { documentTypeBody, documentTypeFromRow, newDocumentType, validateDocumentType } from '@/utils/documentTypes/documentTypeDraft';
import { DOCUMENT_TYPE_ERROR_CODES, type DocumentType, type DocumentTypeDraft } from '@/types/documentTypes/documentTypes';

type Options = { onSaved: () => void };

export const useDocumentTypeEditor = ({ onSaved }: Options) => {
  const { t } = useTranslation('adminDocumentTypes');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DocumentTypeDraft>(newDocumentType);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setError(null);
    setDraft(newDocumentType());
    setOpen(true);
  };

  const openEdit = (row: DocumentType) => {
    setError(null);
    setDraft(documentTypeFromRow(row));
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setSaving(false);
    setError(null);
  };

  const patch = (changes: Partial<DocumentTypeDraft>) => setDraft((current) => ({ ...current, ...changes }));

  const save = async () => {
    const problem = validateDocumentType(draft);
    if (problem) {
      setError(translate(`errors.${problem}`));
      return;
    }
    setSaving(true);
    setError(null);
    const body = documentTypeBody(draft);
    const result = await (draft.code ? updateDocumentType(client, draft.code, body) : createDocumentType(client, body)).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      const code = result?.error ?? null;
      setError(code && (DOCUMENT_TYPE_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));
      return;
    }
    toast({ title: translate('saved'), tone: 'success' });
    close();
    onSaved();
  };

  return { open, isEdit: draft.code !== null, draft, saving, error, openCreate, openEdit, close, patch, save };
};

export type DocumentTypeEditor = ReturnType<typeof useDocumentTypeEditor>;
