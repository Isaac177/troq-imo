import { useState } from 'react';
import { Pencil, Power, PowerOff } from 'lucide-react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast, type ActionItem } from '@mungini/ui-web';
import { updateReportReason } from '@/services/reportReasons/reportReasons.api';
import { rowBody } from '@/utils/reportReasons/reportReasonDraft';
import { reportReasonColumns } from './reportReasonColumns';
import { useReportReasonEditor } from './useReportReasonEditor';
import { useReportReasonList } from './useReportReasonList';
import { REPORT_REASON_ERROR_CODES, REPORT_REASON_STATUSES, type ReportReason } from '@/types/reportReasons/reportReasons';

const isFailureCode = (code: string | null) => code === 'FORBIDDEN' || code === 'PERMISSION_MISSING';

export const useAdminReportReasons = () => {
  const { t, i18n } = useTranslation('adminReportReasons');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const french = i18n.language.startsWith('fr');
  const nameOf = (row: ReportReason) => (french ? row.nameFr : row.nameEn);
  const [refreshToken, setRefreshToken] = useState(0);
  const refresh = () => setRefreshToken((value) => value + 1);
  const list = useReportReasonList(refreshToken);
  const editor = useReportReasonEditor({ onSaved: refresh });
  const [retiring, setRetiring] = useState<ReportReason | null>(null);
  const [busy, setBusy] = useState(false);

  const setActive = async (row: ReportReason, active: boolean) => {
    const result = await updateReportReason(client, row.code, rowBody(row, active)).catch(() => null);
    if (!result?.data) {
      const code = result?.error ?? null;
      toast({ title: translate(code && (REPORT_REASON_ERROR_CODES as readonly string[]).includes(code) ? `errors.${code}` : 'errors.generic'), tone: 'danger' });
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

  const rowActions = (row: ReportReason): ActionItem[] => [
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
    locale: french ? 'fr' : 'en',
    columns: reportReasonColumns(translate, nameOf),
    statusOptions: [{ value: 'all', label: translate('allStates') }, ...REPORT_REASON_STATUSES.map((value) => ({ value, label: translate(`states.${value}`) }))],
    labels: {
      title: translate('title'),
      subtitle: translate('subtitle'),
      search: translate('search'),
      status: translate('status'),
      newItem: translate('newReason'),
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

export type AdminReportReasonsView = ReturnType<typeof useAdminReportReasons>;
