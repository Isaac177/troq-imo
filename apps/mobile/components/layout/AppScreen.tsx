import type { ReactNode } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import ExpoUiHost from '@/components/ui/ExpoUiHost';
import { useAppScreen } from '@/hooks/layout/useAppScreen';

type Props = {
  children: ReactNode;
};

export default function AppScreen({ children }: Props) {
  const screen = useAppScreen();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: screen.backgroundColor }}>
      <ExpoUiHost style={{ flex: 1 }}>{children}</ExpoUiHost>
    </SafeAreaView>
  );
}
