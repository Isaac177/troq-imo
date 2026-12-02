import { useState } from 'react';
import { Pencil, Power, PowerOff } from 'lucide-react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast, type ActionItem } from '@mungini/ui-web';
import { updateDocumentType } from '@/services/documentTypes/documentTypes.api';
import { rowBody } from '@/utils/documentTypes/documentTypeDraft';
import { documentTypeColumns } from './documentTypeColumns';
import { useDocumentTypeEditor } from './useDocumentTypeEditor';
import { useDocumentTypeList } from './useDocumentTypeList';
import { DOCUMENT_TYPE_ERROR_CODES, DOCUMENT_TYPE_STATUSES, type DocumentType } from '@/types/documentTypes/documentTypes';

const isFailureCode = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

export const useAdminDocumentTypes = () => {
  const { t, i18n } = useTranslation('adminDocumentTypes');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const french = i18n.language.startsWith('fr');
  const nameOf = (row: DocumentType) => (french ? row.nameFr : row.nameEn);
  const [refreshToken, setRefreshToken] = useState(0);
  const refresh = () => setRefreshToken((value) => value + 1);
  const list = useDocumentTypeList(refreshToken);
  const editor = useDocumentTypeEditor({ onSaved: refresh });
  const [retiring, setRetiring] = useState<DocumentType | null>(null);
  const [busy, setBusy] = useState(false);

  const setActive = async (row: DocumentType, active: boolean) => {
    const result = await updateDocumentType(client, row.code, rowBody(row, active)).catch(() => null);
    if (!result?.data) {
      const code = result?.error ?? null;
      toast({ title: translate(code && (DOCUMENT_TYPE_ERROR_CODES as readonly string[]).includes(code) ? `errors.${code}` : 'errors.generic'), tone: 'danger' });
      return;
    }
    toast({ title: translate(active ? 'activated' : 'retired'), tone: 'success' });
    refresh();
  };

  const confirmRetire = async () => {
    if (!retiring) return;
    setBusy(true);
    await setActive(retiring, false);
    setBusy(false);
    setRetiring(null);
  };

  const rowActions = (row: DocumentType): ActionItem[] => [
    { key: 'edit', label: translate('actions.edit'), icon: <Pencil />, onSelect: () => editor.openEdit(row) },
    row.active
      ? { key: 'retire', label: translate('actions.retire'), icon: <PowerOff />, onSelect: () => setRetiring(row), destructive: true, separatorBefore: true }
      : { key: 'activate', label: translate('actions.activate'), icon: <Power />, onSelect: () => void setActive(row, true), separatorBefore: true },
  ];

  const forbidden = isFailureCode(list.error);

  return {
    ...list,
    forbidden,
    error: forbidden || !list.error ? null : translate('errors.generic'),
    editor,
    rowActions,
    retiring,
    busy,
    cancelRetire: () => setRetiring(null),
    confirmRetire,
    columns: documentTypeColumns(translate, nameOf),
    statusOptions: [{ value: 'all', label: translate('allStates') }, ...DOCUMENT_TYPE_STATUSES.map((value) => ({ value, label: translate(`states.${value}`) }))],
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      search: translate('search'),
      status: translate('status'),
      newItem: translate('newType'),
      table: translate('table'),
      empty: translate(list.search ? 'emptySearch' : 'empty'),
      emptyHint: translate(list.search ? 'emptySearchHint' : 'emptyHint'),
      forbidden: translate('forbidden'),
      forbiddenHint: translate('forbiddenHint'),
      retireTitle: translate('retireTitle'),
      retireBody: translate('retireBody', { name: retiring ? nameOf(retiring) : '' }),
      retireConfirm: translate('actions.retire'),
    },
  };
};

export type AdminDocumentTypesView = ReturnType<typeof useAdminDocumentTypes>;
