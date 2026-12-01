import { ringRadii, waveLines } from '@/utils/auth/patternLines';

const lines = waveLines();

export default function AuthPattern() {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full text-primary" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1600 900">
      <defs>
        <radialGradient id="auth-fade" cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor="white" stopOpacity="1" />
        </radialGradient>
        <mask id="auth-mask">
          <rect width="1600" height="900" fill="url(#auth-fade)" />
        </mask>
      </defs>
      <g mask="url(#auth-mask)" fill="none" stroke="currentColor" strokeWidth="1.25">
        <g opacity="0.45">
          {lines.map((path) => (
            <path key={path} d={path} />
          ))}
        </g>
        <g opacity="0.32">
          {ringRadii.map((radius) => (
            <circle key={radius} cx="1450" cy="820" r={radius} />
          ))}
          {ringRadii.map((radius) => (
            <circle key={`left-${radius}`} cx="120" cy="80" r={radius * 0.7} />
          ))}
        </g>
      </g>
    </svg>
  );
}
