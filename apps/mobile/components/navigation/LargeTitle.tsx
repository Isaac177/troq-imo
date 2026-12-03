import { View } from 'react-native';
import { Text } from '@mungini/ui-native';

export default function LargeTitle({ title }: { title: string }) {
  return (
    <View className="px-4 pb-3">
      <Text variant="largeTitle" numberOfLines={1} accessibilityRole="header">
        {title}
      </Text>
    </View>
  );
}
