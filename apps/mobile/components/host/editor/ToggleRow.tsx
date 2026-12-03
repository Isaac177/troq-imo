import { Switch, View } from 'react-native';
import { Text, useNativeTheme } from '@mungini/ui-native';

type Props = { label: string; hint: string; value: boolean; onChange: (value: boolean) => void; disabled?: boolean };

export default function ToggleRow({ label, hint, value, onChange, disabled }: Props) {
  const colors = useNativeTheme();

  return (
    <View className="flex-row items-center gap-3">
      <View className="flex-1 gap-0.5">
        <Text variant="body">{label}</Text>
        <Text variant="label" color="muted">
          {hint}
        </Text>
      </View>
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} disabled={disabled} trackColor={{ true: colors.primary, false: colors.border }} />
    </View>
  );
}
