import { FlashList } from '@shopify/flash-list';
import { View } from 'react-native';
import Animated, { SlideInRight, SlideOutRight } from 'react-native-reanimated';
import { Screen, Text } from '@mungini/ui-native';
import FiltersSheet from '@/components/home/filters/FiltersSheet';
import HomeMessage from '@/components/home/HomeMessage';
import PostCard from '@/components/home/PostCard';
import MessagesLoading from '@/components/messages/MessagesLoading';
import SearchBar from '@/components/search/SearchBar';
import SearchCategoryChips from '@/components/search/SearchCategoryChips';
import { useSearchScreen } from '@/hooks/search/useSearchScreen';
import type { HomeCard } from '@/types/home/home';
import { useGridColumns } from '@/hooks/home/useGridColumns';

type Props = { onClose: () => void; onOpenPost: (id: string) => void };

export default function SearchScreen({ onClose, onOpenPost }: Props) {
  const view = useSearchScreen(onClose);

  const columns = useGridColumns();
  return (
    <Animated.View entering={SlideInRight.duration(260)} exiting={SlideOutRight.duration(220)} className="absolute inset-0 bg-background">
      <Screen scroll={false} edges={['top', 'bottom']}>
        <SearchBar view={view} onBack={onClose} />
        <SearchCategoryChips view={view} />
        {view.state === 'error' ? (
          <HomeMessage icon="CircleDot" text={view.labels.error} actionLabel={view.labels.retry} onAction={view.retry} />
        ) : view.state === 'loading' ? (
          <MessagesLoading />
        ) : (
          <View className="flex-1 px-2.5">
            <FlashList<HomeCard>
              data={view.cards}
              numColumns={columns}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <PostCard card={item} noPhoto={view.labels.noPhoto} onPress={() => onOpenPost(item.id)} />}
              onEndReached={view.loadMore}
              onEndReachedThreshold={0.6}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={
                view.cards.length > 0 ? (
                  <Text variant="label" color="muted" className="px-1 pb-2">
                    {view.labels.results}
                  </Text>
                ) : null
              }
              ListEmptyComponent={
                <HomeMessage icon="House" text={view.labels.empty} actionLabel={view.searched ? view.labels.clearAll : undefined} onAction={view.searched ? view.reset : undefined} />
              }
              ListFooterComponent={view.loadingMore ? <MessagesLoading compact /> : null}
            />
          </View>
        )}
      </Screen>
      <FiltersSheet open={view.filtersOpen} applied={view.advanced} onApply={view.applyAdvanced} onClose={view.closeFilters} />
    </Animated.View>
  );
}
