import type { ReactElement } from 'react';
import Svg, { Circle, Defs, Line, Mask, Path, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';

type Props = { code: string; color: string; glow: string };

const fade = (id: string) => (
  <>
    <Defs>
      <RadialGradient id={`${id}-g`} cx="100%" cy="0%" r="58%" fx="100%" fy="0%">
        <Stop offset="0" stopColor="#fff" stopOpacity="1" />
        <Stop offset="1" stopColor="#fff" stopOpacity="0" />
      </RadialGradient>
      <Mask id={`${id}-m`} x="0" y="0" width="100%" height="100%">
        <Rect width="100%" height="100%" fill={`url(#${id}-g)`} />
      </Mask>
    </Defs>
  </>
);

const tiled = (id: string, width: number, height: number, color: string, opacity: number, shape: ReactElement, rotate = 0) => (
  <Svg width="100%" height="100%">
    {fade(id)}
    <Defs>
      <Pattern id={`${id}-p`} width={width} height={height} patternUnits="userSpaceOnUse" patternTransform={`rotate(${rotate})`}>
        {shape}
      </Pattern>
    </Defs>
    <Rect width="100%" height="100%" fill={`url(#${id}-p)`} mask={`url(#${id}-m)`} opacity={opacity} />
  </Svg>
);

export default function PlanPattern({ code, color, glow }: Props) {
  const id = `plan-${code}`;
  const frame = { width: '100%', height: '100%' } as const;

  switch (code) {
    case 'legacy':
      return tiled(id, 10, 10, color, 0.1, <Path d="M0 0V10" stroke={color} strokeWidth={1} />, 45);
    case 'starter':
      return (
        <Svg {...frame}>
          {[30, 60, 90, 120, 150].map((radius) => (
            <Circle key={radius} cx="100%" cy="0" r={radius} stroke={color} strokeWidth={1.2} fill="none" opacity={0.25} />
          ))}
        </Svg>
      );
    case 'pro':
      return (
        <Svg {...frame}>
          {[0, 1, 2, 3, 4, 5, 6].map((index) => (
            <Line key={index} x1="0" y1="100%" x2={`${20 + index * 15}%`} y2="0" stroke={color} strokeWidth={1.2} opacity={0.15} />
          ))}
          <Circle cx="0" cy="100%" r={46} fill={color} opacity={0.08} />
        </Svg>
      );
    case 'pro_annual':
      return tiled(id, 22, 22, color, 0.2, <Rect x={3} y={3} width={16} height={16} rx={5} stroke={color} strokeWidth={1.1} fill="none" />);
    case 'agency':
      return tiled(id, 28, 24, color, 0.25, <Path d="M0 24 14 0l14 24Z" stroke={color} strokeWidth={1} fill="none" />);
    case 'business':
      return (
        <Svg {...frame}>
          {fade(id)}
          <Defs>
            <Pattern id={`${id}-p`} width={24} height={24} patternUnits="userSpaceOnUse">
              <Path d="M12 2 22 12 12 22 2 12Z" stroke={color} strokeWidth={1} fill="none" />
            </Pattern>
            <RadialGradient id={`${id}-glow`} cx="85%" cy="10%" r="70%">
              <Stop offset="0" stopColor={glow} stopOpacity="0.45" />
              <Stop offset="1" stopColor={glow} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${id}-p)`} mask={`url(#${id}-m)`} opacity={0.15} />
          <Rect width="100%" height="100%" fill={`url(#${id}-glow)`} />
        </Svg>
      );
    default:
      return null;
  }
}
