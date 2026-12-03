import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import CountBadge from '@/components/common/CountBadge';
import { Text, type LucideIcon } from '@mungini/ui-native';
import { useTabBarItem } from '@/hooks/navigation/useTabBarItem';

type Props = {
  label: string;
  icon: LucideIcon;
  active: boolean;
  badge?: number;
  onSelect: () => void;
};

export default function TabBarItem({ label, icon: Icon, active, badge = 0, onSelect }: Props) {
  const item = useTabBarItem({ active, onSelect });

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      onPress={item.press}
      className="h-14 flex-1 items-center justify-center gap-0.5 pt-1.5"
    >
      <View className="h-7 w-14 items-center justify-center">
        <Animated.View style={item.iconStyle}>
          <Icon size={20} color={item.iconColor} strokeWidth={active ? 2.4 : 2} />
        </Animated.View>
        <View className="absolute right-3 top-0">
          <CountBadge count={badge} label={label} />
        </View>
      </View>
      <Text variant="labelMedium" color={active ? 'primary' : 'muted'} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}
