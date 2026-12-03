import { View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTileGlow } from '@/hooks/home/useTileGlow';

export default function TileGlow() {
  const glow = useTileGlow();

  return (
    <View pointerEvents="none" className="absolute inset-0">
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="tileGlow" cx="0.88" cy="0.92" r="0.72">
            <Stop offset="0" stopColor={glow.color} stopOpacity={0.28} />
            <Stop offset="0.42" stopColor={glow.color} stopOpacity={0.08} />
            <Stop offset="1" stopColor={glow.color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#tileGlow)" />
      </Svg>
    </View>
  );
}
