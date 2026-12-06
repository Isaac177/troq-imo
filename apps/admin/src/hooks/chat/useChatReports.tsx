import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { StatusDot, type TableColumn } from '@mungini/ui-web';
import { formatDateTime } from '@mungini/utils';
import { useCityTimezone } from '@/hooks/posts/useCityTimezone';
import { getChatReport, listChatReports, resolveChatReport } from '@/services/chat/reports.api';
import type { ChatReport, ChatReportDetail } from '@/types/chat/reports';
import NameCell from '@/components/table/NameCell';

type Copy = (key: string) => string;

const PAGE_SIZE = 10;
const STATUSES = ['OPEN', 'DISMISSED', 'ACTIONED'];
const TONES = { OPEN: 'warning', DISMISSED: 'muted', ACTIONED: 'success' } as const;

export type ChatReportsView = ReturnType<typeof useChatReports>;

export const useChatReports = () => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'chat') as unknown as Copy;
  const chat = (key: string) => t(`reports.${key}`);
  const { client, city } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const timezone = useCityTimezone();
  const [status, setStatus] = useState('OPEN');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<ChatReport[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [detail, setDetail] = useState<ChatReportDetail | null>(null);
  const [opening, setOpening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setPage(1);
  }, [status, city]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    void listChatReports(client, status === 'all' ? '' : status, page, PAGE_SIZE)
      .then((result) => {
        if (!active) return;
        setRows(result.items);
        setTotal(result.total);
      })
      .catch(() => {
        if (!active) return;
        setError(true);
        setRows([]);
        setTotal(0);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [client, city, status, page, reload]);

  const open = useCallback(
    async (report: ChatReport) => {
      setOpening(true);
      setFormError(false);
      try {
        setDetail(await getChatReport(client, report.id));
      } catch {
        setError(true);
      } finally {
        setOpening(false);
      }
    },
    [client],
  );

  const reopen = (location.state as { open?: string } | null)?.open;

  useEffect(() => {
    if (!reopen) return;
    void open({ id: reopen } as ChatReport);
    navigate(location.pathname, { replace: true, state: null });
  }, [reopen]);

  const resolve = async (outcome: 'DISMISSED' | 'ACTIONED') => {
    if (!detail) return;
    setBusy(true);
    setFormError(false);
    try {
      await resolveChatReport(client, detail.report.id, outcome);
      setDetail(null);
      setNotice(chat('saved'));
      setReload((value) => value + 1);
    } catch {
      setFormError(true);
    } finally {
      setBusy(false);
    }
  };

  const statusLabel = (value: string) => chat(`status${value}`);
  const reasonLabel = (value: string) => t(`safety.reason${value}`);

  const columns: TableColumn<ChatReport>[] = [
    {
      key: 'who',
      header: chat('reporter'),
      className: 'max-w-0',
      cell: (row) => (
        <div className="min-w-0">
          <NameCell name={row.reporterName ?? chat('unknown')} userId={row.reporterUserId} className="text-foreground" />
          <p className="truncate text-label text-muted-foreground">{reasonLabel(row.reasonCode)}</p>
          <div className="text-label sm:hidden"><StatusDot tone={TONES[row.status as keyof typeof TONES] ?? 'muted'} label={statusLabel(row.status)} /></div>
        </div>
      ),
    },
    { key: 'reported', header: chat('reported'), hideBelow: 'sm', cell: (row) => <NameCell name={row.reportedName ?? chat('unknown')} userId={row.reportedUserId} className="font-normal" /> },
    { key: 'reason', header: chat('reason'), hideBelow: 'md', cell: (row) => reasonLabel(row.reasonCode) },
    { key: 'status', header: chat('status'), hideBelow: 'sm', cell: (row) => <StatusDot tone={TONES[row.status as keyof typeof TONES] ?? 'muted'} label={statusLabel(row.status)} /> },
    { key: 'date', header: chat('date'), hideBelow: 'md', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.createdAt, timezone)}</span> },
  ];

  return {
    status,
    setStatus,
    statusOptions: [{ value: 'all', label: chat('allStatuses') }, ...STATUSES.map((value) => ({ value, label: statusLabel(value) }))],
    rows,
    total,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    loading: loading || opening,
    error,
    notice,
    columns,
    open: (report: ChatReport) => navigate(`/message-reports/${report.id}`),
    detail,
    close: () => setDetail(null),
    canResolve: detail?.report.status === 'OPEN',
    busy,
    formError,
    resolve,
    openConversation: () => {
      if (detail) navigate(`/messages?conversation=${detail.report.conversationId}`);
    },
    messages: (detail?.messages ?? []).map((message) => ({
      id: message.id,
      side: message.senderSide,
      name: message.senderName ?? message.senderSide,
      body: message.body,
      time: formatDateTime(message.createdAt, timezone),
      flagged: message.id === detail?.report.messageId,
    })),
    reportedReason: detail ? reasonLabel(detail.report.reasonCode) : '',
    reportedAt: detail ? formatDateTime(detail.report.createdAt, timezone) : '',
    labels: {
      title: chat('title'),
      subtitle: chat('subtitle'),
      empty: chat('empty'),
      status: chat('status'),
      reporter: chat('reporter'),
      reported: chat('reported'),
      reason: chat('reason'),
      date: chat('date'),
      note: chat('note'),
      messages: chat('messages'),
      dismiss: chat('dismiss'),
      actioned: chat('actioned'),
      openConversation: chat('openConversation'),
      close: chat('close'),
      failed: chat('failed'),
      noMessages: chat('noMessages'),
      unknown: chat('unknown'),
      load: t('threadError'),
    },
  };
};
