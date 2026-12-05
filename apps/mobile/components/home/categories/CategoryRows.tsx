import { View } from 'react-native';
import CategoryCard from '@/components/home/categories/CategoryCard';
import type { CategoriesScreenView } from '@/hooks/home/useCategoriesScreen';

type Props = {
  rows: CategoriesScreenView['sections'][number]['rows'];
  selected: string | null;
  onPick: (code: string) => void;
};

export default function CategoryRows({ rows, selected, onPick }: Props) {
  return (
    <View className="gap-2">
      {rows.map((row) => (
        <View key={row.items[0]!.code} className="flex-row gap-2">
          {row.items.map((item) => (
            <CategoryCard key={item.code} name={item.name} icon={item.icon} imageUrl={item.imageUrl} selected={selected === item.code} onPress={() => onPick(item.code)} />
          ))}
          {Array.from({ length: row.spacers }, (_, index) => (
            <View key={index} className="flex-1" />
          ))}
        </View>
      ))}
    </View>
  );
}
