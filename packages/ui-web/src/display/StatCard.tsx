import type { ReactNode } from 'react';
import { textTones, type TextTone } from '@mungini/theme/tones';
import { cn } from '../lib/cn';
import { useFormatNumber } from './useFormatNumber';

type StatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  tone?: TextTone;
  className?: string;
};

export const StatCard = ({ label, value, hint, icon, tone = 'count', className }: StatCardProps) => {
  const format = useFormatNumber();
  return (
  <div className={cn('rounded-card border border-border bg-card px-3 py-2.5 transition-colors duration-200 ease-in-out', className)}>
    <div className="flex items-center justify-between gap-2">
      <p className="text-label text-muted-foreground">{label}</p>
      {icon ? <span className={cn('[&_svg]:size-4', textTones[tone])} aria-hidden="true">{icon}</span> : null}
    </div>
    <p className={cn('mt-1 text-[15px] font-semibold tabular-nums md:text-title', textTones[tone])}>{typeof value === 'number' ? format(value) : value}</p>
    {hint ? <p className="mt-0.5 text-micro text-muted-foreground">{hint}</p> : null}
  </div>
  );
};
