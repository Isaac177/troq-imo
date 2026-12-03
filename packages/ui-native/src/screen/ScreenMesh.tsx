import { View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useScreenMesh } from './useScreenMesh';

export const ScreenMesh = () => {
  const mesh = useScreenMesh();

  return (
    <View pointerEvents="none" className="absolute left-0 right-0 top-0" style={{ height: mesh.height }}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="meshPrimary" cx="0.12" cy="0" r="0.75">
            <Stop offset="0" stopColor={mesh.primary} stopOpacity={mesh.primaryOpacity} />
            <Stop offset="1" stopColor={mesh.primary} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="meshAccent" cx="0.92" cy="0.08" r="0.7">
            <Stop offset="0" stopColor={mesh.accent} stopOpacity={mesh.accentOpacity} />
            <Stop offset="1" stopColor={mesh.accent} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="meshInfo" cx="0.55" cy="0.45" r="0.6">
            <Stop offset="0" stopColor={mesh.info} stopOpacity={mesh.infoOpacity} />
            <Stop offset="1" stopColor={mesh.info} stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id="meshFade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.45" stopColor={mesh.background} stopOpacity={0} />
            <Stop offset="1" stopColor={mesh.background} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#meshAccent)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#meshPrimary)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#meshInfo)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#meshFade)" />
      </Svg>
    </View>
  );
};
