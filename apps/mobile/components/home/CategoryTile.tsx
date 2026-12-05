import { Pressable, View } from 'react-native';
import { Text } from '@mungini/ui-native';
import CategoryArt from '@/components/home/CategoryArt';
import TileGlow from '@/components/home/TileGlow';
import { useCategoryTile } from '@/hooks/home/useCategoryTile';
import type { HomeCategory } from '@/types/home/home';

type Props = {
  item: HomeCategory;
  onPress: () => void;
  active?: boolean;
  width?: number;
  grow?: number;
};

export default function CategoryTile({ item, onPress, active = false, width = 148, grow }: Props) {
  const tile = useCategoryTile();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={item.name}
      onPress={onPress}
      style={grow === undefined ? { width } : { flexGrow: grow, flexBasis: 0 }}
      className={`h-[60px] overflow-hidden rounded-card px-3 py-2.5 duration-200 active:opacity-80 ${active ? 'bg-primary' : 'bg-muted'}`}
    >
      <TileGlow />
      <Text variant="bodyMedium" color={active ? 'onPrimary' : 'identity'} numberOfLines={2} className="pr-10">
        {item.name}
      </Text>
      <View pointerEvents="none" className={item.imageUrl ? 'absolute -bottom-1 -right-1' : 'absolute -bottom-2 -right-2 -rotate-[14deg]'}>
        <CategoryArt icon={item.icon} imageUrl={item.imageUrl} size={48} color={tile.iconColor} opacity={0.7} />
      </View>
    </Pressable>
  );
}
