import { ActivityIndicator, Pressable } from 'react-native';
import type { LucideIcon } from '../icon/icons';
import { Text } from '../text/Text';
import { useNativeTheme } from '../theme/useNativeTheme';

const variants = {
  primary: { box: 'bg-primary', text: 'onPrimary' },
  outline: { box: 'border border-border bg-card', text: 'default' },
  ghost: { box: 'bg-transparent', text: 'primary' },
  destructive: { box: 'bg-destructive', text: 'onPrimary' },
} as const;

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: keyof typeof variants;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: LucideIcon;
};

export const Button = ({ label, onPress, variant = 'primary', disabled = false, loading = false, fullWidth = false, icon: Icon }: ButtonProps) => {
  const colors = useNativeTheme();
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      hitSlop={4}
      className={`h-12 flex-row items-center justify-center gap-2 rounded-lg px-4 duration-200 active:opacity-70 ${variants[variant].box} ${fullWidth ? 'self-stretch' : ''} ${inactive ? 'opacity-50' : ''}`}
    >
      {loading ? <ActivityIndicator size="small" color={variant === 'primary' ? colors.primaryForeground : colors.primary} /> : null}
      {Icon && !loading ? <Icon size={14} color={variant === 'primary' ? colors.primaryForeground : colors.foreground} /> : null}
      <Text variant="bodyMedium" color={variants[variant].text}>
        {label}
      </Text>
    </Pressable>
  );
};
