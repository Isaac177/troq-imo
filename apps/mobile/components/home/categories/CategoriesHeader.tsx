import { Pressable, View } from 'react-native';
import { ArrowLeft, Text, useNativeTheme } from '@mungini/ui-native';

type Props = {
  title: string;
  backLabel: string;
  onBack: () => void;
};

export default function CategoriesHeader({ title, backLabel, onBack }: Props) {
  const colors = useNativeTheme();

  return (
    <View className="h-12 flex-row items-center px-2">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={backLabel}
        hitSlop={8}
        onPress={onBack}
        className="size-11 items-center justify-center rounded-full duration-200 active:bg-muted"
      >
        <ArrowLeft size={20} color={colors.foreground} />
      </Pressable>
      <Text variant="title" className="flex-1 text-center" numberOfLines={1}>
        {title}
      </Text>
      <View className="size-11" />
    </View>
  );
}
