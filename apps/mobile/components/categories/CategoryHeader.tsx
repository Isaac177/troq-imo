import { View } from 'react-native';
import { Text } from '@mungini/ui-native';
import CategoryTiles from '@/components/home/CategoryTiles';
import LargeTitle from '@/components/navigation/LargeTitle';
import type { CategoryScreenView } from '@/hooks/categories/useCategoryScreen';

type Props = {
  view: CategoryScreenView;
  onOpenCategory: (code: string) => void;
};

export default function CategoryHeader({ view, onOpenCategory }: Props) {
  return (
    <View className="-mx-2.5 pb-2">
      <LargeTitle title={view.name} />
      {view.children.length > 0 ? (
        <View className="gap-1 pb-2">
          <Text variant="title" className="px-4">
            {view.labels.subcategories}
          </Text>
          <View className="px-2.5">
            <CategoryTiles items={view.children} onOpen={onOpenCategory} />
          </View>
        </View>
      ) : null}
      <Text variant="title" className="px-4 pb-2">
        {view.labels.results}
      </Text>
    </View>
  );
}
