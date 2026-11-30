import { Sparkles } from 'lucide-react';
import { Button, Input } from '@mungini/ui-web';

type Props = {
  label: string;
  placeholder: string;
  submitLabel: string;
  value: string;
  busy: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export default function AiRefineBox({ label, placeholder, submitLabel, value, busy, onChange, onSubmit }: Props) {
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-muted/40 p-3">
      <p className="text-label font-medium text-foreground">{label}</p>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={label} className="sm:flex-1" />
        <Button type="button" variant="outline" size="sm" icon={<Sparkles />} loading={busy} disabled={busy || !value.trim()} onClick={onSubmit}>{submitLabel}</Button>
      </div>
    </div>
  );
}
