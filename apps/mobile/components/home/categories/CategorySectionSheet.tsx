import { View } from 'react-native';
import { Button, Sheet } from '@mungini/ui-native';
import CategoryRows from '@/components/home/categories/CategoryRows';
import type { CategoriesScreenView } from '@/hooks/home/useCategoriesScreen';

type Props = {
  section: CategoriesScreenView['sections'][number] | null;
  selected: string | null;
  open: boolean;
  closeLabel: string;
  onClose: () => void;
  onPick: (code: string) => void;
};

export default function CategorySectionSheet({ section, open, selected, closeLabel, onClose, onPick }: Props) {
  return (
    <Sheet
      visible={open}
      title={section?.name ?? ''}
      closeLabel={closeLabel}
      onClose={onClose}
      footer={section ? <Button label={section.allInLabel} onPress={() => onPick(section.code)} /> : null}
    >
      {section ? (
        <View className="px-2 pb-2 pt-2">
          <CategoryRows rows={section.rows} selected={selected} onPick={onPick} />
        </View>
      ) : null}
    </Sheet>
  );
}
