import { TextInput, View } from 'react-native';
import { Text, useNativeTheme } from '@mungini/ui-native';

type Props = { label: string; value: string; onChange: (value: string) => void; disabled?: boolean };

export default function DescriptionField({ label, value, onChange, disabled }: Props) {
  const colors = useNativeTheme();

  return (
    <View className="gap-1">
      <Text variant="label" color="muted">
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        multiline
        textAlignVertical="top"
        value={value}
        onChangeText={onChange}
        editable={!disabled}
        placeholderTextColor={colors.mutedForeground}
        selectionColor={colors.primary}
        className="min-h-28 rounded-lg border border-border bg-background px-3 py-2 text-body text-foreground"
      />
    </View>
  );
}
