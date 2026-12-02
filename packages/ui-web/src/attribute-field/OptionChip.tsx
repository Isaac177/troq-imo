import type { LucideIcon } from 'lucide-react';
import { cn } from '../lib/cn';

type OptionChipProps = {
  label: string;
  selected: boolean;
  onToggle: () => void;
  disabled?: boolean;
  icon?: LucideIcon;
};

export const OptionChip = ({ label, selected, onToggle, disabled, icon: Icon }: OptionChipProps) => (
  <button
    type="button"
    aria-pressed={selected}
    disabled={disabled}
    onClick={onToggle}
    className={cn(
      'inline-flex h-8 max-w-full items-center gap-1.5 rounded-md px-3 text-body font-medium transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60',
      selected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground',
    )}
  >
    {Icon ? <Icon className="size-4 shrink-0" aria-hidden="true" /> : null}
    <span className="truncate">{label}</span>
  </button>
);
