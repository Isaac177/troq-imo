import { FlashList } from '@shopify/flash-list';
import { View } from 'react-native';
import { Button, Headset, RefreshHost, Screen, SegmentedControl } from '@mungini/ui-native';
import HomeMessage from '@/components/home/HomeMessage';
import ChoiceChips from '@/components/home/filters/ChoiceChips';
import ConversationRow from '@/components/messages/ConversationRow';
import MessagesLoading from '@/components/messages/MessagesLoading';
import LargeTitle from '@/components/navigation/LargeTitle';
import ScreenHeader from '@/components/navigation/ScreenHeader';
import { useMessagesScreen } from '@/hooks/messages/useMessagesScreen';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';
import type { ConversationRowModel } from '@/types/messages/messages';

type Props = {
  active: boolean;
  embedded?: boolean;
  onOpenChat: (id: string, host: boolean) => void;
  onOpenNotifications: () => void;
};

export default function MessagesScreen({ active, embedded = false, onOpenChat, onOpenNotifications }: Props) {
  const view = useMessagesScreen(active, onOpenChat);
  const scroll = useScrollHeader();

  return (
    <Screen scroll={false} edges={embedded ? [] : ['top']}>
      <ScreenHeader title={view.labels.title} onOpenNotifications={onOpenNotifications} support={{ label: view.labels.support, busy: view.starting, onPress: view.contactSupport }} scrollY={scroll.scrollY} />
      <View className="flex-1">
        <RefreshHost onRefresh={view.refresh}>
          {(pull) => (
            <FlashList<ConversationRowModel>
              {...pull}
              onScroll={(event) => {
                pull.onScroll(event);
                scroll.onScroll(event);
              }}
              data={view.state === 'ready' ? view.rows : []}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <ConversationRow row={item} closedLabel={view.labels.closed} onPress={() => onOpenChat(item.id, view.hostMode)} />}
              onEndReached={view.loadMore}
              onEndReachedThreshold={0.6}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={
                <View className="gap-3 pb-2">
                  <LargeTitle title={view.labels.title} />
                  {view.showModes ? (
                    <View className="px-4">
                      <SegmentedControl items={view.modeItems} value={view.mode} onChange={view.setMode} label={view.labels.title} />
                    </View>
                  ) : null}
                  <View className="px-4">
                    <ChoiceChips items={view.filters} value={view.filter} onChange={view.setFilter} label={view.labels.filters} />
                  </View>
                </View>
              }
              ListEmptyComponent={
                view.state === 'loading' ? (
                  <MessagesLoading />
                ) : view.state === 'error' ? (
                  <HomeMessage icon="CircleDot" text={view.labels.error} actionLabel={view.labels.retry} onAction={view.retry} />
                ) : (
                  <HomeMessage icon="MessageCircle" text={view.labels.empty} actionLabel={view.labels.support} actionIcon={Headset} onAction={view.contactSupport} />
                )
              }
              ListFooterComponent={
                view.loadingMore ? (
                  <MessagesLoading compact />
                ) : view.state === 'ready' ? (
                  <View className="items-center px-4 py-4">
                    <Button label={view.labels.support} icon={Headset} variant="outline" onPress={view.contactSupport} loading={view.starting} />
                  </View>
                ) : null
              }
            />
          )}
        </RefreshHost>
      </View>
    </Screen>
  );
}
