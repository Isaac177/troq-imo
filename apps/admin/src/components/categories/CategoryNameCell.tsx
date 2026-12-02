import { ChevronRight, Loader2 } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import CatalogThumb from '@/components/catalogImages/CatalogThumb';
import type { AdminCategory } from '@/types/categories/categories';

type Props = {
  row: AdminCategory;
  depth: number;
  expanded: boolean;
  loading: boolean;
  onToggle: () => void;
  expandLabel: string;
  collapseLabel: string;
  subtitle: string;
  mobileSubtitle: string;
  treeMode: boolean;
};

export default function CategoryNameCell({ row, depth, expanded, loading, onToggle, expandLabel, collapseLabel, subtitle, mobileSubtitle, treeMode }: Props) {
  const expandable = treeMode && row.childCount > 0;
  const label = expanded ? collapseLabel : expandLabel;
  return (
    <div className="flex min-w-0 items-center gap-2" style={{ paddingInlineStart: depth * 20 }}>
      {treeMode ? (
        expandable ? (
          <button
            type="button"
            aria-label={`${label} ${row.name || row.slug}`}
            title={label}
            aria-expanded={expanded}
            onClick={(event) => {
              event.stopPropagation();
              onToggle();
            }}
            className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-200 ease-in-out hover:bg-muted hover:text-foreground"
          >
            {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ChevronRight className={cn('size-4 transition-transform duration-200 ease-in-out', expanded && 'rotate-90')} aria-hidden="true" />}
          </button>
        ) : (
          <span className="size-6 shrink-0" aria-hidden="true" />
        )
      ) : null}
      <CatalogThumb icon={row.icon} imageUrl={row.imageUrl} />
      <div className="min-w-0">
        <p className={cn(textTones.identity, 'truncate', depth === 0 ? 'font-semibold' : 'font-medium')}>{row.name || row.slug}</p>
        <p className="hidden truncate text-label text-muted-foreground sm:block">{subtitle}</p>
        <p className="truncate text-label text-muted-foreground sm:hidden">{mobileSubtitle}</p>
      </div>
    </div>
  );
}
