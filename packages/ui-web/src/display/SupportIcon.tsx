type Props = { className?: string };

export const SupportIcon = ({ className }: Props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M4.5 13v-1.5a7.5 7.5 0 0 1 15 0V13" />
    <rect x="2.75" y="12.5" width="4" height="6" rx="1.6" fill="currentColor" fillOpacity="0.15" />
    <rect x="17.25" y="12.5" width="4" height="6" rx="1.6" fill="currentColor" fillOpacity="0.15" />
    <path d="M19.25 18.5c0 1.7-1.6 2.5-4.25 2.5h-1.5" />
    <circle cx="12.75" cy="21" r="1" fill="currentColor" stroke="none" />
  </svg>
);
