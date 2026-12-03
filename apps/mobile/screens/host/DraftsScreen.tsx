import { FlashList } from '@shopify/flash-list';
import { ActivityIndicator, View } from 'react-native';
import { useNativeTheme } from '@mungini/ui-native';
import HomeMessage from '@/components/home/HomeMessage';
import LargeTitle from '@/components/navigation/LargeTitle';
import SectionFrame from '@/components/account/sections/SectionFrame';
import HostPostRow from '@/components/host/HostPostRow';
import { useDrafts } from '@/hooks/host/useDrafts';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';

type Props = { onClose: () => void; onEdit: (id: string) => void };

export default function DraftsScreen({ onClose, onEdit }: Props) {
  const view = useDrafts();
  const scroll = useScrollHeader();
  const colors = useNativeTheme();
  const { labels } = view;

  return (
    <SectionFrame title={labels.title} backLabel={labels.back} scrollY={scroll.scrollY} onClose={onClose}>
      {view.state === 'loading' ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : view.state === 'error' ? (
        <HomeMessage icon="CircleDot" text={labels.error} actionLabel={labels.retry} onAction={view.retry} />
      ) : (
        <FlashList
          data={view.items}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => <HostPostRow post={item} number={index + 1} actionsLabel={labels.continue} onOpen={() => onEdit(item.id)} onActions={() => onEdit(item.id)} />}
          onScroll={scroll.onScroll}
          scrollEventThrottle={16}
          onEndReached={view.loadMore}
          onEndReachedThreshold={0.6}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={<LargeTitle title={labels.title} />}
          ListEmptyComponent={<HomeMessage icon="MessageCircle" text={labels.empty} />}
          ListFooterComponent={view.loadingMore ? <ActivityIndicator color={colors.primary} className="py-4" /> : null}
        />
      )}
    </SectionFrame>
  );
}
