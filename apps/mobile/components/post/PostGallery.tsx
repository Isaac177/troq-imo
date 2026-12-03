import { FlatList, View } from 'react-native';
import { RemoteImage, Text } from '@mungini/ui-native';
import { usePostGallery } from '@/hooks/post/usePostGallery';
import type { PostPhoto } from '@/types/post/post';

type Props = {
  photos: PostPhoto[];
  empty: string;
  counter: (current: number, total: number) => string;
};

export default function PostGallery({ photos, empty, counter }: Props) {
  const gallery = usePostGallery();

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
        renderItem={({ item }) => (
          <View style={{ width: gallery.width }}>
            <RemoteImage uri={item.url} label={item.alt} fallback={empty} className="aspect-[4/3] w-full" />
          </View>
        )}
        getItemLayout={(_, index) => ({ length: gallery.width, offset: gallery.width * index, index })}
      />
      {photos.length > 1 ? (
        <View className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1">
          <Text variant="labelMedium" className="text-white">
            {counter(gallery.index + 1, photos.length)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
