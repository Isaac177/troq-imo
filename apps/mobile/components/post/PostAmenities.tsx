import { View } from 'react-native';
import { Check, Text, useNativeTheme } from '@mungini/ui-native';
import type { PostGroup } from '@/types/post/post';

export default function PostAmenities({ groups }: { groups: PostGroup[] }) {
  const colors = useNativeTheme();

  return (
    <View className="gap-4">
      {groups.map((group) => (
        <View key={group.name} className="gap-2">
          <Text variant="bodySemibold">{group.name}</Text>
          <View className="flex-row flex-wrap gap-2">
            {group.items.map((item) => (
              <View key={item.code} className="max-w-full flex-row items-center gap-1.5 rounded-2xl bg-muted px-2.5 py-1">
                <Check size={12} color={colors.primary} />
                <Text variant="label" className="shrink">
                  {item.name}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}
