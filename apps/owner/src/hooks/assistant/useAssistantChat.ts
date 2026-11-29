import { useAssistantComposer } from '@/hooks/assistant/useAssistantComposer';
import { useAssistantProcess } from '@/hooks/assistant/useAssistantProcess';
import { useAssistantTask } from '@/hooks/assistant/useAssistantTask';

export const useAssistantChat = () => {
  const view = useAssistantTask();
  const process = useAssistantProcess(view.detail, view.running);
  const composer = useAssistantComposer({
    propertyId: view.context.propertyId,
    offerId: view.context.offerId,
    question: view.question,
    onAnswer: view.question ? view.reply : undefined,
  });
  return { view, process, composer };
};
