import { Children, type ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '@mungini/ui-native';

type Props = {
  title?: string;
  children: ReactNode;
};

export default function SettingsGroup({ title, children }: Props) {
  const rows = Children.toArray(children);

  return (
    <View className="gap-2">
      {title ? (
        <Text variant="labelMedium" color="muted" className="px-5">
          {title}
        </Text>
      ) : null}
      <View className="mx-4 overflow-hidden rounded-2xl bg-card">
        {rows.map((row, index) => (
          <View key={index} className={index > 0 ? 'border-t border-border' : ''}>
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}
