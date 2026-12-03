import { View } from 'react-native';
import { IconButton, type LucideIcon } from '@mungini/ui-native';
import CountBadge from '@/components/common/CountBadge';

type Props = { icon: LucideIcon; label: string; count: number; onPress: () => void };

export default function BadgedIconButton({ icon, label, count, onPress }: Props) {
  return (
    <View>
      <IconButton icon={icon} label={label} onPress={onPress} />
      <CountBadge count={count} label={label} />
    </View>
  );
}
