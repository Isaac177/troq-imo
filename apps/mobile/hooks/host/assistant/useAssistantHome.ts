import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useAssistantComposer } from '@/hooks/host/assistant/useAssistantComposer';
import { useAssistantCopy } from '@/hooks/host/assistant/useAssistantCopy';
import { useAssistantHistory } from '@/hooks/host/assistant/useAssistantHistory';
import { useAssistantUsage } from '@/hooks/host/assistant/useAssistantUsage';

export const useAssistantHome = (ownerId: string, onOpenTask: (id: string) => void, onBuyCredits: () => void) => {
  const { t } = useTranslation('mobileHost');
  const { copy } = useAssistantCopy();
  const usage = useAssistantUsage(ownerId);
  const history = useAssistantHistory();
  const [prompt, setPrompt] = useState(false);
  const [prompted, setPrompted] = useState(false);
  const composer = useAssistantComposer({ ownerId, locked: usage.reached, onLocked: () => setPrompt(true), onCreated: onOpenTask });

  useEffect(() => {
    if (usage.reached && !prompted) {
      setPrompted(true);
      setPrompt(true);
    }
  }, [usage.reached, prompted]);

  return {
    usage,
    history,
    composer,
    reload: async () => {
      await Promise.all([usage.reload(), history.reload()]);
    },
    prompt: {
      visible: prompt,
      title: copy('usageEmpty'),
      body: copy('usageLimitReached'),
      buy: copy('usageBuy'),
      close: t('module.back'),
      dismiss: () => setPrompt(false),
      buyNow: () => {
        setPrompt(false);
        onBuyCredits();
      },
    },
    labels: { title: copy('title'), back: t('module.back') },
  };
};
