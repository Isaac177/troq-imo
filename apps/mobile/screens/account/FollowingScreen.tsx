import { FlashList } from '@shopify/flash-list';
import { ActivityIndicator, View } from 'react-native';
import { Text, useNativeTheme } from '@mungini/ui-native';
import HomeMessage from '@/components/home/HomeMessage';
import FollowingRow from '@/components/account/sections/FollowingRow';
import LargeTitle from '@/components/navigation/LargeTitle';
import SectionFrame from '@/components/account/sections/SectionFrame';
import { useFollowingScreen } from '@/hooks/account/useFollowingScreen';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';
import type { FollowingScreenView } from '@/hooks/account/useFollowingScreen';

type Props = {
  onClose: () => void;
  onOpenSeller: (id: string) => void;
};

export default function FollowingScreen({ onClose, onOpenSeller }: Props) {
  const view = useFollowingScreen();
  const scroll = useScrollHeader();
  const colors = useNativeTheme();

  return (
    <SectionFrame title={view.labels.title} backLabel={view.labels.back} scrollY={scroll.scrollY} onClose={onClose}>
      {view.state === 'loading' ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : view.state === 'error' ? (
        <HomeMessage icon="CircleDot" text={view.labels.error} actionLabel={view.labels.retry} onAction={view.retry} />
      ) : (
        <FlashList<FollowingScreenView['rows'][number]>
          data={view.rows}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <FollowingRow row={item} labels={view.labels} busy={view.busyId === item.id} onOpen={() => onOpenSeller(item.id)} onUnfollow={() => view.unfollow(item.id)} />
          )}
          onScroll={scroll.onScroll}
          scrollEventThrottle={16}
          onEndReached={view.loadMore}
          onEndReachedThreshold={0.6}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View>
              <LargeTitle title={view.labels.title} />
              <Text variant="body" color="muted" className="px-4 pb-3">
                {view.labels.hint}
              </Text>
            </View>
          }
          ListEmptyComponent={<HomeMessage icon="Heart" text={view.labels.empty} />}
          ListFooterComponent={view.loadingMore ? <ActivityIndicator color={colors.primary} className="py-4" /> : null}
        />
      )}
    </SectionFrame>
  );
}
