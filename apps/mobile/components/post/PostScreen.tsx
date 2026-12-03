import { ActivityIndicator, View } from 'react-native';
import Animated, { SlideInRight, SlideOutRight } from 'react-native-reanimated';
import { Screen, useNativeTheme } from '@mungini/ui-native';
import HomeMessage from '@/components/home/HomeMessage';
import PostBody from '@/components/post/PostBody';
import PostContactBar from '@/components/post/PostContactBar';
import PostTopBar from '@/components/post/PostTopBar';
import { usePostScreen } from '@/hooks/post/usePostScreen';
import { usePostShare } from '@/hooks/post/usePostShare';

type Props = {
  listingId: string;
  onClose: () => void;
  onOpenSeller: (id: string) => void;
  onOpenChat: (id: string) => void;
};

export default function PostScreen({ listingId, onClose, onOpenSeller, onOpenChat }: Props) {
  const screen = usePostScreen(listingId, onClose);
  const colors = useNativeTheme();
  const share = usePostShare(screen.view?.title ?? '', screen.view?.shareUrl ?? '');

  return (
    <Animated.View entering={SlideInRight.duration(260)} exiting={SlideOutRight.duration(220)} className="absolute inset-0 bg-background">
      <Screen scroll={false} edges={['top', 'bottom']}>
        <PostTopBar backLabel={screen.labels.back} shareLabel={screen.labels.share} onBack={onClose} onShare={share.share} canShare={screen.view !== null} listingId={screen.view?.id ?? null} />
        {screen.state === 'ready' && screen.view ? (
          <>
            <PostBody post={screen.view} labels={screen.labels} onOpenSeller={onOpenSeller} />
            <PostContactBar listingId={screen.view.id} mask={screen.view.contactMask} phoneHidden={screen.view.phoneHidden} phoneHiddenNote={screen.labels.phoneHidden} title={screen.view.title} onOpenChat={onOpenChat} />
          </>
        ) : screen.state === 'error' ? (
          <HomeMessage icon="CircleDot" text={screen.labels.error} actionLabel={screen.labels.retry} onAction={screen.retry} />
        ) : (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color={colors.primary} />
          </View>
        )}
      </Screen>
    </Animated.View>
  );
}
