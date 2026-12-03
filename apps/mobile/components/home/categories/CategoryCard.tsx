import { Pressable, View } from 'react-native';
import { haptic, iconByName, Text } from '@mungini/ui-native';
import { useCategoryCard } from '@/hooks/home/useCategoryCard';

type Props = {
  name: string;
  icon: string;
  selected: boolean;
  onPress: () => void;
};

export default function CategoryCard({ name, icon, selected, onPress }: Props) {
  const card = useCategoryCard(selected);
  const Icon = iconByName(icon);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={name}
      onPress={() => {
        void haptic.toggle();
        onPress();
      }}
      className={`h-[76px] flex-1 overflow-hidden rounded-xl duration-200 active:opacity-70 ${card.cardClass}`}
    >
      <Text variant="bodyMedium" color={selected ? 'primary' : 'default'} numberOfLines={2} className="absolute left-2.5 right-7 top-2.5">
        {name}
      </Text>
      <View className="absolute -bottom-2 -right-1.5 -rotate-6 opacity-90">
        <Icon size={40} strokeWidth={1.5} color={card.iconColor} />
      </View>
    </Pressable>
  );
}
