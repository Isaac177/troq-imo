import Animated, { useAnimatedProps } from 'react-native-reanimated';
import { Circle } from 'react-native-svg';
import type { LogoDotShape } from './logoShapes';
import { useLogoProgress } from './useLogoProgress';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type LogoDotProps = {
  dot: LogoDotShape;
};

export const LogoDot = ({ dot }: LogoDotProps) => {
  const progress = useLogoProgress(dot.delay, 0.5, true);
  const animatedProps = useAnimatedProps(() => ({
    r: 6.5 * (0.2 + 0.8 * progress.value),
    opacity: Math.min(1, progress.value * 2),
  }));

  return <AnimatedCircle cx={dot.cx} cy={dot.cy} fill="url(#logoAmber)" animatedProps={animatedProps} />;
};
