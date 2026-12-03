import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Text } from '@mungini/ui-native';
import { useStatRing } from '@/hooks/host/module/useStatRing';

type Props = { ratio: number; size?: number; stroke?: number; showLabel?: boolean; tone?: 'level' | 'neutral' };

export default function StatRing({ ratio, size = 48, stroke = 6, showLabel = true, tone = 'level' }: Props) {
  const ring = useStatRing(ratio, size, stroke, tone);

  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={ring.center} cy={ring.center} r={ring.radius} stroke={ring.track} strokeWidth={ring.stroke} fill="none" />
        <Circle cx={ring.center} cy={ring.center} r={ring.radius} stroke={ring.color} strokeWidth={ring.stroke} strokeLinecap="round" fill="none" strokeDasharray={ring.dash} strokeDashoffset={ring.offset} />
      </Svg>
      {showLabel ? (
        <View className="absolute inset-0 items-center justify-center">
          <Text variant="label" style={{ color: ring.color }}>
            {ring.percent}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
