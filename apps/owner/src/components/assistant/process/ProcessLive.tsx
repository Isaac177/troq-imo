type Props = { label: string };

export default function ProcessLive({ label }: Props) {
  return (
    <li className="flex animate-rise items-center gap-2.5 py-1" aria-live="polite">
      <span className="flex size-5 shrink-0 items-center justify-center gap-0.5" aria-hidden="true">
        <span className="size-1 animate-dot rounded-full bg-muted-foreground" />
        <span className="size-1 animate-dot rounded-full bg-muted-foreground" style={{ animationDelay: '160ms' }} />
        <span className="size-1 animate-dot rounded-full bg-muted-foreground" style={{ animationDelay: '320ms' }} />
      </span>
      <span className="mg-shimmer text-body font-medium">{label}</span>
    </li>
  );
}
