import { Plus, Search, ShieldAlert } from 'lucide-react';
import { Button, ConfirmDialog, EmptyState, FadeIn, Input, Section, Select } from '@mungini/ui-web';
import ReportReasonFormDialog from '@/components/reportReasons/ReportReasonFormDialog';
import ReportReasonsTable from '@/components/reportReasons/ReportReasonsTable';
import { useAdminReportReasons } from '@/hooks/reportReasons/useAdminReportReasons';

export default function ReportReasonsView() {
  const view = useAdminReportReasons();
  return (
    <>
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={<Button icon={<Plus />} collapseLabel aria-label={view.labels.newItem} title={view.labels.newItem} onClick={view.editor.openCreate}>{view.labels.newItem}</Button>}
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="w-full sm:w-[260px]">
              <Input type="search" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} leadingIcon={<Search />} />
            </div>
            <div className="w-full sm:w-[160px]">
              <Select options={view.statusOptions} value={view.status} onValueChange={view.changeStatus} ariaLabel={view.labels.status} />
            </div>
          </div>
          <FadeIn swapKey={String(view.page)}>
            {view.forbidden ? <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} /> : <ReportReasonsTable view={view} />}
          </FadeIn>
        </div>
      </Section>
      <ReportReasonFormDialog view={view} />
      <ConfirmDialog
        open={view.retiring !== null}
        onOpenChange={(open) => (open ? undefined : view.cancelRetire())}
        title={view.labels.retireTitle}
        description={view.labels.retireBody}
        confirmLabel={view.labels.retireConfirm}
        destructive
        loading={view.busy}
        onConfirm={() => void view.confirmRetire()}
      />
    </>
  );
}
