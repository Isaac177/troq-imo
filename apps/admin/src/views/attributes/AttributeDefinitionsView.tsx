import { Plus, Search, ShieldAlert } from 'lucide-react';
import { Button, ConfirmDialog, EmptyState, FadeIn, Input, Section, Select } from '@mungini/ui-web';
import DefinitionFormDialog from '@/components/attributes/DefinitionFormDialog';
import DefinitionsTable from '@/components/attributes/DefinitionsTable';
import { useAdminDefinitions } from '@/hooks/attributes/useAdminDefinitions';

export default function AttributeDefinitionsView() {
  const view = useAdminDefinitions();
  return (
    <>
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={<Button icon={<Plus />} collapseLabel aria-label={view.labels.newItem} title={view.labels.newItem} onClick={view.editor.openCreate}>{view.labels.newItem}</Button>}
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="w-full sm:w-[260px]">
              <Input type="search" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} leadingIcon={<Search />} />
            </div>
            <div className="w-full sm:w-[190px]">
              <Select options={view.groupOptions} value={view.groupKey || 'all'} onValueChange={(value) => view.changeGroup(value === 'all' ? '' : value)} ariaLabel={view.labels.group} />
            </div>
            <div className="w-full sm:w-[190px]">
              <Select options={view.typeOptions} value={view.valueType || 'all'} onValueChange={(value) => view.changeType(value === 'all' ? '' : value)} ariaLabel={view.labels.type} />
            </div>
            <div className="w-full sm:w-[160px]">
              <Select options={view.statusOptions} value={view.status} onValueChange={view.changeStatus} ariaLabel={view.labels.status} />
            </div>
          </div>
          <FadeIn swapKey={String(view.page)}>
            {view.forbidden ? <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} /> : <DefinitionsTable view={view} />}
          </FadeIn>
        </div>
      </Section>
      <DefinitionFormDialog view={view} />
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
