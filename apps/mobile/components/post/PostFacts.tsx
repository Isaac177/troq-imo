import { View } from 'react-native';
import { iconByName, Text, useNativeTheme } from '@mungini/ui-native';
import type { PostFact } from '@/types/post/post';

export default function PostFacts({ facts }: { facts: PostFact[] }) {
  const colors = useNativeTheme();

  return (
    <View className="flex-row flex-wrap gap-y-4">
      {facts.map((fact) => {
        const Icon = iconByName(fact.icon ?? 'Tag');
        return (
          <View key={fact.key} className="w-1/2 flex-row items-center gap-3 pr-3">
            <View className="size-10 items-center justify-center rounded-full bg-muted">
              <Icon size={18} color={colors.primary} />
            </View>
            <View className="min-w-0 flex-1 gap-0.5">
              <Text variant="label" color="muted" numberOfLines={1}>
                {fact.label}
              </Text>
              <Text variant="bodyMedium" numberOfLines={2}>
                {fact.value}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}
