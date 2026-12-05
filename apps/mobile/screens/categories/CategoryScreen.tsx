import { FlashList } from '@shopify/flash-list';
import { View } from 'react-native';
import Animated, { SlideInRight, SlideOutRight } from 'react-native-reanimated';
import { IconButton, Screen, SlidersHorizontal } from '@mungini/ui-native';
import CategoryHeader from '@/components/categories/CategoryHeader';
import FiltersSheet from '@/components/home/filters/FiltersSheet';
import HomeMessage from '@/components/home/HomeMessage';
import PostCard from '@/components/home/PostCard';
import MessagesLoading from '@/components/messages/MessagesLoading';
import BackTopBar from '@/components/navigation/BackTopBar';
import { useCategoryScreen } from '@/hooks/categories/useCategoryScreen';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';
import type { HomeCard } from '@/types/home/home';
import { useGridColumns } from '@/hooks/home/useGridColumns';

type Props = {
  code: string;
  onClose: () => void;
  onOpenPost: (id: string) => void;
  onOpenCategory: (code: string) => void;
};

export default function CategoryScreen({ code, onClose, onOpenPost, onOpenCategory }: Props) {
  const view = useCategoryScreen(code, onClose);
  const scroll = useScrollHeader();

  const columns = useGridColumns();
  return (
    <Animated.View entering={SlideInRight.duration(260)} exiting={SlideOutRight.duration(220)} className="absolute inset-0 bg-background">
      <Screen scroll={false} edges={['top', 'bottom']}>
        <BackTopBar
          name={view.name}
          backLabel={view.labels.back}
          onBack={onClose}
          scrollY={scroll.scrollY}
          right={<IconButton icon={SlidersHorizontal} label={view.labels.filters} onPress={view.openFilters} active={view.advancedCount > 0} />}
        />
        {view.state === 'ready' ? (
          <View className="flex-1 px-2.5">
            <FlashList<HomeCard>
              data={view.cards}
              numColumns={columns}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <PostCard card={item} noPhoto={view.labels.noPhoto} onPress={() => onOpenPost(item.id)} />}
              onScroll={scroll.onScroll}
              scrollEventThrottle={16}
              onEndReached={view.loadMore}
              onEndReachedThreshold={0.6}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={<CategoryHeader view={view} onOpenCategory={onOpenCategory} />}
              ListEmptyComponent={<HomeMessage icon="House" text={view.labels.empty} />}
              ListFooterComponent={view.loadingMore ? <MessagesLoading compact /> : null}
            />
          </View>
        ) : view.state === 'error' ? (
          <HomeMessage icon="CircleDot" text={view.labels.error} actionLabel={view.labels.retry} onAction={view.retry} />
        ) : (
          <MessagesLoading />
        )}
      </Screen>
      <FiltersSheet open={view.filtersOpen} applied={view.advanced} onApply={view.applyAdvanced} onClose={view.closeFilters} />
    </Animated.View>
  );
}
