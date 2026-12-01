type Props = { code: string };

const cornerFade = 'radial-gradient(circle at 100% 0%, #000 0%, transparent 58%)';
const cornerMask = { maskImage: cornerFade, WebkitMaskImage: cornerFade };

const frame = { className: 'pointer-events-none absolute inset-0 size-full', 'aria-hidden': true, preserveAspectRatio: 'xMidYMid slice' } as const;

export default function PlanPattern({ code }: Props) {
  const id = `plan-pattern-${code}`;
  switch (code) {
    case 'free':
      return null;
    case 'legacy':
      return (
        <svg {...frame} style={cornerMask} className={`${frame.className} text-foreground/10`}>
          <defs><pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v10" stroke="currentColor" strokeWidth="1" /></pattern></defs>
          <rect width="100%" height="100%" fill={`url(#${id})`} />
        </svg>
      );
    case 'starter':
      return (
        <svg {...frame} className={`${frame.className} text-tone-place/25`} fill="none" stroke="currentColor" strokeWidth="1.2">
          {[30, 60, 90, 120, 150].map((r) => <circle key={r} cx="100%" cy="0" r={r} />)}
        </svg>
      );
    case 'pro':
      return (
        <svg {...frame} className={`${frame.className} text-primary-foreground/15`} fill="none" stroke="currentColor" strokeWidth="1.2">
          <defs>
            <linearGradient id={`${id}-fade`} x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="currentColor" stopOpacity="1" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient>
          </defs>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1="0" y1="100%" x2={`${20 + i * 15}%`} y2="0" stroke={`url(#${id}-fade)`} />)}
          <circle cx="0" cy="100%" r="46" fill="currentColor" stroke="none" opacity="0.5" />
        </svg>
      );
    case 'pro_annual':
      return (
        <svg {...frame} style={cornerMask} className={`${frame.className} text-success/20`}>
          <defs><pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse"><rect x="3" y="3" width="16" height="16" rx="5" fill="none" stroke="currentColor" strokeWidth="1.1" /></pattern></defs>
          <rect width="100%" height="100%" fill={`url(#${id})`} />
        </svg>
      );
    case 'agency':
      return (
        <svg {...frame} style={cornerMask} className={`${frame.className} text-tone-people/25`}>
          <defs><pattern id={id} width="28" height="24" patternUnits="userSpaceOnUse"><path d="M0 24 14 0l14 24Z" fill="none" stroke="currentColor" strokeWidth="1" /></pattern></defs>
          <rect width="100%" height="100%" fill={`url(#${id})`} />
        </svg>
      );
    case 'business':
      return (
        <svg {...frame} style={cornerMask} className={`${frame.className} text-background/15`}>
          <defs>
            <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse"><path d="M12 2 22 12 12 22 2 12Z" fill="none" stroke="currentColor" strokeWidth="1" /></pattern>
            <radialGradient id={`${id}-glow`} cx="85%" cy="10%" r="70%"><stop offset="0" stopColor="hsl(var(--tone-attention))" stopOpacity="0.45" /><stop offset="1" stopColor="hsl(var(--tone-attention))" stopOpacity="0" /></radialGradient>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${id})`} />
          <rect width="100%" height="100%" fill={`url(#${id}-glow)`} />
        </svg>
      );
    default:
      return null;
  }
}
