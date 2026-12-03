import { View } from 'react-native';
import { Text } from '@mungini/ui-native';
import type { PostFact } from '@/types/post/post';

export default function PostFacts({ facts }: { facts: PostFact[] }) {
  return (
    <View className="flex-row flex-wrap gap-y-3">
      {facts.map((fact) => (
        <View key={fact.key} className="w-1/2 gap-0.5 pr-3">
          <Text variant="label" color="muted">
            {fact.label}
          </Text>
          <Text variant="bodyMedium">{fact.value}</Text>
        </View>
      ))}
    </View>
  );
}
