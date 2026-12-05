import { FlashList } from '@shopify/flash-list';
import { RefreshHost, Screen } from '@mungini/ui-native';
import { ActivityIndicator, View } from 'react-native';
import HomeLoading from '@/components/home/HomeLoading';
import HomeMessage from '@/components/home/HomeMessage';
import PostCard from '@/components/home/PostCard';
import LargeTitle from '@/components/navigation/LargeTitle';
import ScreenHeader from '@/components/navigation/ScreenHeader';
import { useHomeList } from '@/hooks/home/useHomeList';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';
import { useDevicePosts } from '@/hooks/device/useDevicePosts';
import type { DevicePostSource } from '@/types/device/device';
import type { HomeCard } from '@/types/home/home';
import { useGridColumns } from '@/hooks/home/useGridColumns';

type Props = {
  source: DevicePostSource;
  onOpenPost: (id: string) => void;
  onOpenNotifications: () => void;
};

export default function DevicePostsScreen({ source, onOpenPost, onOpenNotifications }: Props) {
  const view = useDevicePosts(source);
  const list = useHomeList();
  const scroll = useScrollHeader();

  const columns = useGridColumns();
  return (
    <Screen scroll={false}>
      <ScreenHeader title={view.labels.title} onOpenNotifications={onOpenNotifications} scrollY={scroll.scrollY} />
      <View className="flex-1 px-2.5">
        <RefreshHost onRefresh={view.refresh}>
          {(pull) => (
            <FlashList<HomeCard>
              {...pull}
              onScroll={(event) => {
                pull.onScroll(event);
                scroll.onScroll(event);
              }}
              ListHeaderComponent={
                <View className="-mx-2.5">
                  <LargeTitle title={view.labels.title} />
                </View>
              }
              data={view.state === 'ready' ? view.cards : []}
              numColumns={columns}
              keyExtractor={list.keyExtractor}
              renderItem={({ item }) => <PostCard card={item} noPhoto={view.labels.noPhoto} onPress={() => onOpenPost(item.id)} />}
              onEndReached={view.loadMore}
              onEndReachedThreshold={0.6}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                view.state === 'loading' ? (
                  <HomeLoading />
                ) : view.state === 'error' ? (
                  <HomeMessage icon="CircleDot" text={view.labels.error} actionLabel={view.labels.retry} onAction={view.retry} />
                ) : (
                  <HomeMessage icon={view.labels.emptyIcon} text={view.labels.empty} />
                )
              }
              ListFooterComponent={view.loadingMore ? <ActivityIndicator color={list.spinnerColor} className="py-4" /> : null}
            />
          )}
        </RefreshHost>
      </View>
    </Screen>
  );
}
