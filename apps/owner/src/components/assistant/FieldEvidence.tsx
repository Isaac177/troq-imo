import { StatusDot } from '@mungini/ui-web';
import type { FieldBadgeFor } from '@/hooks/assistant/useFieldEvidence';

type Props = { badges?: FieldBadgeFor; field: string; value: string };

export default function FieldEvidence({ badges, field, value }: Props) {
  const badge = badges?.(field, value) ?? null;
  if (!badge) return null;
  return <span className="text-label"><StatusDot tone={badge.tone} label={badge.text} /></span>;
}
