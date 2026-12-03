import { Pressable } from 'react-native';
import { haptic } from '../haptics/haptic';
import type { LucideIcon } from '../icon/icons';
import { useNativeTheme } from '../theme/useNativeTheme';

type IconButtonProps = {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  active?: boolean;
};

export const IconButton = ({ icon: Icon, label, onPress, active = false }: IconButtonProps) => {
  const colors = useNativeTheme();
  const press = () => {
    void haptic.toggle();
    onPress();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      onPress={press}
      className={`size-11 items-center justify-center rounded-full duration-200 active:opacity-70 ${active ? 'bg-gold-soft' : 'bg-muted'}`}
    >
      <Icon size={18} color={active ? colors.primary : colors.foreground} />
    </Pressable>
  );
};
