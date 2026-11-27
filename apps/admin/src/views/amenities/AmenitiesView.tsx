import { Plus, Search, ShieldAlert } from 'lucide-react';
import { Button, EmptyState, FadeIn, Input, Section, Select, UnderlineTabs } from '@mungini/ui-web';
import AmenitiesTable from '@/components/amenities/AmenitiesTable';
import AmenityFormDialog from '@/components/amenities/AmenityFormDialog';
import GroupFormDialog from '@/components/amenities/GroupFormDialog';
import GroupsTable from '@/components/amenities/GroupsTable';
import { useAdminAmenities } from '@/hooks/amenities/useAdminAmenities';

export default function AmenitiesView() {
  const view = useAdminAmenities();
  return (
    <>
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={
          <Button icon={<Plus />} collapseLabel aria-label={view.labels.newItem} title={view.labels.newItem} onClick={view.openCreate}>
            {view.labels.newItem}
          </Button>
        }
      >
        <div className="flex flex-col gap-3">
          <UnderlineTabs items={view.tabItems} value={view.tab} onChange={view.changeTab} ariaLabel={view.labels.tabsLabel} />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="w-full sm:w-[260px]">
              <Input type="search" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} leadingIcon={<Search />} />
            </div>
            <div className="w-full sm:w-[170px]">
              <Select options={view.statusOptions} value={view.status} onValueChange={view.changeStatus} ariaLabel={view.labels.status} />
            </div>
            {view.tab === 'amenities' ? (
              <div className="w-full sm:w-[220px]">
                <Select options={view.groupFilterOptions} value={view.group} onValueChange={view.changeGroup} ariaLabel={view.labels.group} />
              </div>
            ) : null}
          </div>
          {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
          <FadeIn swapKey={`${view.tab}-${view.page}`}>
            {view.forbidden ? (
              <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} />
            ) : view.tab === 'amenities' ? (
              <AmenitiesTable view={view} />
            ) : (
              <GroupsTable view={view} />
            )}
          </FadeIn>
        </div>
      </Section>
      <AmenityFormDialog editor={view.editor} optionsError={view.groupOptionsError} />
      <GroupFormDialog editor={view.editor} />
    </>
  );
}
