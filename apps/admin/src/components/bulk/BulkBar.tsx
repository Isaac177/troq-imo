import { BulkActionBar, Button } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { BulkBarAction, BulkTone } from '@/types/bulk/bulk';

type Props = { count: number; onClear: () => void; actions: BulkBarAction[]; onAction: (key: string) => void };

const TONES: Record<BulkTone, string> = { positive: textTones.positive, attention: textTones.attention, problem: textTones.problem };

export default function BulkBar({ count, onClear, actions, onAction }: Props) {
  return (
    <BulkActionBar selectedCount={count} onClear={onClear}>
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <Button key={action.key} variant="ghost" size="sm" collapseLabel icon={<Icon />} aria-label={action.verb} title={action.verb} className={TONES[action.tone]} onClick={() => onAction(action.key)}>
            {action.verb}
          </Button>
        );
      })}
    </BulkActionBar>
  );
}
