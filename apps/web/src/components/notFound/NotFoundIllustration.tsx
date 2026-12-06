export default function NotFoundIllustration() {
  return (
    <svg viewBox="0 0 360 200" role="img" aria-hidden="true" className="nf-art h-auto w-full max-w-[420px]">
      <g className="nf-cloud nf-cloud-a" fill="hsl(var(--muted))">
        <ellipse cx="62" cy="40" rx="26" ry="9" />
        <ellipse cx="82" cy="34" rx="18" ry="8" />
      </g>
      <g className="nf-cloud nf-cloud-b" fill="hsl(var(--muted))">
        <ellipse cx="292" cy="58" rx="24" ry="8" />
        <ellipse cx="274" cy="52" rx="16" ry="7" />
      </g>
      <line x1="16" y1="168" x2="344" y2="168" stroke="hsl(var(--border))" strokeWidth="2" strokeLinecap="round" />
      <g className="nf-draw" fill="none" stroke="hsl(var(--foreground))" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        <path pathLength="1" d="M92 62 L56 124 H108" />
        <path pathLength="1" d="M92 62 V168" />
        <path pathLength="1" className="nf-delay" d="M304 62 L268 124 H320" />
        <path pathLength="1" className="nf-delay" d="M304 62 V168" />
      </g>
      <g className="nf-house">
        <path pathLength="1" className="nf-draw-house" d="M140 168 V108 L180 76 L220 108 V168 Z" fill="hsl(var(--primary) / 0.1)" stroke="hsl(var(--primary))" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M166 168 V132 a14 14 0 0 1 28 0 V168" fill="hsl(var(--background))" stroke="hsl(var(--primary))" strokeWidth="5" strokeLinejoin="round" />
        <circle cx="188" cy="152" r="2.5" fill="hsl(var(--primary))" />
        <path d="M196 94 h12 v14 h-12 z" fill="hsl(var(--background))" stroke="hsl(var(--primary))" strokeWidth="4" strokeLinejoin="round" />
        <path d="M152 94 h12 v14 h-12 z" fill="hsl(var(--background))" stroke="hsl(var(--primary))" strokeWidth="4" strokeLinejoin="round" />
      </g>
      <g className="nf-search">
        <circle cx="240" cy="132" r="15" fill="hsl(var(--background) / 0.7)" stroke="hsl(var(--foreground))" strokeWidth="5" />
        <line x1="251" y1="143" x2="266" y2="158" stroke="hsl(var(--foreground))" strokeWidth="7" strokeLinecap="round" />
        <path d="M232 128 a9 9 0 0 1 8 -6" fill="none" stroke="hsl(var(--primary))" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}
