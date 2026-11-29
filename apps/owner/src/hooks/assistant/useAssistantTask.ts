import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { parseObservation } from '@/utils/assistant/observation';
import { useAssistantLabels } from '@/hooks/assistant/useAssistantLabels';
import { answerAssistantTask, cancelAssistantTask, getAssistantTask, retryAssistantTask } from '@/services/assistant/assistant.api';
import { listCities } from '@/services/properties/properties.api';
import type { AssistantDetail, AssistantResult } from '@/types/assistant/assistant';

const POLL_MS = 3000;
const RUNNING = ['QUEUED', 'WORKING'];

export const useAssistantTask = () => {
  const { taskId = '' } = useParams();
  const labels = useAssistantLabels();
  const t = labels.translate;
  const { client, city } = useSession();
  const [detail, setDetail] = useState<AssistantDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timezone, setTimezone] = useState('UTC');

  const apply = (result: AssistantResult<AssistantDetail>) => {
    if (result.error || !result.data) {
      setError(labels.error(result.error));
      return;
    }
    setError(null);
    setDetail(result.data);
  };

  const refresh = useCallback(async () => {
    try {
      const result = await getAssistantTask(client, taskId);
      if (result.data) {
        setDetail(result.data);
        setError(null);
      } else {
        setError(labels.error(result.error));
      }
    } catch {
      setError(labels.error(null));
    }
  }, [client, taskId]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setDetail(null);
    void refresh().finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [refresh, city]);

  const running = Boolean(detail && RUNNING.includes(detail.task.status));

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => void refresh(), POLL_MS);
    return () => window.clearInterval(timer);
  }, [running, refresh]);

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setTimezone(match.timezone);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city]);

  const act = async (action: () => Promise<AssistantResult<AssistantDetail>>) => {
    setBusy(true);
    try {
      apply(await action());
    } catch {
      setError(labels.error(null));
    } finally {
      setBusy(false);
    }
  };

  const status = detail?.task.status ?? '';
  return {
    labels, detail, loading, error, busy, running, status, refresh,
    statusLabel: labels.status(status),
    answers,
    setAnswer: (questionId: string, value: string) => setAnswers((current) => ({ ...current, [questionId]: value })),
    sendAnswer: (questionId: string) => act(async () => {
      const result = await answerAssistantTask(client, taskId, questionId, (answers[questionId] ?? '').trim());
      if (result.data) setAnswers((current) => ({ ...current, [questionId]: '' }));
      return result;
    }),
    cancel: () => act(() => cancelAssistantTask(client, taskId)),
    retry: () => act(() => retryAssistantTask(client, taskId)),
    canCancel: ['QUEUED', 'WORKING', 'NEEDS_INFORMATION'].includes(status),
    canRetry: status === 'FAILED',
    openQuestions: detail?.questions.filter((question) => question.status === 'OPEN') ?? [],
    errorLabel: detail?.task.errorCode ? labels.error(detail.task.errorCode) : '',
    observations: (detail?.observations ?? []).map((item) => {
      const parsed = parseObservation(item.observation);
      const key = (prefix: string, code: string) => {
        const path = `${prefix}.${code}`;
        const label = t(path);
        return label === path ? code : label;
      };
      return {
        id: item.id,
        room: key('rooms', parsed.room),
        condition: key('conditions', parsed.condition),
        description: labels.language === 'fr' ? parsed.descriptionFr || parsed.descriptionEn : parsed.descriptionEn || parsed.descriptionFr,
        features: parsed.features,
        issues: parsed.issues,
        confidence: parsed.confidence === null ? '' : `${Math.round(parsed.confidence * 100)}%`,
      };
    }),
    stepLabel: (tool: string) => labels.tool(tool),
    linkLabel: (recordType: string) => (recordType === 'property' ? t('openProperty') : t('openPost')),
    time: (value: string) => formatDateTime(value, timezone),
  };
};
