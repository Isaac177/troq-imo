import { View } from 'react-native';
import Animated, { type SharedValue } from 'react-native-reanimated';
import { Bell, IconButton, Text } from '@mungini/ui-native';
import LargeTitle from '@/components/navigation/LargeTitle';
import ThemeToggleButton from '@/components/home/ThemeToggleButton';
import { useCompactTitle } from '@/hooks/navigation/useCompactTitle';
import { useScreenHeader } from '@/hooks/navigation/useScreenHeader';

type Props = {
  title: string;
  onOpenNotifications?: () => void;
  scrollY?: SharedValue<number>;
};

export default function ScreenHeader({ title, onOpenNotifications, scrollY }: Props) {
  const header = useScreenHeader();
  const compact = useCompactTitle(scrollY);

  return (
    <View>
      <View className="h-12 justify-center px-4">
        {scrollY ? (
          <Animated.View pointerEvents="none" style={compact.title} className="absolute inset-x-0 items-center">
            <Text variant="bodySemibold" numberOfLines={1} accessibilityRole="header">
              {title}
            </Text>
          </Animated.View>
        ) : null}
        <View className="flex-row items-center justify-end gap-2">
          <ThemeToggleButton />
          {onOpenNotifications ? <IconButton icon={Bell} label={header.notificationsLabel} onPress={onOpenNotifications} /> : null}
        </View>
        {scrollY ? <Animated.View pointerEvents="none" style={compact.divider} className="absolute inset-x-0 bottom-0 h-px bg-border" /> : null}
      </View>
      {scrollY ? null : <LargeTitle title={title} />}
    </View>
  );
}
