import Animated from 'react-native-reanimated';
import { DropPattern } from './patterns/DropPattern';
import type { PatternProps, RefreshPattern, RefreshSignals } from './refreshTypes';
import { useRefreshIndicator } from './useRefreshIndicator';

type PatternSpec = {
  Component: (props: PatternProps) => React.JSX.Element;
  height: number;
  anchor: 'top';
};

const patterns: Record<RefreshPattern, PatternSpec> = {
  drop: { Component: DropPattern, height: 96, anchor: 'top' },
};

type RefreshIndicatorProps = {
  signals: RefreshSignals;
  pattern: RefreshPattern;
};

export const RefreshIndicator = ({ signals, pattern }: RefreshIndicatorProps) => {
  const spec = patterns[pattern];
  const view = useRefreshIndicator(signals, spec.height, spec.anchor);

  return (
    <Animated.View pointerEvents="none" className="absolute inset-x-0 top-0 items-center" style={view.style}>
      <spec.Component signals={signals} palette={view.palette} size={spec.height} width={56} />
    </Animated.View>
  );
};
