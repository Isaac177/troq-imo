import { cn } from '../lib/cn';

type Props = { count: number; className?: string };

export const UnreadBadge = ({ count, className }: Props) => {
  if (count <= 0) return null;
  return (
    <span className={cn('inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-micro font-semibold tabular-nums text-primary-foreground', className)}>
      {count > 99 ? '99+' : count}
    </span>
  );
};
