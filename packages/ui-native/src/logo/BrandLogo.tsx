import Svg, { Defs, LinearGradient, Stop } from 'react-native-svg';
import { LogoDot } from './LogoDot';
import { LogoStroke } from './LogoStroke';
import { logoDots, logoStrokes } from './logoShapes';

type BrandLogoProps = {
  label: string;
  height?: number;
  speed?: number;
};

const ratio = 376 / 140;

export const BrandLogo = ({ label, height = 36, speed = 1 }: BrandLogoProps) => (
  <Svg width={height * ratio} height={height} viewBox="0 0 376 140" accessibilityLabel={label} accessibilityRole="image">
    <Defs>
      <LinearGradient id="logoBrand" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="376" y2="124">
        <Stop offset="0" stopColor="#5FD39A" />
        <Stop offset="0.5" stopColor="#2FA56A" />
        <Stop offset="1" stopColor="#1D7C4C" />
      </LinearGradient>
      <LinearGradient id="logoAmber" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#FFD27A" />
        <Stop offset="1" stopColor="#F2A93B" />
      </LinearGradient>
    </Defs>
    {logoStrokes.map((shape) => (
      <LogoStroke key={`${shape.delay}-${shape.kind}`} shape={{ ...shape, delay: shape.delay / speed, duration: shape.duration / speed }} />
    ))}
    {logoDots.map((dot) => (
      <LogoDot key={dot.cx} dot={{ ...dot, delay: dot.delay / speed }} />
    ))}
  </Svg>
);
