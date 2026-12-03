import { Pressable, View } from 'react-native';
import { IconButton, Pencil, RemoteImage, Text } from '@mungini/ui-native';
import { useHostPostRow } from '@/hooks/host/useHostPostRow';
import type { HostPost } from '@/types/host/posts';

type Props = { post: HostPost; number: number; actionsLabel: string; onOpen: () => void; onActions: () => void };

export default function HostPostRow({ post, number, actionsLabel, onOpen, onActions }: Props) {
  const row = useHostPostRow(post);

  return (
    <View className="flex-row items-center gap-3 border-b border-border px-4 py-3">
      <Text variant="label" color="muted" className="w-5 text-center">
        {number}
      </Text>
      <Pressable accessibilityRole="button" accessibilityLabel={row.title} onPress={onOpen} className="min-w-0 flex-1 flex-row items-center gap-3 active:opacity-70">
        <RemoteImage uri={row.cover} label={row.title} fallback="" className="size-14 rounded-lg" />
        <View className="min-w-0 flex-1 gap-0.5">
          <Text variant="bodySemibold" numberOfLines={1}>
            {row.title}
          </Text>
          <Text variant="label" color={row.tone}>
            {row.status}
          </Text>
          {row.price ? (
            <Text variant="label" color="muted" numberOfLines={1}>
              {row.price}
            </Text>
          ) : null}
        </View>
      </Pressable>
      <IconButton icon={Pencil} label={actionsLabel} onPress={onActions} />
    </View>
  );
}
