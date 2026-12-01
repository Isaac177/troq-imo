type Props = { kind: 'check' | 'posts' | 'period'; className?: string };

const base = { viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

export default function PlanMark({ kind, className }: Props) {
  if (kind === 'check') {
    return <svg {...base} className={className}><path d="M3 8.5 6.5 12 13 4.5" /></svg>;
  }
  if (kind === 'posts') {
    return <svg {...base} className={className}><rect x="2.5" y="2.5" width="11" height="11" rx="3" /><path d="M5.5 6h5M5.5 8.5h5M5.5 11h2.5" /></svg>;
  }
  return <svg {...base} className={className}><circle cx="8" cy="8" r="5.5" /><path d="M8 5v3l2 1.2" /></svg>;
}
