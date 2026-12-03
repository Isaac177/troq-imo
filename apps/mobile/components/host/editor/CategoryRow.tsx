import { Pressable, View } from 'react-native';
import { ChevronLeft, ChevronRight, iconByName, Text, useNativeTheme } from '@mungini/ui-native';

type Props = { label: string; icon?: string | null; branch?: boolean; back?: boolean; onPress: () => void };

export default function CategoryRow({ label, icon = null, branch = false, back = false, onPress }: Props) {
  const colors = useNativeTheme();
  const Icon = icon === null ? null : iconByName(icon);

  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-14 flex-row items-center gap-3 border-b border-border px-4 py-2 duration-200 active:opacity-70">
      {back ? <ChevronLeft size={16} color={colors.mutedForeground} /> : null}
      {Icon === null ? null : (
        <View className="size-9 items-center justify-center rounded-full bg-muted">
          <Icon size={18} color={colors.primary} />
        </View>
      )}
      <Text variant="body" className="flex-1">
        {label}
      </Text>
      {branch ? <ChevronRight size={16} color={colors.mutedForeground} /> : null}
    </Pressable>
  );
}
