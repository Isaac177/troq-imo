import { Host, type UniversalHostProps } from '@expo/ui';
import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { useExpoUiHost } from '@/hooks/theme/useExpoUiHost';

type Props = {
  children: ReactNode;
  matchContents?: UniversalHostProps['matchContents'];
  style?: StyleProp<ViewStyle>;
};

export default function ExpoUiHost({ children, matchContents, style }: Props) {
  const host = useExpoUiHost();

  return (
    <Host
      colorScheme={host.colorScheme}
      seedColor={host.seedColor}
      matchContents={matchContents}
      style={style}
    >
      {children}
    </Host>
  );
}
