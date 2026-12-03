import Animated from 'react-native-reanimated';
import Svg, { Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';
import type { PatternProps } from '../refreshTypes';
import { ResultMark } from './ResultMark';
import { RingLayers } from './RingLayers';
import { dropRestY, useDropBody } from './useDropBody';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export const DropPattern = ({ signals, palette, size, width }: PatternProps) => {
  const body = useDropBody({ signals });

  return (
    <Svg width={width} height={size} viewBox={`0 0 ${width} ${size}`}>
      <Defs>
        <LinearGradient id="drop-fill" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={palette.primary} />
          <Stop offset="0.75" stopColor={palette.primary} />
          <Stop offset="1" stopColor={palette.gold} />
        </LinearGradient>
      </Defs>
      <AnimatedPath d="" fill="url(#drop-fill)" animatedProps={body} />
      <RingLayers signals={signals} palette={palette} cy={dropRestY} />
      <G transform={`translate(0 ${dropRestY - 28})`}>
        <ResultMark signals={signals} palette={palette} />
      </G>
    </Svg>
  );
};
