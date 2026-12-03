import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '@mungini/ui-native';

type Props = {
  title: string;
  children: ReactNode;
};

export default function PostSection({ title, children }: Props) {
  return (
    <View className="gap-3 border-t border-border pt-4">
      <Text variant="title">{title}</Text>
      {children}
    </View>
  );
}
