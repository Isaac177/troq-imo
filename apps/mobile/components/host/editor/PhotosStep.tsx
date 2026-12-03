import { ActivityIndicator, View } from 'react-native';
import { Button, Camera, ImagePlus, RemoteImage, Text, X, IconButton, useNativeTheme } from '@mungini/ui-native';
import PhotoTile from '@/components/host/editor/PhotoTile';
import type { PostEditorView } from '@/hooks/host/usePostEditor';

export default function PhotosStep({ view }: { view: PostEditorView }) {
  const { photos, t } = view;
  const colors = useNativeTheme();
  const need = photos.min > photos.count ? t('photos.need', { min: photos.min }) : null;

  return (
    <View className="gap-4 px-4">
      <Text variant="bodySemibold">{t('photos.count', { count: photos.count, max: photos.max })}</Text>
      {need ? (
        <Text variant="label" color="muted">
          {need}
        </Text>
      ) : null}
      {view.editable ? (
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Button label={t('photos.gallery')} variant="outline" icon={ImagePlus} disabled={photos.full} onPress={photos.pickFromLibrary} fullWidth />
          </View>
          <View className="flex-1">
            <Button label={t('photos.camera')} variant="outline" icon={Camera} disabled={photos.full} onPress={photos.takePhoto} fullWidth />
          </View>
        </View>
      ) : null}
      {photos.error ? (
        <Text variant="label" color="destructive" accessibilityRole="alert">
          {photos.error}
        </Text>
      ) : null}
      {photos.loading ? <ActivityIndicator color={colors.primary} /> : null}
      <View className="flex-row flex-wrap justify-between gap-y-3">
        {photos.photos.map((photo, index) => (
          <PhotoTile
            key={photo.id}
            uri={photo.cardUrl ?? photo.url ?? null}
            alt={photo.fileName}
            cover={photo.isCover}
            coverLabel={t('photos.cover')}
            makeCoverLabel={t('photos.makeCover')}
            earlierLabel={t('photos.earlier')}
            laterLabel={t('photos.later')}
            removeLabel={t('photos.remove')}
            first={index === 0}
            last={index === photos.photos.length - 1}
            onCover={() => photos.makeCover(photo.id)}
            onEarlier={() => photos.move(photo.id, -1)}
            onLater={() => photos.move(photo.id, 1)}
            onRemove={() => photos.remove(photo.id)}
          />
        ))}
        {photos.pending.map((item) => (
          <View key={item.key} className="w-[48%] gap-1">
            <View className="aspect-[4/3] overflow-hidden rounded-lg bg-muted">
              <RemoteImage uri={item.uri} label={t('photos.uploading')} fallback="" className="h-full w-full opacity-60" />
              <View className="absolute inset-0 items-center justify-center">
                {item.status === 'uploading' ? <ActivityIndicator color={colors.primary} /> : null}
              </View>
            </View>
            {item.status === 'failed' ? (
              <View className="flex-row items-center justify-between">
                <Text variant="label" color="destructive" numberOfLines={1} className="flex-1">
                  {item.error ?? t('photos.failed')}
                </Text>
                <IconButton icon={X} label={t('photos.dismiss')} onPress={() => photos.dismissPending(item.key)} />
              </View>
            ) : (
              <Text variant="label" color="muted">
                {t('photos.uploading')}
              </Text>
            )}
          </View>
        ))}
      </View>
      {!photos.loading && photos.count === 0 && photos.pending.length === 0 ? (
        <Text variant="body" color="muted">
          {t('photos.empty')}
        </Text>
      ) : null}
      <Button label={view.revision.live ? t('actions.done') : t('photos.next')} disabled={photos.busy} onPress={() => (view.revision.live ? view.forceClose() : view.setStep('review'))} fullWidth />
    </View>
  );
}
