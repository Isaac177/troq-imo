import { EmptyState, PagedTable } from '@mungini/ui-web';
import { useDetailSection } from '@/hooks/detail/useDetailSection';
import { detailColumns } from '@/hooks/detail/useDetailColumns';
import type { SectionDef } from '@/types/detail/detail';

type Labels = Parameters<typeof detailColumns>[1];

type Props = { base: string; def: SectionDef; labels: Labels; title: string; empty: string; failure: (code: string | null) => string };

export default function DetailSectionTable({ base, def, labels, title, empty, failure }: Props) {
  const view = useDetailSection(base, def.key, failure);
  return (
    <PagedTable
      rows={view.rows}
      columns={detailColumns(def.columns, labels)}
      getRowId={(row) => `${def.key}-${view.rows.indexOf(row)}`}
      page={view.page}
      pageSize={view.pageSize}
      total={view.total}
      onPageChange={view.setPage}
      ariaLabel={title}
      loading={view.loading}
      error={view.error}
      emptyState={<EmptyState title={empty} />}
    />
  );
}
