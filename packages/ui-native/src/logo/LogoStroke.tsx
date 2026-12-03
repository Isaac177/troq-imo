import Animated, { useAnimatedProps } from 'react-native-reanimated';
import { Ellipse, Path } from 'react-native-svg';
import type { LogoStrokeShape } from './logoShapes';
import { useLogoProgress } from './useLogoProgress';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

type LogoStrokeProps = {
  shape: LogoStrokeShape;
};

export const LogoStroke = ({ shape }: LogoStrokeProps) => {
  const progress = useLogoProgress(shape.delay, shape.duration, false);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: 1 - progress.value }));
  const common = {
    pathLength: 1,
    strokeDasharray: [1, 1],
    stroke: 'url(#logoBrand)',
    strokeWidth: shape.width,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  if (shape.kind === 'ellipse') {
    return <AnimatedEllipse {...common} cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} animatedProps={animatedProps} />;
  }
  return <AnimatedPath {...common} d={shape.d} animatedProps={animatedProps} />;
};
