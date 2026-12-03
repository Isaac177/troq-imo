import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useScreenRefresh } from './useScreenRefresh';

export type ScreenEdge = 'top' | 'bottom';

type UseScreenOptions = {
  edges: ScreenEdge[];
  onRefresh?: () => Promise<unknown>;
  onRefreshError?: (error: unknown) => void;
};

export const useScreen = ({ edges, onRefresh, onRefreshError }: UseScreenOptions) => {
  const insets = useSafeAreaInsets();
  const refresh = useScreenRefresh({ onRefresh, onRefreshError });

  return {
    frame: {
      paddingTop: edges.includes('top') ? insets.top : 0,
      paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
    },
    keyboardBehavior: Platform.OS === 'ios' ? ('padding' as const) : undefined,
    refreshable: refresh.refreshable,
    refreshControl: refresh.refreshControl,
  };
};
