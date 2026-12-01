import { useCallback, useState } from 'react';
import type { ChatApi, ChatConversation } from './types';

const BLOCKABLE = ['POST', 'RESERVATION'];

export const useChatSafety = (api: ChatApi, conversation: ChatConversation | null, viewerSide: string, onChanged: () => void) => {
  const [reportOpen, setReportOpenState] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const [reason, setReason] = useState('SPAM');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reported, setReported] = useState(false);

  const id = conversation?.id ?? null;
  const canReport = Boolean(api.report && id && viewerSide !== 'STAFF');
  const canBlock = Boolean(api.block && api.unblock && conversation && BLOCKABLE.includes(conversation.kind) && viewerSide !== 'STAFF');
  const blockedByMe = conversation?.blockedSide === viewerSide;
  const blockedByOther = Boolean(conversation?.blockedSide) && !blockedByMe;

  const setReportOpen = useCallback((open: boolean) => {
    setReportOpenState(open);
    setError(null);
    if (open) {
      setReason('SPAM');
      setNote('');
    }
  }, []);

  const run = useCallback(
    async (action: () => Promise<void>, done: () => void) => {
      setBusy(true);
      setError(null);
      try {
        await action();
        done();
        onChanged();
      } catch (failure) {
        setError(failure instanceof Error && failure.message ? failure.message : 'generic');
      } finally {
        setBusy(false);
      }
    },
    [onChanged],
  );

  const submitReport = useCallback(async () => {
    if (!id || !api.report) return;
    const trimmed = note.trim();
    await run(
      () => api.report!(id, { reasonCode: reason, note: trimmed || undefined }),
      () => {
        setReportOpenState(false);
        setReported(true);
      },
    );
  }, [api, id, reason, note, run]);

  const confirmBlock = useCallback(async () => {
    if (!id || !api.block) return;
    await run(() => api.block!(id), () => setBlockOpen(false));
  }, [api, id, run]);

  const unblock = useCallback(async () => {
    if (!id || !api.unblock) return;
    await run(() => api.unblock!(id), () => undefined);
  }, [api, id, run]);

  return {
    canReport, canBlock, blockedByMe, blockedByOther,
    reportOpen, setReportOpen, blockOpen, setBlockOpen,
    reason, setReason, note, setNote,
    busy, error, reported, dismissReported: () => setReported(false),
    submitReport, confirmBlock, unblock,
  };
};
