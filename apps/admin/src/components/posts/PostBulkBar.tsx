import { CheckCircle2, MessageSquareWarning, XCircle } from 'lucide-react';
import { BulkActionBar, Button } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { BulkAction } from '@/utils/posts/moderation';

type Props = { count: number; onClear: () => void; onAction: (action: BulkAction) => void; labels: { approve: string; changes: string; reject: string } };

export default function PostBulkBar({ count, onClear, onAction, labels }: Props) {
  return (
    <BulkActionBar selectedCount={count} onClear={onClear}>
      <Button variant="ghost" size="sm" collapseLabel icon={<CheckCircle2 />} aria-label={labels.approve} title={labels.approve} className={textTones.positive} onClick={() => onAction('APPROVED')}>
        {labels.approve}
      </Button>
      <Button variant="ghost" size="sm" collapseLabel icon={<MessageSquareWarning />} aria-label={labels.changes} title={labels.changes} className={textTones.attention} onClick={() => onAction('CHANGES_REQUESTED')}>
        {labels.changes}
      </Button>
      <Button variant="ghost" size="sm" collapseLabel icon={<XCircle />} aria-label={labels.reject} title={labels.reject} className={textTones.problem} onClick={() => onAction('REJECTED')}>
        {labels.reject}
      </Button>
    </BulkActionBar>
  );
}
