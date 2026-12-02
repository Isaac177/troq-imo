import { cn } from '../lib/cn';

type OptionChipProps = {
  label: string;
  selected: boolean;
  onToggle: () => void;
  disabled?: boolean;
};

export const OptionChip = ({ label, selected, onToggle, disabled }: OptionChipProps) => (
  <button
    type="button"
    aria-pressed={selected}
    disabled={disabled}
    onClick={onToggle}
    className={cn(
      'h-8 max-w-full truncate rounded-md px-3 text-body font-medium transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60',
      selected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground',
    )}
  >
    {label}
  </button>
);
