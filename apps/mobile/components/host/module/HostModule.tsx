import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { View } from 'react-native';
import { Screen } from '@mungini/ui-native';
import AssistantFab from '@/components/host/assistant/AssistantFab';
import HostOverlay from '@/components/host/module/HostOverlay';
import HostTabBar from '@/components/host/module/HostTabBar';
import HostMoreScreen from '@/screens/host/HostMoreScreen';
import HostOverviewScreen from '@/screens/host/HostOverviewScreen';
import MessagesScreen from '@/screens/messages/MessagesScreen';
import MyPostsScreen from '@/screens/host/MyPostsScreen';
import { useHostModule } from '@/hooks/host/module/useHostModule';
import type { HostEntry } from '@/types/host/module';
import { useSectionBack } from '@/hooks/account/useSectionBack';

type Props = { onExit: () => void; onOpenNotifications: () => void; onOpenPost: (id: string) => void; entry?: HostEntry | null };

export default function HostModule({ onExit, onOpenNotifications, onOpenPost, entry }: Props) {
  const module = useHostModule({ onOpenNotifications, onOpenPost, entry });
  const ownerId = module.host.ownerId;
  useSectionBack(onExit);

  if (ownerId === null) return null;

  return (
    <Animated.View entering={SlideInDown.duration(260)} exiting={SlideOutDown.duration(220)} className="absolute inset-0 bg-background">
      <Screen scroll={false} edges={['top']}>
        <View className="flex-1">
          {module.tab === 'overview' ? <HostOverviewScreen ownerId={ownerId} onNewPost={module.newPost} onDrafts={module.openDrafts} onFilterPosts={() => module.changeTab('posts')} /> : null}
          {module.tab === 'posts' ? <MyPostsScreen ownerId={ownerId} embedded onClose={onExit} onOpen={module.openPost} onEdit={module.editPost} onCreate={module.newPost} onOpenNotifications={module.openPostNotifications} /> : null}
          {module.tab === 'messages' ? <MessagesScreen embedded active={module.stack.length === 0} onOpenChat={module.openChat} onOpenNotifications={module.openNotifications} /> : null}
          {module.tab === 'more' ? <HostMoreScreen module={module} onExit={onExit} /> : null}
          <AssistantFab label={module.labels.assistant} onPress={module.openAssistant} />
        </View>
        <HostTabBar module={module} />
      </Screen>
      {module.stack.map((route, index) => (
        <HostOverlay key={`${route.kind}-${route.id}-${index}`} module={module} route={route} />
      ))}
    </Animated.View>
  );
}
