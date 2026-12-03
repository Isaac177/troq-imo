import { View } from 'react-native';
import { Check, iconByName, optionIcon, Text, useNativeTheme } from '@mungini/ui-native';
import { useAmenityIcons } from '@/hooks/post/useAmenityIcons';
import type { PostGroup, PostGroupItem } from '@/types/post/post';

const ItemIcon = ({ name, color }: { name: string | null; color: string }) => {
  const Icon = iconByName(name ?? 'Tag');
  return (
    <View className="size-9 items-center justify-center rounded-full bg-muted">
      <Icon size={17} color={color} />
    </View>
  );
};

const ItemBody = ({ item, color, iconFor }: { item: PostGroupItem; color: string; iconFor: (label: string) => string | null }) => {
  if (item.chips.length > 0) {
    return (
      <View className="min-w-0 flex-1 gap-2">
        <Text variant="label" color="muted">
          {item.label}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {item.chips.map((chip) => {
            const name = iconFor(chip);
            const Icon = name ? optionIcon(name) : Check;
            return (
              <View key={chip} className="flex-row items-center gap-2 rounded-full bg-muted py-1.5 pl-2.5 pr-3.5">
                <Icon size={16} color={color} />
                <Text variant="bodyMedium">{chip}</Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  }
  if (item.value) {
    return (
      <View className="min-w-0 flex-1 gap-0.5">
        <Text variant="label" color="muted">
          {item.label}
        </Text>
        <Text variant="bodyMedium">{item.value}</Text>
      </View>
    );
  }
  return (
    <View className="min-w-0 flex-1 justify-center">
      <Text variant="bodyMedium">{item.label}</Text>
    </View>
  );
};

export default function PostAmenities({ groups }: { groups: PostGroup[] }) {
  const colors = useNativeTheme();
  const iconFor = useAmenityIcons();

  return (
    <View className="gap-6">
      {groups.map((group) => (
        <View key={group.name} className="gap-1">
          <Text variant="bodySemibold" className="pb-1">
            {group.name}
          </Text>
          {group.items.map((item, index) => (
            <View key={item.code} className={`flex-row items-start gap-3 py-3 ${index > 0 ? 'border-t border-border' : ''}`}>
              <ItemIcon name={item.icon} color={colors.primary} />
              <ItemBody item={item} color={colors.primary} iconFor={iconFor} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
