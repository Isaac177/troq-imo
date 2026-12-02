import type { CardAttribute } from '@mungini/types';
import { cn } from '../lib/cn';

type CardAttributesProps = {
  items: CardAttribute[];
  limit?: number;
  className?: string;
};

export const CardAttributes = ({ items, limit = 3, className }: CardAttributesProps) => (
  <p className={cn('flex min-w-0 items-center gap-2 overflow-hidden text-label text-muted-foreground', className)}>
    {items
      .filter((item) => item.display !== '')
      .slice(0, limit)
      .map((item, index) => (
        <span key={item.key} className="flex min-w-0 items-center gap-2">
          {index > 0 ? <span className="h-3 w-px shrink-0 bg-border" aria-hidden="true" /> : null}
          <span className="truncate tabular-nums">{item.display}</span>
        </span>
      ))}
  </p>
);
