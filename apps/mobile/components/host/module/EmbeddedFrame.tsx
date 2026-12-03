import type { ReactNode } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { View } from 'react-native';

type Props = { title: string; backLabel: string; scrollY: SharedValue<number>; onClose: () => void; children: ReactNode };

export default function EmbeddedFrame({ children }: Props) {
  return <View className="flex-1">{children}</View>;
}
