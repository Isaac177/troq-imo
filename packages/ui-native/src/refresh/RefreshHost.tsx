import type { ReactElement } from 'react';
import { RefreshControl, View, type RefreshControlProps } from 'react-native';
import { RefreshIndicator } from './RefreshIndicator';
import type { RefreshPattern } from './refreshTypes';
import { useRefreshHost } from './useRefreshHost';

export type RefreshScrollProps = {
  onScroll: ReturnType<typeof useRefreshHost>['scrollProps']['onScroll'];
  scrollEventThrottle: number;
  refreshControl: ReactElement<RefreshControlProps>;
};

export type RefreshHostProps = {
  onRefresh: () => Promise<unknown>;
  onRefreshError?: (error: unknown) => void;
  pattern?: RefreshPattern;
  children: (scroll: RefreshScrollProps) => ReactElement;
};

export const RefreshHost = ({ onRefresh, onRefreshError, pattern = 'drop', children }: RefreshHostProps) => {
  const host = useRefreshHost({ onRefresh, onRefreshError });

  return (
    <View className="flex-1 overflow-hidden">
      {children({ ...host.scrollProps, refreshControl: <RefreshControl {...host.controlProps} /> })}
      {host.custom ? <RefreshIndicator signals={host.signals} pattern={pattern} /> : null}
    </View>
  );
};
