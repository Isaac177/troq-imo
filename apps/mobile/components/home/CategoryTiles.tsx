import { ScrollView, View } from 'react-native';
import CategoryTile from '@/components/home/CategoryTile';
import { useCategoryTiles } from '@/hooks/home/useCategoryTiles';
import type { HomeCategory } from '@/types/home/home';

type Props = {
  items: HomeCategory[];
  onOpen: (code: string) => void;
};

export default function CategoryTiles({ items, onOpen }: Props) {
  const tiles = useCategoryTiles(items);

  if (items.length === 0) return null;

  return (
    <ScrollView className="h-[144px] grow-0" horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 px-1.5 pb-3 pt-1">
      {tiles.columns.map((column) => (
        <View key={column.items[0]?.code} className="gap-2">
          {column.items.map((item) => (
            <CategoryTile key={item.code} item={item} width={column.width} onPress={() => onOpen(item.code)} />
          ))}
        </View>
      ))}
    </ScrollView>
  );
}
