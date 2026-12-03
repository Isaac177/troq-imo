import { Pressable, View } from 'react-native';
import { Check, Copy, Eye, IconButton, Pencil, Sparkles, Text, useNativeTheme } from '@mungini/ui-native';
import type { PostHeaderView } from '@/hooks/host/post/usePostHeader';

type Props = { view: PostHeaderView; property: string; canEdit: boolean; canPreview: boolean; onAskAi?: () => void; onEdit: () => void; onPreview: () => void };

export default function PostHeader({ view, property, canEdit, canPreview, onAskAi, onEdit, onPreview }: Props) {
  const colors = useNativeTheme();
  const { labels } = view;

  return (
    <View className="gap-2 px-4">
      <View className="flex-row items-center justify-between gap-2">
        <Pressable accessibilityRole="button" accessibilityLabel={labels.copy} onPress={view.copy} className="flex-row items-center gap-1.5 duration-200 active:opacity-70">
          <Text variant="bodySemibold">{view.number}</Text>
          {view.copied ? <Check size={14} color={colors.success} /> : <Copy size={14} color={colors.mutedForeground} />}
        </Pressable>
        <View className="flex-row gap-1">
          {onAskAi ? <IconButton icon={Sparkles} label={labels.askAi} onPress={onAskAi} /> : null}
          {canEdit ? <IconButton icon={Pencil} label={labels.edit} onPress={onEdit} /> : null}
          {canPreview ? <IconButton icon={Eye} label={labels.preview} onPress={onPreview} /> : null}
        </View>
      </View>
      <View className="flex-row flex-wrap items-center gap-x-2">
        <Text variant="label" color="primary">
          {view.status}
        </Text>
        <Text variant="label" color="muted">
          {view.kind}
        </Text>
        <Text variant="label" color="muted">
          {property}
        </Text>
      </View>
    </View>
  );
}
