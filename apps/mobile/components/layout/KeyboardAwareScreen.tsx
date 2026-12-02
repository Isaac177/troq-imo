import type { ReactNode } from 'react';
import { KeyboardAvoidingView } from 'react-native';
import AppScreen from '@/components/layout/AppScreen';
import { useAppScreen } from '@/hooks/layout/useAppScreen';

type Props = {
  children: ReactNode;
};

export default function KeyboardAwareScreen({ children }: Props) {
  const screen = useAppScreen();

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={screen.keyboardBehavior}>
      <AppScreen>{children}</AppScreen>
    </KeyboardAvoidingView>
  );
}
