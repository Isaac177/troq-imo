import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { answerAssistantTasks, cancelAssistantTask, forgetAssistantTask, getAssistantTask, retryAssistantTask } from '@/services/host/assistant.api';
import { hostTimeZone } from '@/utils/host/zone';
import type { AssistantAnswer, AssistantDetail, AssistantResult } from '@/types/host/assistant';
import { useAssistantCopy } from '@/hooks/host/assistant/useAssistantCopy';
import { useQuestionForm } from '@/hooks/host/assistant/useQuestionForm';

const pollMs = 1500;
const running = ['QUEUED', 'WORKING'];

export const useAssistantTask = (taskId: string, onForgotten: () => void) => {
  const { client } = useSession();
  const assistant = useAssistantCopy();
  const { copy } = assistant;
  const [detail, setDetail] = useState<AssistantDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [forgetOpen, setForgetOpen] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const result = await getAssistantTask(client, taskId);
      if (result.data) {
        setDetail(result.data);
        setError(null);
      } else {
        setError(assistant.error(result.error));
      }
    } catch {
      setError(assistant.error(null));
    }
  }, [client, taskId]);

  useEffect(() => {
    let live = true;
    setLoading(true);
    void refresh().finally(() => {
      if (live) setLoading(false);
    });
    return () => {
      live = false;
    };
  }, [refresh]);

  const status = detail?.task.status ?? '';
  const isRunning = running.includes(status);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => void refresh(), pollMs);
    return () => clearInterval(timer);
  }, [isRunning, refresh]);

  const act = async (action: () => Promise<AssistantResult<AssistantDetail>>) => {
    setBusy(true);
    try {
      const result = await action();
      if (result.data) {
        setDetail(result.data);
        setError(null);
      } else {
        setError(assistant.error(result.error));
      }
      return Boolean(result.data);
    } catch {
      setError(assistant.error(null));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const openQuestions = (detail?.questions ?? []).filter((question) => question.status === 'OPEN');
  const questionForm = useQuestionForm({ questions: openQuestions, onSubmit: (items: AssistantAnswer[]) => act(() => answerAssistantTasks(client, taskId, items)) });

  const forget = async () => {
    setBusy(true);
    try {
      const result = await forgetAssistantTask(client, taskId);
      if (result.error) setError(assistant.error(result.error));
      else onForgotten();
    } catch {
      setError(assistant.error(null));
    } finally {
      setBusy(false);
      setForgetOpen(false);
    }
  };

  return {
    loading,
    error,
    busy,
    reload: refresh,
    request: detail?.task.request ?? '',
    summary: detail?.task.summary ?? '',
    statusLabel: assistant.status(status),
    running: isRunning,
    failed: status === 'FAILED',
    failure: detail?.task.errorCode ? assistant.error(detail.task.errorCode) : '',
    canCancel: ['QUEUED', 'WORKING', 'NEEDS_INFORMATION'].includes(status),
    canRetry: status === 'FAILED',
    cancel: () => act(() => cancelAssistantTask(client, taskId)),
    retry: () => act(() => retryAssistantTask(client, taskId)),
    questionForm,
    steps: (detail?.steps ?? []).map((step) => ({ id: `${step.position}`, label: assistant.tool(step.tool), failed: step.status === 'FAILED' || step.errorCode !== null })),
    attachments: detail?.attachments.length ?? 0,
    updated: detail ? formatDateTime(detail.task.updatedAt, hostTimeZone) : '',
    forgetOpen,
    askForget: () => setForgetOpen(true),
    cancelForget: () => setForgetOpen(false),
    forget,
    labels: {
      title: copy('title'),
      steps: copy('steps'),
      summary: copy('summary'),
      cancel: copy('cancel'),
      retry: copy('retry'),
      forget: copy('forgetAction'),
      forgetTitle: copy('forgetTitle'),
      forgetBody: copy('forgetBody'),
      forgetConfirm: copy('forgetConfirm'),
      photos: copy('attachments'),
      working: copy('processWorking'),
    },
  };
};

export type AssistantTaskView = ReturnType<typeof useAssistantTask>;
