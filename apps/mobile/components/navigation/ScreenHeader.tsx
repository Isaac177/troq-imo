import { View } from 'react-native';
import Animated, { type SharedValue } from 'react-native-reanimated';
import { Bell, Headset, IconButton, Text } from '@mungini/ui-native';
import BadgedIconButton from '@/components/common/BadgedIconButton';
import LargeTitle from '@/components/navigation/LargeTitle';
import ThemeToggleButton from '@/components/home/ThemeToggleButton';
import { useCompactTitle } from '@/hooks/navigation/useCompactTitle';
import { useScreenHeader } from '@/hooks/navigation/useScreenHeader';

type Props = {
  title: string;
  onOpenNotifications?: () => void;
  support?: { label: string; busy: boolean; onPress: () => void };
  scrollY?: SharedValue<number>;
};

export default function ScreenHeader({ title, onOpenNotifications, support, scrollY }: Props) {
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
          {support ? <IconButton icon={Headset} label={support.label} onPress={support.busy ? () => undefined : support.onPress} /> : null}
          <ThemeToggleButton />
          {onOpenNotifications ? <BadgedIconButton icon={Bell} label={header.notificationsLabel} count={header.notificationsCount} onPress={onOpenNotifications} /> : null}
        </View>
        {scrollY ? <Animated.View pointerEvents="none" style={compact.divider} className="absolute inset-x-0 bottom-0 h-px bg-border" /> : null}
      </View>
      {scrollY ? null : <LargeTitle title={title} />}
    </View>
  );
}
