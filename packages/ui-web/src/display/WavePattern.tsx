const CURVES = [
  'M640 40 C 520 120, 380 60, 260 190 S 120 380, 0 330',
  'M640 120 C 520 200, 400 150, 290 270 S 150 460, 20 410',
  'M640 200 C 530 280, 420 240, 320 350 S 190 540, 60 490',
  'M640 280 C 540 360, 440 330, 350 430 S 230 620, 100 570',
  'M640 360 C 550 440, 460 420, 380 510 S 270 700, 140 650',
  'M640 440 C 560 520, 480 510, 410 590 S 310 780, 180 730',
];
const RADII = [90, 150, 210];

export const WavePattern = () => (
  <svg aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-[70%] text-primary md:w-[42%]" preserveAspectRatio="xMaxYMid slice" viewBox="0 0 640 900">
    <defs>
      <linearGradient id="wave-fade" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="white" stopOpacity="0" />
        <stop offset="0.7" stopColor="white" stopOpacity="1" />
      </linearGradient>
      <mask id="wave-mask">
        <rect width="640" height="900" fill="url(#wave-fade)" />
      </mask>
    </defs>
    <g mask="url(#wave-mask)" fill="none" stroke="currentColor" strokeWidth="1.25" opacity="0.2">
      {CURVES.map((path) => (
        <path key={path} d={path} />
      ))}
      {RADII.map((radius) => (
        <circle key={radius} cx="600" cy="840" r={radius} />
      ))}
    </g>
  </svg>
);
