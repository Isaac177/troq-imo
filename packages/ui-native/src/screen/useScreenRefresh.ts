import { useCallback, useState } from 'react';
import { haptic } from '../haptics/haptic';
import { useNativeTheme } from '../theme/useNativeTheme';

type UseScreenRefreshOptions = {
  onRefresh?: () => Promise<unknown>;
  onRefreshError?: (error: unknown) => void;
};

export const useScreenRefresh = ({ onRefresh, onRefreshError }: UseScreenRefreshOptions) => {
  const colors = useNativeTheme();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    if (!onRefresh) return;
    setRefreshing(true);
    void haptic.threshold();
    try {
      await onRefresh();
      void haptic.confirm();
    } catch (error) {
      onRefreshError?.(error);
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh, onRefreshError]);

  return {
    refreshable: Boolean(onRefresh),
    refreshControl: {
      refreshing,
      onRefresh: refresh,
      tintColor: colors.primary,
      colors: [colors.primary],
      progressBackgroundColor: colors.card,
    },
  };
};
