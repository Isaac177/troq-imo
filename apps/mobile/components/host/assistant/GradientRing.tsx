import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useGradientRing } from '@/hooks/host/assistant/useGradientRing';

type Props = { active?: boolean; children: ReactNode };

export default function GradientRing({ active = true, children }: Props) {
  const ring = useGradientRing(active);

  return (
    <View onLayout={ring.onLayout} className="mx-4 overflow-hidden rounded-[18px] p-[2px]">
      {ring.side > 0 ? (
        <Animated.View pointerEvents="none" className="absolute items-center justify-center" style={[{ width: ring.side, height: ring.side, left: '50%', top: '50%', marginLeft: -ring.side / 2, marginTop: -ring.side / 2 }, ring.spin]}>
          <Svg width={ring.side} height={ring.side}>
            <Defs>
              <LinearGradient id="assistantRing" x1="0" y1="0" x2="1" y2="1">
                {ring.stops.map((color, index) => (
                  <Stop key={`${color}-${index}`} offset={index / (ring.stops.length - 1)} stopColor={color} />
                ))}
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width={ring.side} height={ring.side} fill="url(#assistantRing)" />
          </Svg>
        </Animated.View>
      ) : null}
      <View className="overflow-hidden rounded-2xl bg-card">{children}</View>
    </View>
  );
}
