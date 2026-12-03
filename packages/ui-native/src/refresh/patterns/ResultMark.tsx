import Animated from 'react-native-reanimated';
import { Path } from 'react-native-svg';
import type { PatternProps } from '../refreshTypes';
import { useResultMark } from './useResultMark';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const stroke = {
  pathLength: 1,
  strokeDasharray: [1, 1],
  strokeWidth: 4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  fill: 'none',
};

export const ResultMark = ({ signals, palette }: Pick<PatternProps, 'signals' | 'palette'>) => {
  const mark = useResultMark({ signals, palette });

  return (
    <>
      <AnimatedPath {...stroke} d="M19 29 L25.5 35.5 L37 22" stroke={mark.color} animatedProps={mark.check} />
      <AnimatedPath {...stroke} d="M21 21 L35 35 M35 21 L21 35" stroke={mark.errorColor} animatedProps={mark.cross} />
    </>
  );
};
