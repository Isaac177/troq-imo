import { Pressable } from 'react-native';
import { haptic, LayoutGrid, Text } from '@mungini/ui-native';
import { useCategoryCard } from '@/hooks/home/useCategoryCard';

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export default function CategoryShowAll({ label, selected, onPress }: Props) {
  const card = useCategoryCard(selected);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={() => {
        void haptic.toggle();
        onPress();
      }}
      className={`h-11 flex-row items-center gap-2 rounded-2xl px-3 duration-200 active:opacity-70 ${card.cardClass}`}
    >
      <LayoutGrid size={18} color={card.iconColor} />
      <Text variant="bodyMedium" color={selected ? 'primary' : 'default'}>
        {label}
      </Text>
    </Pressable>
  );
}
