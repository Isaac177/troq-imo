import { View } from 'react-native';
import { Text, useNativeTheme, UserRound } from '@mungini/ui-native';

type Props = {
  title: string;
  name: string;
  since: string;
  sinceLabel: string;
};

export default function PostSeller({ title, name, since, sinceLabel }: Props) {
  const colors = useNativeTheme();

  return (
    <View className="flex-row items-center gap-3 rounded-card bg-muted p-3">
      <View className="size-10 items-center justify-center rounded-full bg-card">
        <UserRound size={18} color={colors.foreground} />
      </View>
      <View className="min-w-0 flex-1">
        <Text variant="label" color="muted">
          {title}
        </Text>
        <Text variant="bodySemibold" numberOfLines={1}>
          {name}
        </Text>
        {since ? (
          <Text variant="label" color="muted">
            {sinceLabel} {since}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
