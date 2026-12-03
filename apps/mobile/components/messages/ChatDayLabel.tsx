import { View } from 'react-native';
import { Text } from '@mungini/ui-native';

export default function ChatDayLabel({ label }: { label: string }) {
  return (
    <View className="items-center py-3">
      <View className="rounded-full bg-muted px-3 py-1">
        <Text variant="label" color="muted">
          {label}
        </Text>
      </View>
    </View>
  );
}
