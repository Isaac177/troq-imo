import { Pressable, View } from 'react-native';
import { Search, Text } from '@mungini/ui-native';
import { useSearchField } from '@/hooks/home/useSearchField';

type Props = {
  placeholder: string;
  findLabel: string;
  onPress: () => void;
};

export default function SearchField({ placeholder, findLabel, onPress }: Props) {
  const field = useSearchField();

  return (
    <Pressable
      accessibilityRole="search"
      accessibilityLabel={placeholder}
      onPress={onPress}
      className="h-12 flex-1 flex-row overflow-hidden rounded-2xl border-2 border-primary bg-primary duration-200 active:opacity-90"
    >
      <View className="min-w-0 flex-1 flex-row items-center rounded-2xl bg-background pl-2.5">
        <Search size={15} color={field.iconColor} />
        <Text color="muted" numberOfLines={1} className="min-w-0 flex-1 px-2">
          {placeholder}
        </Text>
      </View>
      <View accessibilityLabel={findLabel} className="items-center justify-center px-3.5">
        <Search size={16} color={field.onPrimary} />
      </View>
    </Pressable>
  );
}
