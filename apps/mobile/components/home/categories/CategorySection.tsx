import { Pressable, View } from 'react-native';
import { ArrowRight, haptic, Text, useNativeTheme } from '@mungini/ui-native';
import CategoryRows from '@/components/home/categories/CategoryRows';
import type { CategoriesScreenView } from '@/hooks/home/useCategoriesScreen';

type Section = CategoriesScreenView['sections'][number];

type Props = {
  section: Section;
  selected: string | null;
  onPick: (code: string) => void;
  onOpen: (code: string) => void;
};

export default function CategorySection({ section, selected, onPick, onOpen }: Props) {
  const colors = useNativeTheme();

  return (
    <View className="gap-2.5">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={section.name}
        onPress={() => {
          void haptic.toggle();
          onOpen(section.code);
        }}
        className="flex-row items-center gap-2 self-start duration-200 active:opacity-70"
      >
        <Text variant="title">{section.name}</Text>
        <View className="size-5 items-center justify-center rounded-full bg-foreground">
          <ArrowRight size={12} color={colors.background} />
        </View>
      </Pressable>
      <CategoryRows rows={section.rows} selected={selected} onPick={onPick} />
    </View>
  );
}
