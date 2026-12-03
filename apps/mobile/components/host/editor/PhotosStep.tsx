import { View } from 'react-native';
import { Button } from '@mungini/ui-native';
import PhotoGrid from '@/components/host/editor/PhotoGrid';
import type { PostEditorView } from '@/hooks/host/usePostEditor';

export default function PhotosStep({ view }: { view: PostEditorView }) {
  const { photos, t } = view;

  return (
    <View className="gap-4 px-4">
      <PhotoGrid photos={photos} t={t} editable={view.editable} />
      <Button label={view.revision.live ? t('actions.done') : t('photos.next')} disabled={photos.busy} onPress={() => (view.revision.live ? view.forceClose() : view.setStep('review'))} fullWidth />
    </View>
  );
}
