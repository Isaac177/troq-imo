import { View } from 'react-native';
import { Text } from '@mungini/ui-native';
import { useCountBadge } from '@/hooks/common/useCountBadge';

type Props = { count: number; label?: string };

export default function CountBadge({ count, label }: Props) {
  const badge = useCountBadge(count);
  if (!badge.visible) return null;

  return (
    <View
      pointerEvents="none"
      accessibilityLabel={label ? `${label}: ${badge.text}` : badge.text}
      className="absolute -right-1 -top-1 h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1"
    >
      <Text variant="label" color="onPrimary" className="text-[10px] leading-3">
        {badge.text}
      </Text>
    </View>
  );
}
