import { Pressable, View } from 'react-native';
import { iconByName, Text } from '@mungini/ui-native';
import TileGlow from '@/components/home/TileGlow';
import { useCategoryTile } from '@/hooks/home/useCategoryTile';
import type { HomeCategory } from '@/types/home/home';

type Props = {
  item: HomeCategory;
  selected: boolean;
  onPress: () => void;
};

export default function CategoryTile({ item, selected, onPress }: Props) {
  const tile = useCategoryTile();
  const Icon = iconByName(item.icon);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={item.name}
      onPress={onPress}
      className={`h-[60px] w-[148px] overflow-hidden rounded-card px-3 py-2.5 duration-200 active:opacity-80 ${selected ? 'bg-accent' : 'bg-muted'}`}
    >
      <TileGlow />
      <Text variant="bodyMedium" color="identity" numberOfLines={2} className="max-w-[64%]">
        {item.name}
      </Text>
      <View pointerEvents="none" className="absolute -bottom-2 -right-2 -rotate-[14deg]">
        <Icon size={54} color={tile.iconColor} opacity={0.7} />
      </View>
    </Pressable>
  );
}
