import Animated from 'react-native-reanimated';
import { Circle } from 'react-native-svg';
import type { PatternProps } from '../refreshTypes';
import { ringCenterX, ringRadius } from './ringGeometry';
import { useRingArc, useRingTrack } from './useRing';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type RingLayersProps = Pick<PatternProps, 'signals' | 'palette'> & { cy: number };

const line = { fill: 'none', strokeLinecap: 'round' as const };

export const RingLayers = ({ signals, palette, cy }: RingLayersProps) => {
  const track = useRingTrack({ signals, palette });
  const arc = useRingArc({ signals, palette });

  return (
    <>
      <AnimatedCircle {...line} cx={ringCenterX} cy={cy} r={ringRadius} strokeWidth={2} animatedProps={track} />
      <AnimatedCircle {...line} cx={ringCenterX} cy={cy} r={ringRadius} strokeWidth={2.6} animatedProps={arc} />
    </>
  );
};
