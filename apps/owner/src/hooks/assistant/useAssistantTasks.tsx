import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { StatusDot, type TableColumn } from '@mungini/ui-web';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { useAssistantLabels } from '@/hooks/assistant/useAssistantLabels';
import { IMAGE_TYPES, MAX_IMAGE_BYTES, readBase64 } from '@/utils/media/readBase64';
import { createAssistantTask, getAssistantStatus, listAssistantTasks } from '@/services/assistant/assistant.api';
import { listCities } from '@/services/properties/properties.api';
import type { AssistantTask } from '@/types/assistant/assistant';

const PAGE_SIZE = 10;
const MAX_ATTACHMENTS = 6;
const STATUSES = ['QUEUED', 'WORKING', 'NEEDS_INFORMATION', 'READY_FOR_REVIEW', 'COMPLETED', 'FAILED', 'CANCELLED'];
const TONES = { COMPLETED: 'success', READY_FOR_REVIEW: 'success', NEEDS_INFORMATION: 'warning', WORKING: 'warning', QUEUED: 'muted', CANCELLED: 'muted', FAILED: 'danger' } as const;

export const useAssistantTasks = () => {
  const labels = useAssistantLabels();
  const t = labels.translate;
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { session, client, city } = useSession();
  const owners = session?.owners ?? [];
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId ?? '');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AssistantTask[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [configured, setConfigured] = useState(true);
  const [timezone, setTimezone] = useState('UTC');
  const [request, setRequest] = useState('');
  const [allowSubmit, setAllowSubmit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const propertyId = params.get('property') ?? undefined;
  const offerId = params.get('post') ?? undefined;

  useEffect(() => {
    if (!owners.some((owner) => owner.ownerId === ownerId)) setOwnerId(owners[0]?.ownerId ?? '');
  }, [owners, ownerId]);

  useEffect(() => {
    setPage(1);
  }, [status]);

  useEffect(() => {
    let active = true;
    void getAssistantStatus(client).then((value) => {
      if (active) setConfigured(value);
    }).catch(() => undefined);
    void listCities(client).then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setTimezone(match.timezone);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await listAssistantTasks(client, status === 'all' ? '' : status, page, PAGE_SIZE);
      if (result.error || !result.data) {
        setError(labels.error(result.error));
        return;
      }
      setError(null);
      setItems(result.data.items);
      setTotal(result.data.total);
    } catch {
      setError(labels.error(null));
    } finally {
      setLoading(false);
    }
  }, [client, status, page, city]);

  useEffect(() => {
    void load();
  }, [load]);

  const submit = async () => {
    if (!ownerId || !request.trim()) return;
    setBusy(true);
    setError(null);
    let attachments: { fileName: string; mimeType: string; contentBase64: string }[];
    try {
      attachments = await Promise.all(files.map(async (file) => ({ fileName: file.name, mimeType: file.type, contentBase64: await readBase64(file) })));
    } catch {
      setBusy(false);
      setError(labels.error('AGENT_ATTACHMENT_INVALID'));
      return;
    }
    const result = await createAssistantTask(client, { ownerId, request: request.trim(), propertyId, offerId, locale: labels.language, allowSubmit, attachments });
    setBusy(false);
    if (result.error || !result.data) {
      setError(labels.error(result.error));
      return;
    }
    navigate(`/assistant/tasks/${encodeURIComponent(result.data.id)}`);
  };

  const columns: TableColumn<AssistantTask>[] = [
    {
      key: 'request',
      header: t('request'),
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{row.request}</p>
          <p className="text-label text-muted-foreground sm:hidden"><StatusDot tone={TONES[row.status as keyof typeof TONES] ?? 'muted'} label={labels.status(row.status)} /></p>
        </div>
      ),
    },
    { key: 'status', header: t('status'), hideBelow: 'sm', cell: (row) => <StatusDot tone={TONES[row.status as keyof typeof TONES] ?? 'muted'} label={labels.status(row.status)} /> },
    { key: 'updated', header: t('updated'), hideBelow: 'md', cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatDateTime(row.updatedAt, timezone)}</span> },
  ];

  return {
    labels, owners, ownerId, setOwnerId, status, setStatus, page, setPage, pageSize: PAGE_SIZE, items, total, loading, error, configured, columns,
    files, maxAttachments: MAX_ATTACHMENTS,
    addFiles: (picked: File[]) => {
      const valid = picked.filter((file) => IMAGE_TYPES.includes(file.type) && file.size <= MAX_IMAGE_BYTES);
      if (valid.length < picked.length) setError(labels.error('AGENT_ATTACHMENT_INVALID'));
      setFiles((current) => [...current, ...valid].slice(0, MAX_ATTACHMENTS));
    },
    removeFile: (index: number) => setFiles((current) => current.filter((_, position) => position !== index)),
    request, setRequest, allowSubmit, setAllowSubmit, busy, submit,
    hasContext: Boolean(propertyId || offerId),
    contextLabel: propertyId ? t('contextProperty') : offerId ? t('contextPost') : '',
    clearContext: () => setParams({}, { replace: true }),
    statusOptions: [{ value: 'all', label: t('filterAll') }, ...STATUSES.map((value) => ({ value, label: labels.status(value) }))],
    ownerOptions: owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName })),
    openTask: (task: AssistantTask) => navigate(`/assistant/tasks/${encodeURIComponent(task.id)}`),
  };
};
