import { ActivityIndicator, View } from 'react-native';
import { Button, KeyboardScroll, SegmentedControl, Sheet, Text, useNativeTheme } from '@mungini/ui-native';
import HomeMessage from '@/components/home/HomeMessage';
import LargeTitle from '@/components/navigation/LargeTitle';
import SectionFrame from '@/components/account/sections/SectionFrame';
import ListingDetailsStep from '@/components/host/editor/ListingDetailsStep';
import PhotosStep from '@/components/host/editor/PhotosStep';
import ReviewStep from '@/components/host/editor/ReviewStep';
import { usePostEditor } from '@/hooks/host/usePostEditor';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';

type Props = { ownerId: string; listingId: string | null; onClose: () => void; onSubmitted: () => void };

export default function PostEditorScreen(props: Props) {
  const view = usePostEditor(props);
  const scroll = useScrollHeader();
  const colors = useNativeTheme();
  const { t } = view;

  return (
    <SectionFrame title={view.title} backLabel={view.back} scrollY={scroll.scrollY} onClose={view.requestClose}>
      {view.loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : view.failed ? (
        <HomeMessage icon="CircleDot" text={t('editor.loadError')} />
      ) : (
        <KeyboardScroll bottomOffset={24} onScroll={scroll.onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerClassName="gap-4 pb-10">
          <LargeTitle title={view.title} />
          <View className="px-4">
            <SegmentedControl items={view.stepItems} value={view.step} onChange={view.changeStep} label={view.title} />
          </View>
          {view.step === 'details' ? <ListingDetailsStep view={view} /> : null}
          {view.step === 'photos' ? <PhotosStep view={view} /> : null}
          {view.step === 'review' ? <ReviewStep view={view} /> : null}
        </KeyboardScroll>
      )}
      <Sheet visible={view.leaveOpen} title={t('editor.unsavedTitle')} closeLabel={t('editor.stay')} onClose={view.stayOpen}>
        <View className="gap-3 px-4 pb-4">
          <Text variant="body" color="muted">
            {t('editor.unsavedText')}
          </Text>
          <Button label={t('editor.stay')} onPress={view.stayOpen} fullWidth />
          <Button label={t('editor.discard')} variant="destructive" onPress={view.forceClose} fullWidth />
        </View>
      </Sheet>
    </SectionFrame>
  );
}
