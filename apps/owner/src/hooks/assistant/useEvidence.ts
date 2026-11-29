import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { useAssistantLabels } from '@/hooks/assistant/useAssistantLabels';
import { confirmEvidence, listRecordEvidence, rejectEvidence } from '@/services/assistant/assistant.api';
import type { AssistantEvidence } from '@/types/assistant/assistant';

const REPLACEABLE = ['price', 'areaSqm', 'plotAreaSqm', 'bedrooms', 'bathrooms', 'rooms'];
const CLEARABLE = ['areaSqm', 'plotAreaSqm', 'bedrooms', 'bathrooms', 'rooms', 'documentType'];

type Props = { recordType: 'property' | 'offer'; recordId: string; preloaded?: AssistantEvidence[]; onChanged?: () => Promise<void> | void };

export const useEvidence = ({ recordType, recordId, preloaded, onChanged }: Props) => {
  const labels = useAssistantLabels();
  const t = labels.translate;
  const { client } = useSession();
  const [items, setItems] = useState<AssistantEvidence[]>(preloaded ?? []);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AssistantEvidence | null>(null);
  const [replacement, setReplacement] = useState('');
  const [rejectBusy, setRejectBusy] = useState(false);
  const [rejectError, setRejectError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (preloaded) return;
    try {
      const result = await listRecordEvidence(client, recordType, recordId);
      if (result.data) setItems(result.data);
      else setError(labels.error(result.error));
    } catch {
      setError(labels.error(null));
    }
  }, [client, recordType, recordId, preloaded === undefined]);

  useEffect(() => {
    if (preloaded) setItems(preloaded);
  }, [preloaded]);

  useEffect(() => {
    void load();
  }, [load]);

  const confirm = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      const result = await confirmEvidence(client, id);
      if (result.error) {
        setError(labels.error(result.error));
        return;
      }
      setItems((current) => current.map((item) => (item.id === id ? { ...item, status: 'CONFIRMED' } : item)));
      await onChanged?.();
    } catch {
      setError(labels.error(null));
    } finally {
      setBusyId('');
    }
  };

  const replaceable = (item: AssistantEvidence) => item.recordType === 'offer' && REPLACEABLE.includes(item.fieldPath);

  const openReject = (id: string) => {
    setRejectTarget(items.find((item) => item.id === id) ?? null);
    setReplacement('');
    setRejectError(null);
  };

  const submitReject = async (clear = false) => {
    if (!rejectTarget) return;
    setRejectBusy(true);
    setRejectError(null);
    try {
      const result = await rejectEvidence(client, rejectTarget.id, clear ? '' : replacement, clear);
      if (result.error || !result.data) {
        setRejectError(labels.error(result.error));
        return;
      }
      const status = result.data.status;
      setItems((current) => current.map((item) => (item.id === rejectTarget.id ? { ...item, status, replacement: clear ? null : replacement.trim() || null } : item)));
      setRejectTarget(null);
      await onChanged?.();
    } catch {
      setRejectError(labels.error(null));
    } finally {
      setRejectBusy(false);
    }
  };

  const mediaCount = (item: AssistantEvidence) => (Array.isArray(item.mediaIds) ? item.mediaIds.length : 0);

  return {
    items: items.map((item) => ({
      id: item.id,
      field: labels.field(item.fieldPath),
      value: item.value,
      source: labels.source(item.source),
      detail: item.detail,
      photos: mediaCount(item),
      confidence: typeof item.confidence === 'number' ? `${Math.round(item.confidence * 100)}%` : '',
      needsConfirmation: item.needsConfirmation && item.status === 'PROPOSED',
      canReject: item.status === 'PROPOSED',
      confirmed: item.status === 'CONFIRMED',
      rejected: item.status === 'REJECTED',
      replaced: item.status === 'REPLACED',
      replacement: item.replacement ?? '',
    })),
    error, busyId, confirm, openReject, submitReject, rejectBusy, rejectError, replacement, setReplacement,
    rejectOpen: rejectTarget !== null,
    closeReject: () => setRejectTarget(null),
    rejectField: rejectTarget ? labels.field(rejectTarget.fieldPath) : '',
    rejectNeedsValue: rejectTarget ? replaceable(rejectTarget) : false,
    rejectCanClear: rejectTarget ? rejectTarget.recordType === 'offer' && CLEARABLE.includes(rejectTarget.fieldPath) : false,
    rejectInputMode: rejectTarget && ['areaSqm', 'plotAreaSqm', 'price'].includes(rejectTarget.fieldPath) ? 'decimal' as const : 'numeric' as const,
    labels: { title: t('evidenceTitle'), note: t('evidenceNote'), confirm: t('confirmFact'), confirmed: t('confirmedFact'), needsConfirmation: t('needsConfirmation'), photos: t('evidencePhotos'), confidence: t('confidence'), reject: t('rejectFact'), rejectTitle: t('rejectFactTitle'), rejectBody: t('rejectFactBody'), rejectManualBody: t('rejectFactManualBody'), clear: t('clearFact'), clearBody: t('clearFactBody'), replacement: t('replacementLabel'), rejectedFact: t('rejectedFact'), replacedFact: t('replacedFact'), cancel: t('close') },
  };
};

export type EvidenceView = ReturnType<typeof useEvidence>;
