import { Pressable, View } from 'react-native';
import { Text } from '@mungini/ui-native';
import { useNotificationRow } from '@/hooks/notifications/useNotificationRow';
import type { NotificationRowModel } from '@/types/notifications/notifications';

type Props = { row: NotificationRowModel };

export default function NotificationRow({ row }: Props) {
  const style = useNotificationRow(row);
  const Icon = row.icon;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={row.title} onPress={row.onPress} className="flex-row gap-3 px-4 py-3 duration-200 active:opacity-70">
      <View className="size-10 items-center justify-center rounded-full bg-muted">
        <Icon size={18} color={style.iconColor} />
      </View>
      <View className="min-w-0 flex-1 gap-0.5">
        <View className="flex-row items-start gap-2">
          <Text variant={row.read ? 'body' : 'bodySemibold'} numberOfLines={2} className="flex-1">
            {row.title}
          </Text>
          {row.read ? null : <View className="mt-1.5 size-2 rounded-full bg-primary" />}
        </View>
        <Text variant="body" color="muted" numberOfLines={3}>
          {row.body}
        </Text>
        <Text variant="label" color="muted">
          {row.typeLabel} · {row.timestamp}
        </Text>
      </View>
    </Pressable>
  );
}
