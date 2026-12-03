import { Sheet, SheetOption } from '@mungini/ui-native';
import type { HomeScreenView } from '@/hooks/home/useHomeScreen';

type Props = {
  view: HomeScreenView;
};

export default function CategorySheet({ view }: Props) {
  return (
    <Sheet visible={view.categoriesOpen} title={view.labels.allCategories} closeLabel={view.labels.close} onClose={view.closeCategories}>
      <SheetOption label={view.labels.allCategories} selected={view.category === null} onPress={() => view.pickCategory(null)} />
      {view.categoryOptions.map((option) => (
        <SheetOption
          key={option.code}
          label={option.name}
          indent={option.level > 1}
          selected={view.category === option.code}
          onPress={() => view.pickCategory(option.code)}
        />
      ))}
    </Sheet>
  );
}
