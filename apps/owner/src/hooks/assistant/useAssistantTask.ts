import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { parseObservation } from '@/utils/assistant/observation';
import { useAssistantLabels } from '@/hooks/assistant/useAssistantLabels';
import { answerAssistantTask, answerAssistantTasks, cancelAssistantTask, forgetAssistantTask, getAssistantTask, retryAssistantTask } from '@/services/assistant/assistant.api';
import { useQuestionForm } from '@/hooks/assistant/useQuestionForm';
import { listCities } from '@/services/properties/properties.api';
import type { AssistantDetail, AssistantResult } from '@/types/assistant/assistant';

const POLL_MS = 1500;
const RUNNING = ['QUEUED', 'WORKING'];

export const useAssistantTask = () => {
  const { taskId = '' } = useParams();
  const navigate = useNavigate();
  const endRef = useRef<HTMLDivElement>(null);
  const labels = useAssistantLabels();
  const t = labels.translate;
  const { client, city } = useSession();
  const [detail, setDetail] = useState<AssistantDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timezone, setTimezone] = useState('UTC');
  const [forgetOpen, setForgetOpen] = useState(false);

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
  const stepCount = detail?.steps.length ?? 0;
  const summary = detail?.task.summary ?? '';
  const questionCount = detail?.questions.length ?? 0;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [stepCount, status, summary, questionCount]);

  const openQuestions = detail?.questions.filter((question) => question.status === 'OPEN') ?? [];
  const firstQuestion = openQuestions[0] ?? null;
  const questionForm = useQuestionForm({
    questions: openQuestions,
    translate: t,
    onSubmit: async (items) => {
      setBusy(true);
      try {
        const result = await answerAssistantTasks(client, taskId, items);
        apply(result);
        return Boolean(result.data);
      } catch {
        setError(labels.error(null));
        return false;
      } finally {
        setBusy(false);
      }
    },
  });
  const forget = async () => {
    setBusy(true);
    try {
      const result = await forgetAssistantTask(client, taskId);
      if (result.error) setError(labels.error(result.error));
      else navigate('/assistant');
    } catch {
      setError(labels.error(null));
    } finally {
      setBusy(false);
      setForgetOpen(false);
    }
  };
  return {
    labels, detail, loading, error, busy, running, status, refresh, endRef,
    question: firstQuestion ? { id: firstQuestion.id, prompt: firstQuestion.prompt } : null,
    reply: async (text: string) => {
      if (!firstQuestion || !text) return false;
      setBusy(true);
      try {
        const result = await answerAssistantTask(client, taskId, firstQuestion.id, text);
        apply(result);
        return Boolean(result.data);
      } catch {
        setError(labels.error(null));
        return false;
      } finally {
        setBusy(false);
      }
    },
    forgetOpen, askForget: () => setForgetOpen(true), cancelForget: () => setForgetOpen(false), forget,
    context: { propertyId: detail?.task.propertyId ?? undefined, offerId: detail?.task.offerId ?? undefined },
    title: detail?.task.request ?? '',
    forgetLabels: { action: t('forgetAction'), title: t('forgetTitle'), body: t('forgetBody'), confirm: t('forgetConfirm') },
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
    openQuestions,
    questionForm,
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
