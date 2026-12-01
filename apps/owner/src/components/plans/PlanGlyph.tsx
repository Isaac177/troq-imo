type Props = { code: string; className?: string };

const base = { viewBox: '0 0 32 32', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

export default function PlanGlyph({ code, className }: Props) {
  switch (code) {
    case 'free':
      return (
        <svg {...base} className={className}>
          <path d="M16 27V15" />
          <path d="M16 15c0-5 3.5-8 9-8 0 5-3.5 8-9 8Z" />
          <path d="M16 19c0-3.5-2.5-6-7-6 0 3.5 2.5 6 7 6Z" />
          <path d="M11 27h10" />
        </svg>
      );
    case 'legacy':
      return (
        <svg {...base} className={className}>
          <path d="M6 16a10 10 0 1 0 3-7.1" />
          <path d="M6 5v5h5" />
          <path d="M16 10v6l4 2.5" />
        </svg>
      );
    case 'starter':
      return (
        <svg {...base} className={className}>
          <path d="M5 27c0-5 2-8 5-10l5 5c-2 3-5 5-10 5Z" />
          <path d="M12.5 19.5 25 7c-5-.5-9 1-12.5 4.5Z" />
          <path d="M25 7c.5 5-1 9-4.5 12.5" />
          <circle cx="20" cy="12" r="1.6" />
        </svg>
      );
    case 'pro':
      return (
        <svg {...base} className={className}>
          <path d="M18 3 7 18h8l-2 11 12-16h-8Z" />
          <path d="M26 4v4M24 6h4" />
        </svg>
      );
    case 'pro_annual':
      return (
        <svg {...base} className={className}>
          <rect x="4" y="7" width="24" height="21" rx="5" />
          <path d="M10 4v6M22 4v6M4 14h24" />
          <path d="M11 21a5 5 0 0 1 9-3" />
          <path d="M21 21a5 5 0 0 1-9 3" />
          <path d="M20 15v3h-3M12 27v-3h3" />
        </svg>
      );
    case 'agency':
      return (
        <svg {...base} className={className}>
          <path d="M4 28V12l8-5 8 5v16" />
          <path d="M20 28V16l8 3v9" />
          <path d="M3 28h26" />
          <path d="M9 14h6M9 19h6M9 24h6" />
        </svg>
      );
    case 'business':
      return (
        <svg {...base} className={className}>
          <path d="M4 12l6 5 6-10 6 10 6-5-3 14H7Z" />
          <path d="M7 26h18" />
          <circle cx="16" cy="19" r="1.5" />
        </svg>
      );
    default:
      return (
        <svg {...base} className={className}>
          <circle cx="16" cy="16" r="10" />
          <path d="M16 10v12M10 16h12" />
        </svg>
      );
  }
}
