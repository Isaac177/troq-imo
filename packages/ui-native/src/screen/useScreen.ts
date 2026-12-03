import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type ScreenEdge = 'top' | 'bottom';

type UseScreenOptions = {
  edges: ScreenEdge[];
};

export const useScreen = ({ edges }: UseScreenOptions) => {
  const insets = useSafeAreaInsets();
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboardOpen(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return {
    frame: { flex: 1, paddingTop: edges.includes('top') ? insets.top : 0 },
    content: { paddingBottom: edges.includes('bottom') && !keyboardOpen ? insets.bottom : 0 },
    keyboardBehavior: 'padding' as const,
  };
};
