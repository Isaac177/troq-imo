import { useEffect, useState } from 'react';
import { formatNumber } from '@mungini/utils';
import { useAssistantLabels } from '@/hooks/assistant/useAssistantLabels';
import { toolLook } from '@/utils/assistant/toolIcons';
import type { AssistantDetail } from '@/types/assistant/assistant';

const duration = (seconds: number) => (seconds >= 60 ? `${Math.floor(seconds / 60)}m ${seconds % 60}s` : `${seconds}s`);

export const useAssistantProcess = (detail: AssistantDetail | null, running: boolean) => {
  const labels = useAssistantLabels();
  const t = labels.translate;
  const [now, setNow] = useState(() => Date.now());
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (!running) setExpanded(false);
  }, [running]);

  const steps = (detail?.steps ?? []).map((step) => {
    const look = toolLook(step.tool);
    return {
      position: step.position,
      label: labels.tool(step.tool),
      Icon: look.icon,
      tone: look.tone,
      failed: step.status === 'ERROR',
      problem: step.errorCode ? labels.error(step.errorCode) : '',
    };
  });
  const start = detail ? new Date(detail.task.createdAt).getTime() : now;
  const end = running || !detail ? now : new Date(detail.task.updatedAt).getTime();
  const seconds = Math.max(0, Math.round((end - start) / 1000));
  return {
    steps,
    running,
    expanded,
    toggle: () => setExpanded((value) => !value),
    visible: running || steps.length > 0,
    summary: `${formatNumber(steps.length, labels.language)} ${t('processSteps')} - ${duration(seconds)}`,
    title: running ? t('processWorking') : t('process'),
    liveLabel: t('processThinking'),
  };
};

export type AssistantProcessView = ReturnType<typeof useAssistantProcess>;
