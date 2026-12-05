import { ShieldAlert } from 'lucide-react';
import { EmptyState, PagedTable, Section } from '@mungini/ui-web';
import TextPageEditDialog from '@/components/textPages/TextPageEditDialog';
import { useTextPages } from '@/hooks/textPages/useTextPages';

export default function TextPagesView() {
  const view = useTextPages();
  return (
    <>
      <Section title={view.labels.title} description={view.labels.subtitle}>
        {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
        {view.forbidden ? (
          <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} />
        ) : (
          <PagedTable
            rows={view.rows}
            columns={view.columns}
            getRowId={(row) => row.slug}
            page={view.page}
            pageSize={view.pageSize}
            total={view.total}
            onPageChange={view.setPage}
            ariaLabel={view.labels.title}
            loading={view.loading}
            error={view.error}
            onRowClick={view.editor.openEditor}
            emptyState={<EmptyState title={view.labels.empty} />}
          />
        )}
      </Section>
      <TextPageEditDialog editor={view.editor} />
    </>
  );
}
