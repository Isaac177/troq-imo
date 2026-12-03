import { FlashList } from '@shopify/flash-list';
import { Pressable, View } from 'react-native';
import { RefreshHost, Screen, SegmentedControl, Text } from '@mungini/ui-native';
import HomeMessage from '@/components/home/HomeMessage';
import ChoiceChips from '@/components/home/filters/ChoiceChips';
import MessagesLoading from '@/components/messages/MessagesLoading';
import LargeTitle from '@/components/navigation/LargeTitle';
import ScreenHeader from '@/components/navigation/ScreenHeader';
import NotificationRow from '@/components/notifications/NotificationRow';
import { useNotificationsScreen } from '@/hooks/notifications/useNotificationsScreen';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';
import type { NotificationRowModel } from '@/types/notifications/notifications';

export default function NotificationsScreen() {
  const view = useNotificationsScreen();
  const scroll = useScrollHeader();

  return (
    <Screen scroll={false} edges={['top']}>
      <ScreenHeader title={view.labels.title} scrollY={scroll.scrollY} />
      <View className="flex-1">
        <RefreshHost onRefresh={view.reload}>
          {(pull) => (
            <FlashList<NotificationRowModel>
              {...pull}
              onScroll={(event) => {
                pull.onScroll(event);
                scroll.onScroll(event);
              }}
              data={view.state === 'ready' ? view.rows : []}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <NotificationRow row={item} />}
              onEndReached={view.loadMore}
              onEndReachedThreshold={0.6}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={
                <View className="gap-3 pb-2">
                  <LargeTitle title={view.labels.title} />
                  {view.audienceItems.length > 0 ? (
                    <View className="px-4">
                      <SegmentedControl items={view.audienceItems} value={view.audience} onChange={view.changeAudience} label={view.labels.title} />
                    </View>
                  ) : null}
                  <View className="px-4">
                    <ChoiceChips items={view.filterItems} value={view.filter} onChange={view.changeFilter} label={view.labels.filter} />
                  </View>
                  <View className="flex-row items-center justify-between gap-3 px-4">
                    <Text variant="label" color="muted" className="flex-1">
                      {view.summary}
                    </Text>
                    <Pressable accessibilityRole="button" accessibilityLabel={view.labels.markAllRead} disabled={!view.canMarkAll} onPress={view.markAllRead} className={`duration-200 active:opacity-70 ${view.canMarkAll ? '' : 'opacity-40'}`}>
                      <Text variant="bodyMedium" color="primary">
                        {view.labels.markAllRead}
                      </Text>
                    </Pressable>
                  </View>
                  {view.actionFailed ? (
                    <Text variant="label" color="destructive" accessibilityRole="alert" className="px-4">
                      {view.labels.actionError}
                    </Text>
                  ) : null}
                </View>
              }
              ListEmptyComponent={
                view.state === 'loading' ? (
                  <MessagesLoading />
                ) : view.state === 'error' ? (
                  <HomeMessage icon="CircleDot" text={view.labels.error} actionLabel={view.labels.retry} onAction={view.retry} />
                ) : (
                  <HomeMessage icon="MessageCircle" text={`${view.emptyText} ${view.emptyHint}`} />
                )
              }
              ListFooterComponent={view.loadingMore ? <MessagesLoading compact /> : null}
            />
          )}
        </RefreshHost>
      </View>
    </Screen>
  );
}
