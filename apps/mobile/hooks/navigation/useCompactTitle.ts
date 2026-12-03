import { Extrapolation, interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

const revealStart = 30;
const revealEnd = 52;

export const useCompactTitle = (scrollY: SharedValue<number> | undefined) => {
  const title = useAnimatedStyle(() => {
    const y = scrollY?.value ?? 0;
    return {
      opacity: interpolate(y, [revealStart, revealEnd], [0, 1], Extrapolation.CLAMP),
      transform: [{ translateY: interpolate(y, [revealStart, revealEnd], [6, 0], Extrapolation.CLAMP) }],
    };
  });

  const divider = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY?.value ?? 0, [revealStart, revealEnd], [0, 1], Extrapolation.CLAMP),
  }));

  return { title, divider };
};
