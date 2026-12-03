import { Pressable, View } from 'react-native';
import { RemoteImage, Text } from '@mungini/ui-native';
import type { ConversationRowModel } from '@/types/messages/messages';

type Props = {
  row: ConversationRowModel;
  closedLabel: string;
  onPress: () => void;
};

export default function ConversationRow({ row, closedLabel, onPress }: Props) {
  const initial = row.title.trim().charAt(0).toUpperCase();

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={row.title} onPress={onPress} className="flex-row items-center gap-3 px-4 py-3 duration-200 active:opacity-70">
      <RemoteImage uri={row.avatarUrl} label={row.title} fallback={initial} className="size-12 rounded-full" />
      <View className="min-w-0 flex-1 gap-0.5">
        <View className="flex-row items-center justify-between gap-2">
          <Text variant="bodySemibold" numberOfLines={1} className="flex-1">
            {row.title}
          </Text>
          <Text variant="label" color="muted">
            {row.time}
          </Text>
        </View>
        {row.subtitle ? (
          <Text variant="label" color="primary" numberOfLines={1}>
            {row.subtitle}
          </Text>
        ) : null}
        <View className="flex-row items-center gap-2">
          <Text variant="body" color="muted" numberOfLines={1} className="flex-1">
            {row.closed ? closedLabel : row.preview}
          </Text>
          {row.unread > 0 ? (
            <View className="h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5">
              <Text variant="label" color="onPrimary">
                {row.unread}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}
