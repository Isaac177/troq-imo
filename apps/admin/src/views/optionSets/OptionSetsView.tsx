import { Plus, Search, ShieldAlert } from 'lucide-react';
import { Button, ConfirmDialog, EmptyState, FadeIn, Input, Section, Select } from '@mungini/ui-web';
import OptionSetFormDialog from '@/components/optionSets/OptionSetFormDialog';
import OptionSetsTable from '@/components/optionSets/OptionSetsTable';
import { useAdminOptionSets } from '@/hooks/optionSets/useAdminOptionSets';

export default function OptionSetsView() {
  const view = useAdminOptionSets();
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
            {view.forbidden ? <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} /> : <OptionSetsTable view={view} />}
          </FadeIn>
        </div>
      </Section>
      <OptionSetFormDialog view={view} />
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
