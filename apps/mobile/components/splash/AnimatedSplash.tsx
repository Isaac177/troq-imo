import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { BrandLogo } from '@mungini/ui-native';
import { useAnimatedSplash } from '@/hooks/splash/useAnimatedSplash';

type Props = { ready: boolean };

export default function AnimatedSplash({ ready }: Props) {
  const splash = useAnimatedSplash(ready);
  if (!splash.visible) return null;

  return (
    <Animated.View pointerEvents="auto" style={[{ backgroundColor: splash.backgroundColor }, splash.style]} className="absolute inset-0 z-50 items-center justify-center">
      <View className="items-center justify-center">
        <BrandLogo label={splash.label} height={72} speed={splash.speed} />
      </View>
    </Animated.View>
  );
}
