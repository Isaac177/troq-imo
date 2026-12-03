import { Pressable, View } from 'react-native';
import { Plus, Text, haptic, useNativeTheme } from '@mungini/ui-native';

type Props = { label: string; onPress: () => void };

export default function TabBarPostButton({ label, onPress }: Props) {
  const colors = useNativeTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        void haptic.confirm();
        onPress();
      }}
      className="h-14 flex-1 items-center justify-center gap-0.5 pt-1.5 duration-200 active:opacity-70"
    >
      <View className="h-7 w-14 items-center justify-center">
        <View className="-mt-5 size-14 items-center justify-center rounded-full border-4 border-card bg-primary">
          <Plus size={26} color={colors.primaryForeground} strokeWidth={2.4} />
        </View>
      </View>
      <Text variant="labelMedium" color="muted" numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}
