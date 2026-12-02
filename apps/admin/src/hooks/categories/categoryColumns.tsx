import { cn, Num, StatusDot, type TableColumn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import CategoryNameCell from '@/components/categories/CategoryNameCell';
import type { CategoryTree } from './useCategoryTree';
import type { AdminCategory, CategoryStatus } from '@/types/categories/categories';

type Translate = (key: string, options?: Record<string, unknown>) => string;

type ColumnArgs = { translate: Translate; tree: CategoryTree; treeMode: boolean };

const statusTone = (status: string) => (status === 'ACTIVE' ? 'success' : status === 'HIDDEN' ? 'warning' : 'muted');

export const categoryColumns = ({ translate, tree, treeMode }: ColumnArgs): TableColumn<AdminCategory>[] => [
  {
    key: 'category',
    header: translate('columns.category'),
    cell: (row) => (
      <CategoryNameCell
        row={row}
        depth={treeMode ? tree.depthOf(row.id) : 0}
        expanded={tree.isExpanded(row.id)}
        loading={tree.isLoading(row.id)}
        onToggle={() => tree.toggle(row.id)}
        expandLabel={translate('actions.expand')}
        collapseLabel={translate('actions.collapse')}
        subtitle={treeMode ? row.slug : row.path}
        mobileSubtitle={`${translate('subcategoryCount', { count: row.childCount })} · ${translate(`states.${row.status as CategoryStatus}`)}`}
        treeMode={treeMode}
      />
    ),
  },
  {
    key: 'children',
    header: translate('columns.subcategories'),
    align: 'right',
    hideBelow: 'sm',
    cell: (row) => <span className={cn(textTones.count, 'tabular-nums')}><Num value={row.childCount} /></span>,
  },
  {
    key: 'cities',
    header: translate('columns.cities'),
    hideBelow: 'md',
    cell: (row) => (row.cities.length > 0 ? <span className={textTones.place}>{row.cities.join(', ')}</span> : <span className="text-muted-foreground">{translate('noCity')}</span>),
  },
  {
    key: 'state',
    header: translate('columns.state'),
    hideBelow: 'sm',
    cell: (row) => <StatusDot tone={statusTone(row.status)} label={translate(`states.${row.status as CategoryStatus}`)} />,
  },
];
