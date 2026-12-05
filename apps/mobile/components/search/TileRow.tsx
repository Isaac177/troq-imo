import { ScrollView } from 'react-native';
import CategoryTile from '@/components/home/CategoryTile';
import type { HomeCategory } from '@/types/home/home';
import { tileWidth } from '@/utils/home/tileWidths';

type Props = { items: HomeCategory[]; value: string; onChange: (code: string) => void };

export default function TileRow({ items, value, onChange }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 px-3">
      {items.map((item) => (
        <CategoryTile key={item.code} item={item} width={tileWidth(item.name)} active={item.code === value} onPress={() => onChange(item.code)} />
      ))}
    </ScrollView>
  );
}
