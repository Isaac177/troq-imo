import { Pressable, View } from 'react-native';
import { ChevronRight, FieldFrame, Sheet, Text, useNativeTheme } from '@mungini/ui-native';
import type { CategoryNode } from '@mungini/types';
import CategoryRow from '@/components/host/editor/CategoryRow';
import { useCategoryPicker } from '@/hooks/host/useCategoryPicker';

type Props = { label: string; placeholder: string; selectedLabel: string; tree: CategoryNode[]; backLabel: string; closeLabel: string; onSelect: (id: string) => void; disabled?: boolean };

export default function CategoryPicker({ label, placeholder, selectedLabel, tree, backLabel, closeLabel, onSelect, disabled }: Props) {
  const picker = useCategoryPicker(tree, onSelect);
  const colors = useNativeTheme();

  return (
    <>
      <FieldFrame label={label} required>
        <Pressable
          accessibilityRole="combobox"
          accessibilityLabel={label}
          disabled={disabled}
          onPress={picker.show}
          className="h-12 flex-row items-center justify-between rounded-lg border border-border bg-background px-3 duration-200 active:opacity-70"
        >
          <Text variant="body" color={selectedLabel === '' ? 'muted' : 'default'} numberOfLines={1} className="flex-1">
            {selectedLabel === '' ? placeholder : selectedLabel}
          </Text>
          <ChevronRight size={16} color={colors.mutedForeground} />
        </Pressable>
      </FieldFrame>
      <Sheet visible={picker.open} title={picker.heading ?? label} closeLabel={closeLabel} onClose={picker.close}>
        <View>
          {picker.canGoBack ? <CategoryRow label={backLabel} back onPress={picker.goBack} /> : null}
          {picker.items.map((node) => (
            <CategoryRow key={node.id} label={node.name} icon={node.icon} branch={picker.isBranch(node)} onPress={() => picker.choose(node)} />
          ))}
        </View>
      </Sheet>
    </>
  );
}
