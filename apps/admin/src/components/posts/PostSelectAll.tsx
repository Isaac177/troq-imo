import { Button } from '@mungini/ui-web';

type Props = { label: string; note: string; busyLabel: string; busy: boolean; onSelect: () => void };

export default function PostSelectAll({ label, note, busyLabel, busy, onSelect }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 rounded-card bg-accent px-3 py-2 text-label">
      <span className="text-muted-foreground">{note}</span>
      <Button variant="link" size="sm" loading={busy} onClick={onSelect}>
        {busy ? busyLabel : label}
      </Button>
    </div>
  );
}
