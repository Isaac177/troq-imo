import { View } from 'react-native';
import { iconByName, Text, useNativeTheme } from '@mungini/ui-native';
import type { PostGroup } from '@/types/post/post';

export default function PostAmenities({ groups }: { groups: PostGroup[] }) {
  const colors = useNativeTheme();

  return (
    <View className="gap-5">
      {groups.map((group) => (
        <View key={group.name} className="gap-3">
          <Text variant="bodySemibold">{group.name}</Text>
          <View className="flex-row flex-wrap gap-y-3">
            {group.items.map((item) => {
              const Icon = iconByName(item.icon ?? 'Check');
              return (
                <View key={item.code} className="w-1/2 flex-row items-center gap-2.5 pr-3">
                  <Icon size={18} color={colors.mutedForeground} />
                  <Text variant="body" className="flex-1">
                    {item.name}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}
