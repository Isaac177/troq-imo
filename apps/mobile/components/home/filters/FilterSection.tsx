import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '@mungini/ui-native';

export default function FilterSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-2">
      <Text variant="bodySemibold">{title}</Text>
      {children}
    </View>
  );
}
