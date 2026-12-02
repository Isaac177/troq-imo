import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { createReportReason, updateReportReason } from '@/services/reportReasons/reportReasons.api';
import { reportReasonBody, reportReasonFromRow, newReportReason, validateReportReason } from '@/utils/reportReasons/reportReasonDraft';
import { REPORT_REASON_ERROR_CODES, type ReportReason, type ReportReasonDraft } from '@/types/reportReasons/reportReasons';

type Options = { onSaved: () => void };

export const useReportReasonEditor = ({ onSaved }: Options) => {
  const { t } = useTranslation('adminReportReasons');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ReportReasonDraft>(newReportReason);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setError(null);
    setDraft(newReportReason());
    setOpen(true);
  };

  const openEdit = (row: ReportReason) => {
    setError(null);
    setDraft(reportReasonFromRow(row));
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setSaving(false);
    setError(null);
  };

  const patch = (changes: Partial<ReportReasonDraft>) => setDraft((current) => ({ ...current, ...changes }));

  const save = async () => {
    const problem = validateReportReason(draft);
    if (problem) {
      setError(translate(`errors.${problem}`));
      return;
    }
    setSaving(true);
    setError(null);
    const body = reportReasonBody(draft);
    const result = await (draft.code ? updateReportReason(client, draft.code, body) : createReportReason(client, body)).catch(() => null);
    setSaving(false);
    if (!result?.data) {
      const code = result?.error ?? null;
      setError(code && (REPORT_REASON_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));
      return;
    }
    toast({ title: translate('saved'), tone: 'success' });
    close();
    onSaved();
  };

  return { open, isEdit: draft.code !== null, draft, saving, error, openCreate, openEdit, close, patch, save };
};

export type ReportReasonEditor = ReturnType<typeof useReportReasonEditor>;
