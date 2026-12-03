import { FlashList } from '@shopify/flash-list';
import { ActivityIndicator, View } from 'react-native';
import Animated, { SlideInRight, SlideOutRight } from 'react-native-reanimated';
import { ArrowLeft, IconButton, Screen, useNativeTheme } from '@mungini/ui-native';
import HomeMessage from '@/components/home/HomeMessage';
import PostCard from '@/components/home/PostCard';
import SellerHeader from '@/components/sellers/SellerHeader';
import { useSellerScreen } from '@/hooks/sellers/useSellerScreen';
import type { HomeCard } from '@/types/home/home';

type Props = {
  sellerId: string;
  onClose: () => void;
  onOpenPost: (id: string) => void;
};

export default function SellerScreen({ sellerId, onClose, onOpenPost }: Props) {
  const view = useSellerScreen(sellerId, onClose);
  const colors = useNativeTheme();

  return (
    <Animated.View entering={SlideInRight.duration(260)} exiting={SlideOutRight.duration(220)} className="absolute inset-0 bg-background">
      <Screen scroll={false} edges={['top', 'bottom']}>
        <View className="h-12 justify-center px-3">
          <View className="flex-row">
            <IconButton icon={ArrowLeft} label={view.labels.back} onPress={onClose} />
          </View>
        </View>
        {view.state === 'ready' ? (
          <View className="flex-1 px-2.5">
            <FlashList<HomeCard>
              data={view.cards}
              numColumns={2}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <PostCard card={item} noPhoto={view.labels.noPhoto} onPress={() => onOpenPost(item.id)} />}
              onEndReached={view.loadMore}
              onEndReachedThreshold={0.6}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={
                <View className="-mx-2.5">
                  <SellerHeader view={view} />
                </View>
              }
              ListFooterComponent={view.loadingMore ? <ActivityIndicator color={colors.primary} className="py-4" /> : null}
            />
          </View>
        ) : view.state === 'error' ? (
          <HomeMessage icon="CircleDot" text={view.labels.error} actionLabel={view.labels.retry} onAction={view.retry} />
        ) : (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color={colors.primary} />
          </View>
        )}
      </Screen>
    </Animated.View>
  );
}
