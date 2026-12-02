import { Plus, Search, ShieldAlert } from 'lucide-react';
import { Button, ConfirmDialog, EmptyState, FadeIn, Input, Section } from '@mungini/ui-web';
import GroupFormDialog from '@/components/attributeGroups/GroupFormDialog';
import GroupsTable from '@/components/attributeGroups/GroupsTable';
import { useAdminGroups } from '@/hooks/attributeGroups/useAdminGroups';

export default function AttributeGroupsView() {
  const view = useAdminGroups();
  return (
    <>
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={<Button icon={<Plus />} collapseLabel aria-label={view.labels.newItem} title={view.labels.newItem} onClick={view.editor.openCreate}>{view.labels.newItem}</Button>}
      >
        <div className="flex flex-col gap-3">
          <div className="w-full sm:w-[260px]">
            <Input type="search" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} leadingIcon={<Search />} />
          </div>
          <FadeIn swapKey={String(view.page)}>
            {view.forbidden ? <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} /> : <GroupsTable view={view} />}
          </FadeIn>
        </div>
      </Section>
      <GroupFormDialog view={view} />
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
