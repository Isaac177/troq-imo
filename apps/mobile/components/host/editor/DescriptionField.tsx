import { View } from 'react-native';
import { ResizableTextArea, Text } from '@mungini/ui-native';

type Props = { label: string; value: string; onChange: (value: string) => void; disabled?: boolean };

export default function DescriptionField({ label, value, onChange, disabled }: Props) {
  return (
    <View className="gap-1">
      <Text variant="label" color="muted">
        {label}
      </Text>
      <ResizableTextArea label={label} value={value} onChange={onChange} disabled={disabled} initialHeight={240} />
    </View>
  );
}
