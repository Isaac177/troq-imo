import { Pressable } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';
import { Sparkles, haptic, useNativeTheme } from '@mungini/ui-native';

type Props = { label: string; onPress: () => void };

export default function AssistantFab({ label, onPress }: Props) {
  const colors = useNativeTheme();

  return (
    <Animated.View entering={ZoomIn.duration(200)} exiting={ZoomOut.duration(200)} className="absolute bottom-4 right-4">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => {
          void haptic.confirm();
          onPress();
        }}
        className="size-14 items-center justify-center rounded-full bg-primary shadow-lg duration-200 active:opacity-80"
      >
        <Sparkles size={24} color={colors.primaryForeground} />
      </Pressable>
    </Animated.View>
  );
}
