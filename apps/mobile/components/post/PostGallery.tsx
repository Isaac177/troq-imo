import { FlatList, Pressable, View } from 'react-native';
import { RemoteImage, Text } from '@mungini/ui-native';
import PostPhotoViewer from '@/components/post/PostPhotoViewer';
import { usePostGallery } from '@/hooks/post/usePostGallery';
import { usePostViewer } from '@/hooks/post/usePostViewer';
import type { PostPhoto } from '@/types/post/post';

type Props = {
  photos: PostPhoto[];
  empty: string;
  counter: (current: number, total: number) => string;
  galleryLabel: string;
  closeLabel: string;
};

export default function PostGallery({ photos, empty, counter, galleryLabel, closeLabel }: Props) {
  const gallery = usePostGallery();
  const viewer = usePostViewer();

  if (photos.length === 0) {
    return <RemoteImage uri={null} label={empty} fallback={empty} className="aspect-[4/3] w-full" />;
  }

  return (
    <View>
      <FlatList
        data={photos}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(photo) => photo.id}
        onMomentumScrollEnd={gallery.onScrollEnd}
        renderItem={({ item, index }) => (
          <Pressable accessibilityRole="imagebutton" accessibilityLabel={galleryLabel} onPress={() => viewer.open(index)} style={{ width: gallery.width }}>
            <RemoteImage uri={item.url} label={item.alt} fallback={empty} className="aspect-[4/3] w-full" />
          </Pressable>
        )}
        getItemLayout={(_, index) => ({ length: gallery.width, offset: gallery.width * index, index })}
      />
      {photos.length > 1 ? (
        <View pointerEvents="none" className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1">
          <Text variant="labelMedium" className="text-white">
            {counter(gallery.index + 1, photos.length)}
          </Text>
        </View>
      ) : null}
      <PostPhotoViewer photos={photos} startIndex={viewer.startIndex} visible={viewer.visible} onClose={viewer.close} closeLabel={closeLabel} counter={counter} />
    </View>
  );
}
