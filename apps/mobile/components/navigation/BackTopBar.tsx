import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { type SharedValue } from 'react-native-reanimated';
import { ArrowLeft, IconButton, Text } from '@mungini/ui-native';
import { useCompactTitle } from '@/hooks/navigation/useCompactTitle';

type Props = {
  name: string;
  backLabel: string;
  onBack: () => void;
  scrollY: SharedValue<number>;
  right?: ReactNode;
};

export default function BackTopBar({ name, backLabel, onBack, scrollY, right }: Props) {
  const compact = useCompactTitle(scrollY);

  return (
    <View className="h-12 justify-center px-3">
      <Animated.View pointerEvents="none" style={compact.title} className="absolute inset-x-0 items-center px-16">
        <Text variant="bodySemibold" numberOfLines={1} accessibilityRole="header">
          {name}
        </Text>
      </Animated.View>
      <View className="flex-row items-center justify-between">
        <IconButton icon={ArrowLeft} label={backLabel} onPress={onBack} />
        {right}
      </View>
      <Animated.View pointerEvents="none" style={compact.divider} className="absolute inset-x-0 bottom-0 h-px bg-border" />
    </View>
  );
}
