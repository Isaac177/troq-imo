import { useCallback, useEffect, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@mungini/session';
import { useAssistantLabels } from '@/hooks/assistant/useAssistantLabels';
import { useDictation } from '@/hooks/assistant/useDictation';
import { createAssistantBatch, createAssistantTask, getAssistantStatus } from '@/services/assistant/assistant.api';
import { IMAGE_TYPES, MAX_IMAGE_BYTES, readBase64 } from '@/utils/media/readBase64';

const MAX_ATTACHMENTS = 6;
const ROTATE_MS = 4500;
const EXAMPLE_KEYS = ['examples.one', 'examples.two', 'examples.three', 'examples.four'];

export type ComposerOptions = {
  propertyId?: string;
  offerId?: string;
  question?: { id: string; prompt: string } | null;
  onAnswer?: (text: string) => Promise<boolean>;
  onChanged?: () => void;
  onClearContext?: () => void;
};

export const useAssistantComposer = (options: ComposerOptions) => {
  const labels = useAssistantLabels();
  const t = labels.translate;
  const navigate = useNavigate();
  const { session, client } = useSession();
  const owners = session?.owners ?? [];
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId ?? '');
  const [request, setRequest] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [allowSubmit, setAllowSubmit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [configured, setConfigured] = useState(true);
  const [propertyIds, setPropertyIds] = useState<string[]>([]);
  const [exampleIndex, setExampleIndex] = useState(0);
  const answering = Boolean(options.question && options.onAnswer);

  useEffect(() => {
    if (!owners.some((owner) => owner.ownerId === ownerId)) setOwnerId(owners[0]?.ownerId ?? '');
  }, [owners, ownerId]);

  useEffect(() => {
    let active = true;
    void getAssistantStatus(client).then((value) => {
      if (active) setConfigured(value);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client]);

  useEffect(() => {
    if (request || answering) return;
    const timer = window.setInterval(() => setExampleIndex((value) => (value + 1) % EXAMPLE_KEYS.length), ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [request, answering]);

  const appendText = useCallback((text: string) => setRequest((current) => (current ? `${current} ${text}` : text)), []);
  const dictation = useDictation(labels.language, appendText);

  const toAttachments = () => Promise.all(files.map(async (file) => ({ fileName: file.name, mimeType: file.type, contentBase64: await readBase64(file) })));

  const sendAnswer = async () => {
    const ok = await options.onAnswer?.(request.trim());
    if (ok) setRequest('');
  };

  const sendBatch = async () => {
    const result = await createAssistantBatch(client, { ownerId, request: request.trim(), propertyIds, locale: labels.language, allowSubmit });
    if (result.error || !result.data) {
      setError(labels.error(result.error));
      return;
    }
    setRequest('');
    setPropertyIds([]);
    setNotice(t('batchCreated'));
    options.onChanged?.();
  };

  const sendSingle = async () => {
    let attachments: { fileName: string; mimeType: string; contentBase64: string }[];
    try {
      attachments = await toAttachments();
    } catch {
      setError(labels.error('AGENT_ATTACHMENT_INVALID'));
      return;
    }
    const result = await createAssistantTask(client, { ownerId, request: request.trim(), propertyId: options.propertyId, offerId: options.offerId, locale: labels.language, allowSubmit, attachments });
    if (result.error || !result.data) {
      setError(labels.error(result.error));
      return;
    }
    setRequest('');
    setFiles([]);
    navigate(`/assistant/tasks/${encodeURIComponent(result.data.id)}`);
  };

  const submit = async () => {
    if (busy || (!request.trim() && (answering || files.length === 0 || propertyIds.length > 0))) return;
    setBusy(true);
    setError(null);
    setNotice('');
    try {
      if (answering) await sendAnswer();
      else if (propertyIds.length > 0) await sendBatch();
      else if (ownerId) await sendSingle();
    } catch {
      setError(labels.error(null));
    } finally {
      setBusy(false);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit();
    }
  };

  const hasContext = Boolean(options.propertyId || options.offerId);
  return {
    labels, owners, ownerId, setOwnerId, request, setRequest, files, allowSubmit, setAllowSubmit, busy, error, notice, configured, submit, onKeyDown,
    answering, dictation, propertyIds, setPropertyIds, maxAttachments: MAX_ATTACHMENTS,
    ownerOptions: owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName })),
    placeholder: answering ? t('answerPlaceholder') : t(EXAMPLE_KEYS[exampleIndex] ?? EXAMPLE_KEYS[0] ?? ''),
    placeholderKey: answering ? 'answer' : EXAMPLE_KEYS[exampleIndex],
    canSend: configured && (Boolean(request.trim()) || (!answering && files.length > 0 && propertyIds.length === 0)) && Boolean(ownerId) && !busy,
    hasContext, contextLabel: options.propertyId ? t('contextProperty') : options.offerId ? t('contextPost') : '',
    clearContext: options.onClearContext,
    addFiles: (picked: File[]) => {
      const valid = picked.filter((file) => IMAGE_TYPES.includes(file.type) && file.size <= MAX_IMAGE_BYTES);
      if (valid.length < picked.length) setError(labels.error('AGENT_ATTACHMENT_INVALID'));
      setFiles((current) => [...current, ...valid].slice(0, MAX_ATTACHMENTS));
    },
    removeFile: (index: number) => setFiles((current) => current.filter((_, position) => position !== index)),
    canAttach: !answering && propertyIds.length === 0,
  };
};

export type AssistantComposerView = ReturnType<typeof useAssistantComposer>;
