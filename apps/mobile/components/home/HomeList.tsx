import { FlashList } from '@shopify/flash-list';
import { RefreshHost } from '@mungini/ui-native';
import { ActivityIndicator, View } from 'react-native';
import CategoryTiles from '@/components/home/CategoryTiles';
import HomeLoading from '@/components/home/HomeLoading';
import HomeMessage from '@/components/home/HomeMessage';
import PostCard from '@/components/home/PostCard';
import type { HomeScreenView } from '@/hooks/home/useHomeScreen';
import { useHomeList } from '@/hooks/home/useHomeList';
import type { HomeCard } from '@/types/home/home';
import { useGridColumns } from '@/hooks/home/useGridColumns';

type Props = {
  view: HomeScreenView;
  onOpenPost: (id: string) => void;
};

export default function HomeList({ view, onOpenPost }: Props) {
  const list = useHomeList();

  const columns = useGridColumns();
  return (
    <View className="flex-1 px-2.5">
      <RefreshHost onRefresh={view.refresh}>
        {(pull) => (
          <FlashList<HomeCard>
            {...pull}
            data={view.state === 'ready' ? view.cards : []}
            numColumns={columns}
            keyExtractor={list.keyExtractor}
            renderItem={({ item }) => <PostCard card={item} noPhoto={view.labels.noPhoto} onPress={() => onOpenPost(item.id)} />}
            onEndReached={view.loadMore}
            onEndReachedThreshold={0.6}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={<CategoryTiles items={view.categories} onOpen={view.openCategory} />}
            ListEmptyComponent={
              view.state === 'loading' ? (
                <HomeLoading />
              ) : view.state === 'error' ? (
                <HomeMessage icon="CircleDot" text={view.labels.error} actionLabel={view.labels.retry} onAction={view.retry} />
              ) : (
                <HomeMessage icon="House" text={view.labels.empty} />
              )
            }
            ListFooterComponent={view.loadingMore ? <ActivityIndicator color={list.spinnerColor} className="py-4" /> : null}
          />
        )}
      </RefreshHost>
    </View>
  );
}
