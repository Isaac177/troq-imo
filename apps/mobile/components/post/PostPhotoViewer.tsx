import { FlatList, Modal, ScrollView, StatusBar, View } from 'react-native';
import { Image } from 'expo-image';
import { IconButton, Text, X } from '@mungini/ui-native';
import { usePhotoViewer } from '@/hooks/post/usePhotoViewer';
import type { PostPhoto } from '@/types/post/post';

type Props = {
  photos: PostPhoto[];
  startIndex: number;
  visible: boolean;
  onClose: () => void;
  closeLabel: string;
  counter: (current: number, total: number) => string;
};

export default function PostPhotoViewer({ photos, startIndex, visible, onClose, closeLabel, counter }: Props) {
  const viewer = usePhotoViewer(startIndex, visible);

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <StatusBar hidden={visible} />
      <View className="flex-1 bg-black">
        <FlatList
          ref={viewer.list}
          data={photos}
          horizontal
          pagingEnabled
          initialScrollIndex={startIndex}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(photo) => photo.id}
          onMomentumScrollEnd={viewer.onScrollEnd}
          getItemLayout={(_, index) => ({ length: viewer.width, offset: viewer.width * index, index })}
          renderItem={({ item }) => (
            <ScrollView
              style={{ width: viewer.width, height: viewer.height }}
              contentContainerStyle={{ width: viewer.width, height: viewer.height }}
              maximumZoomScale={4}
              minimumZoomScale={1}
              bouncesZoom
              centerContent
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}
            >
              <Image source={{ uri: viewer.resolve(item.url) }} accessibilityLabel={item.alt} contentFit="contain" style={{ width: viewer.width, height: viewer.height }} />
            </ScrollView>
          )}
        />
        <View className="absolute inset-x-0 top-0 flex-row items-center justify-between px-3" style={{ paddingTop: viewer.topInset + 8 }}>
          <IconButton icon={X} label={closeLabel} onPress={onClose} />
          {photos.length > 1 ? (
            <View className="rounded-full bg-black/60 px-2.5 py-1">
              <Text variant="labelMedium" className="text-white">
                {counter(viewer.index + 1, photos.length)}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}
