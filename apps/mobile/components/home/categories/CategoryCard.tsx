import { Pressable, View } from 'react-native';
import { Text } from '@mungini/ui-native';
import CategoryArt from '@/components/home/CategoryArt';
import { useCategoryCard } from '@/hooks/home/useCategoryCard';

type Props = {
  name: string;
  icon: string;
  imageUrl: string | null;
  selected: boolean;
  onPress: () => void;
};

export default function CategoryCard({ name, icon, imageUrl, selected, onPress }: Props) {
  const card = useCategoryCard(selected);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={name}
      onPress={() => {
        onPress();
      }}
      className={`h-[76px] flex-1 overflow-hidden rounded-xl duration-200 active:opacity-70 ${card.cardClass}`}
    >
      <Text variant="bodyMedium" color={selected ? 'primary' : 'default'} numberOfLines={2} className="absolute left-2.5 right-7 top-2.5">
        {name}
      </Text>
      <View className={imageUrl ? 'absolute -bottom-1 -right-1' : 'absolute -bottom-2 -right-1.5 -rotate-6 opacity-90'}>
        <CategoryArt icon={icon} imageUrl={imageUrl} size={imageUrl ? 48 : 40} strokeWidth={1.5} color={card.iconColor} />
      </View>
    </Pressable>
  );
}
