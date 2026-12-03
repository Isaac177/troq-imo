import { Pressable, View } from 'react-native';
import { BadgeCheck, BellOff, Building2, IconButton, RemoteImage, Text, UserRound, useNativeTheme } from '@mungini/ui-native';
import type { FollowingScreenView } from '@/hooks/account/useFollowingScreen';

type Row = FollowingScreenView['rows'][number];

type Props = {
  row: Row;
  labels: FollowingScreenView['labels'];
  busy: boolean;
  onOpen: () => void;
  onUnfollow: () => void;
};

export default function FollowingRow({ row, labels, busy, onOpen, onUnfollow }: Props) {
  const colors = useNativeTheme();
  const Icon = row.business ? Building2 : UserRound;

  return (
    <View className={`flex-row items-center gap-3 px-4 py-3 duration-200 ${busy ? 'opacity-50' : ''}`}>
      <Pressable accessibilityRole="button" accessibilityLabel={row.name} onPress={onOpen} className="min-w-0 flex-1 flex-row items-center gap-3 active:opacity-70">
        <RemoteImage uri={row.logoUrl} label={row.name} fallback="" className="size-11 rounded-full bg-muted" />
        <View className="min-w-0 flex-1 gap-0.5">
          <Text variant="bodySemibold" numberOfLines={1}>
            {row.name}
          </Text>
          <View className="flex-row flex-wrap items-center gap-x-3">
            <View className="flex-row items-center gap-1">
              <Icon size={12} color={colors.mutedForeground} />
              <Text variant="label" color="muted">
                {row.kind}
              </Text>
            </View>
            {row.verified ? (
              <View className="flex-row items-center gap-1">
                <BadgeCheck size={12} color={colors.primary} />
                <Text variant="label" color="primary">
                  {labels.verified}
                </Text>
              </View>
            ) : null}
            <Text variant="label" color="muted">
              {row.live} {labels.posts}
            </Text>
          </View>
        </View>
      </Pressable>
      <IconButton icon={BellOff} label={labels.unfollow} onPress={busy ? () => undefined : onUnfollow} />
    </View>
  );
}
