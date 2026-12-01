import { cn } from '@mungini/ui-web';

type Props = { step: number; total: number; label: string };

export default function AuthStepper({ step, total, label }: Props) {
  return (
    <div role="img" aria-label={label} className="flex gap-1.5">
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={cn('h-1 flex-1 rounded-full transition-colors duration-300 ease-in-out', index < step ? 'bg-primary' : 'bg-muted')} />
      ))}
    </div>
  );
}
