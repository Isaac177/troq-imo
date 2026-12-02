import { RotateCcw } from 'lucide-react';
import { Button, Input } from '@mungini/ui-web';
import type { SearchRankingView } from '@/hooks/searchRanking/useSearchRanking';
import type { RankingSetting } from '@/types/searchRanking/searchRanking';

type Props = { view: SearchRankingView; item: RankingSetting };

export default function RankingSettingRow({ view, item }: Props) {
  const invalid = view.invalid(item.key);
  return (
    <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="min-w-0 sm:max-w-[55%]">
        <p className="text-body font-medium">{view.labels.name(item.key)}</p>
        <p className="text-label text-muted-foreground">{view.labels.help(item.key)}</p>
      </div>
      <div className="flex flex-col gap-1 sm:items-end">
        <div className="flex items-center gap-2">
          <div className="w-28">
            <Input
              type="number"
              inputMode="decimal"
              step="any"
              value={view.draft[item.key] ?? ''}
              min={item.min}
              max={item.max}
              onChange={(event) => view.change(item.key, event.target.value)}
              aria-label={view.labels.name(item.key)}
              aria-invalid={invalid}
            />
          </div>
          <Button variant="outline" size="sm" disabled={view.isDefault(item)} onClick={() => view.restore(item)} aria-label={view.labels.restore} title={view.labels.restore}>
            <RotateCcw className="size-4" aria-hidden="true" />
          </Button>
        </div>
        <p className={invalid ? 'text-label text-destructive' : 'text-label text-muted-foreground'}>{view.labels.range(item)}</p>
      </div>
    </div>
  );
}
