import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type ScreenEdge = 'top' | 'bottom';

type UseScreenOptions = {
  edges: ScreenEdge[];
};

export const useScreen = ({ edges }: UseScreenOptions) => {
  const insets = useSafeAreaInsets();

  return {
    frame: {
      paddingTop: edges.includes('top') ? insets.top : 0,
      paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
    },
    keyboardBehavior: Platform.OS === 'ios' ? ('padding' as const) : undefined,
  };
};
