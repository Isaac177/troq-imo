import { Skeleton } from '@mungini/ui-web';
import AssistantMessage from '@/components/assistant/chat/AssistantMessage';
import ChatHeader from '@/components/assistant/chat/ChatHeader';
import UserMessage from '@/components/assistant/chat/UserMessage';
import AssistantComposer from '@/components/assistant/composer/AssistantComposer';
import { useAssistantChat } from '@/hooks/assistant/useAssistantChat';

export default function AssistantTaskView() {
  const chat = useAssistantChat();
  const { view, process, composer } = chat;
  return (
    <div className="mx-auto flex min-h-full w-full max-w-[760px] flex-col gap-4">
      <ChatHeader view={view} />
      {view.loading ? <Skeleton shape="block" aria-label={view.labels.translate('loading')} /> : null}
      {view.error ? <p role="alert" className="text-body text-destructive">{view.error}</p> : null}
      {view.detail ? (
        <div className="flex flex-1 flex-col gap-6 pb-4">
          <UserMessage text={view.detail.task.request} files={view.detail.attachments.map((item) => item.fileName)} />
          <AssistantMessage view={view} process={process} />
        </div>
      ) : null}
      <div className="sticky bottom-0 -mx-1 bg-background px-1 pb-1 pt-2">
        <AssistantComposer view={composer} question={view.question?.prompt} />
      </div>
    </div>
  );
}
