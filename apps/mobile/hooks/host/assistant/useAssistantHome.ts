import { useTranslation } from '@mungini/i18n';
import { useAssistantComposer } from '@/hooks/host/assistant/useAssistantComposer';
import { useAssistantCopy } from '@/hooks/host/assistant/useAssistantCopy';
import { useAssistantHistory } from '@/hooks/host/assistant/useAssistantHistory';
import { useAssistantUsage } from '@/hooks/host/assistant/useAssistantUsage';

export const useAssistantHome = (ownerId: string, onOpenTask: (id: string) => void) => {
  const { t } = useTranslation('mobileHost');
  const { copy } = useAssistantCopy();
  const usage = useAssistantUsage(ownerId);
  const history = useAssistantHistory();
  const composer = useAssistantComposer({ ownerId, onCreated: onOpenTask });

  return {
    usage,
    history,
    composer,
    reload: async () => {
      await Promise.all([usage.reload(), history.reload()]);
    },
    labels: { title: copy('title'), back: t('module.back') },
  };
};
