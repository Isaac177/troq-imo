import { Easing } from 'react-native-reanimated';

export const motionDuration = {
  fast: 150,
  base: 200,
  slow: 300,
} as const;

export const motionEasing = Easing.inOut(Easing.ease);

export const motionSpring = {
  sheet: { damping: 28, stiffness: 260, mass: 1 },
  gesture: { damping: 22, stiffness: 300, mass: 0.8 },
} as const;

export const motionTiming = {
  fast: { duration: motionDuration.fast, easing: motionEasing },
  base: { duration: motionDuration.base, easing: motionEasing },
  slow: { duration: motionDuration.slow, easing: motionEasing },
} as const;
