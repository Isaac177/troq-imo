import { Pressable } from 'react-native';
import { Text } from '../text/Text';

const variants = {
  primary: { box: 'bg-primary', text: 'onPrimary' },
  outline: { box: 'border border-border bg-card', text: 'default' },
  ghost: { box: 'bg-transparent', text: 'primary' },
} as const;

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: keyof typeof variants;
  disabled?: boolean;
};

export const Button = ({ label, onPress, variant = 'primary', disabled = false }: ButtonProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    disabled={disabled}
    onPress={onPress}
    hitSlop={4}
    className={`h-9 items-center justify-center rounded-lg px-4 duration-200 active:opacity-70 ${variants[variant].box} ${disabled ? 'opacity-50' : ''}`}
  >
    <Text variant="bodyMedium" color={variants[variant].text}>
      {label}
    </Text>
  </Pressable>
);
