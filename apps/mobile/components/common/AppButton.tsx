import { Button, Text } from '@expo/ui';
import { type AppButtonVariant, useAppButton } from '@/hooks/common/useAppButton';

type Props = {
  label: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  disabled?: boolean;
  busy?: boolean;
};

export default function AppButton({ label, onPress, variant = 'primary', disabled = false, busy = false }: Props) {
  const button = useAppButton({ variant, disabled, busy });

  return (
    <Button variant={button.expoVariant} disabled={button.inactive} onPress={onPress} style={button.style}>
      <Text textStyle={button.textStyle}>{label}</Text>
    </Button>
  );
}
