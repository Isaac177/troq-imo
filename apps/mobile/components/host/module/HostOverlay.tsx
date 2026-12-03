import AssistantCreditsScreen from '@/screens/host/AssistantCreditsScreen';
import AssistantScreen from '@/screens/host/AssistantScreen';
import AssistantTaskScreen from '@/screens/host/AssistantTaskScreen';
import ChatScreen from '@/screens/messages/ChatScreen';
import DraftsScreen from '@/screens/host/DraftsScreen';
import HostContactScreen from '@/screens/host/HostContactScreen';
import HostPlanScreen from '@/screens/host/HostPlanScreen';
import HostPostScreen from '@/screens/host/HostPostScreen';
import HostTeamScreen from '@/screens/host/HostTeamScreen';
import NotificationSettingsScreen from '@/screens/account/NotificationSettingsScreen';
import PostEditorScreen from '@/screens/host/PostEditorScreen';
import type { HostModuleView } from '@/hooks/host/module/useHostModule';
import type { HostRoute } from '@/types/host/module';

type Props = { module: HostModuleView; route: HostRoute };

export default function HostOverlay({ module, route }: Props) {
  const ownerId = module.host.ownerId;
  if (ownerId === null) return null;

  switch (route.kind) {
    case 'post-edit':
      return <PostEditorScreen ownerId={ownerId} listingId={route.id === 'new' ? null : route.id} onClose={module.closeTop} onSubmitted={module.afterSubmit} />;
    case 'my-post':
      return <HostPostScreen ownerId={ownerId} listingId={route.id} onClose={module.closeTop} onEdit={module.editPost} onViewPublic={module.viewPublic} onAskAi={module.openAssistant} />;
    case 'drafts':
      return <DraftsScreen onClose={module.closeTop} onEdit={module.editPost} />;
    case 'host-contact':
      return <HostContactScreen ownerId={ownerId} onClose={module.closeTop} />;
    case 'post-notifications':
      return <NotificationSettingsScreen scope="posts" onClose={module.closeTop} />;
    case 'team':
      return <HostTeamScreen ownerId={ownerId} onClose={module.closeTop} />;
    case 'plan':
      return <HostPlanScreen ownerId={ownerId} onClose={module.closeTop} />;
    case 'assistant':
      return <AssistantScreen ownerId={ownerId} onOpenTask={module.openAssistantTask} onBuyCredits={module.openAssistantCredits} onClose={module.closeTop} />;
    case 'assistant-credits':
      return <AssistantCreditsScreen ownerId={ownerId} onClose={module.closeTop} />;
    case 'assistant-task':
      return <AssistantTaskScreen taskId={route.id} onClose={module.closeTop} />;
    case 'host-chat':
      return <ChatScreen conversationId={route.id} host onClose={module.closeTop} />;
    default:
      return <ChatScreen conversationId={route.id} onClose={module.closeTop} />;
  }
}
