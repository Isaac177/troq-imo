import { FlatList, View } from 'react-native';
import Animated, { SlideInRight, SlideOutRight } from 'react-native-reanimated';
import { ArrowLeft, IconButton, RemoteImage, Screen, Text } from '@mungini/ui-native';
import HomeMessage from '@/components/home/HomeMessage';
import ChatBubble from '@/components/messages/ChatBubble';
import ChatDayLabel from '@/components/messages/ChatDayLabel';
import ChatComposer from '@/components/messages/ChatComposer';
import MessagesLoading from '@/components/messages/MessagesLoading';
import { useChatScreen } from '@/hooks/messages/useChatScreen';
import type { ChatItem } from '@/types/messages/messages';

type Props = {
  conversationId: string;
  host?: boolean;
  onClose: () => void;
};

export default function ChatScreen({ conversationId, host = false, onClose }: Props) {
  const view = useChatScreen(conversationId, onClose, host);

  return (
    <Animated.View entering={SlideInRight.duration(260)} exiting={SlideOutRight.duration(220)} className="absolute inset-0 bg-background">
      <Screen scroll={false} edges={['top']}>
        <View className="h-14 flex-row items-center gap-3 border-b border-border px-3">
          <IconButton icon={ArrowLeft} label={view.labels.back} onPress={onClose} />
          <RemoteImage uri={view.avatarUrl} label={view.title} fallback={view.title.trim().charAt(0).toUpperCase()} className="size-9 rounded-full" />
          <View className="min-w-0 flex-1">
            <Text variant="bodySemibold" numberOfLines={1} accessibilityRole="header">
              {view.title}
            </Text>
            {view.subtitle ? (
              <Text variant="label" color="muted" numberOfLines={1}>
                {view.subtitle}
              </Text>
            ) : null}
          </View>
        </View>
        {view.state === 'ready' ? (
          <>
            {view.bubbles.length === 0 ? (
              <View className="flex-1 items-center justify-center">
                <HomeMessage icon="MessageCircle" text={view.labels.empty} />
              </View>
            ) : (
              <FlatList<ChatItem>
                inverted
                data={view.bubbles}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (item.kind === 'day' ? <ChatDayLabel label={item.label} /> : <ChatBubble bubble={item} />)}
                onEndReached={view.earlier}
                onEndReachedThreshold={0.4}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerClassName="py-3"
              />
            )}
            <ChatComposer view={view} />
          </>
        ) : view.state === 'error' ? (
          <HomeMessage icon="CircleDot" text={view.labels.error} actionLabel={view.labels.retry} onAction={view.retry} />
        ) : (
          <MessagesLoading />
        )}
      </Screen>
    </Animated.View>
  );
}
