import { View } from 'react-native';
import { MapPin, Text, useNativeTheme } from '@mungini/ui-native';
import PostMeta from '@/components/post/PostMeta';
import type { PostView } from '@/types/post/post';
import type { PostScreenView } from '@/hooks/post/usePostScreen';

type Props = {
  post: PostView;
  labels: PostScreenView['labels'];
};

export default function PostSummary({ post, labels }: Props) {
  const colors = useNativeTheme();

  return (
    <View className="gap-2">
      <View className="self-start rounded-lg bg-accent px-2 py-0.5">
        <Text variant="labelMedium">{post.kind}</Text>
      </View>
      <Text variant="title" className="text-[18px] leading-6">
        {post.title}
      </Text>
      <Text variant="title" color="gold" className="text-[18px]">
        {post.price}
      </Text>
      {post.place ? (
        <View className="flex-row items-start gap-1.5">
          <MapPin size={14} color={colors.mutedForeground} />
          <Text variant="body" color="muted" className="flex-1">
            {post.place}
          </Text>
        </View>
      ) : null}
      <PostMeta posted={post.posted} recordNumber={post.recordNumber} />
    </View>
  );
}
