import { Text } from '@mungini/ui-native';
import { View } from 'react-native';
import PhotoGrid from '@/components/host/editor/PhotoGrid';
import PostContentBlock from '@/components/host/post/PostContentBlock';
import PostThreads from '@/components/host/post/PostThreads';
import type { PostDetailTabView } from '@/hooks/host/post/usePostDetailTab';

type Props = { view: PostDetailTabView; closeLabel: string };

export default function PostDetailTab({ view, closeLabel }: Props) {
  return (
    <View className="gap-5">
      <PostContentBlock view={view.details} />
      <View className="gap-2 px-4">
        <Text variant="bodySemibold">{view.details.labels.photos}</Text>
        <PhotoGrid photos={view.photos} t={view.t} editable={view.editable} />
      </View>
      <PostThreads view={view.threads} closeLabel={closeLabel} />
    </View>
  );
}
