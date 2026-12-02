import { ArrowLeft, Plus, Search, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, ConfirmDialog, EmptyState, FadeIn, Input, Section, Select } from '@mungini/ui-web';
import OptionFormDialog from '@/components/options/OptionFormDialog';
import OptionsTable from '@/components/options/OptionsTable';
import { useAdminOptions } from '@/hooks/options/useAdminOptions';

export default function OptionsView() {
  const view = useAdminOptions();
  const blocked = view.forbidden || view.missing;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Button asChild variant="ghost" size="sm" className="self-start"><Link to="/option-sets"><ArrowLeft aria-hidden="true" />{view.labels.back}</Link></Button>
      <Section
        title={view.setKey}
        description={view.labels.subtitle}
        actions={blocked ? undefined : <Button icon={<Plus />} collapseLabel aria-label={view.labels.newItem} title={view.labels.newItem} onClick={view.editor.openCreate}>{view.labels.newItem}</Button>}
      >
        {blocked ? (
          <EmptyState
            title={view.forbidden ? view.labels.forbidden : view.labels.missing}
            description={view.forbidden ? view.labels.forbiddenHint : view.labels.missingHint}
            icon={<ShieldAlert />}
          />
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="w-full sm:w-[260px]">
                <Input type="search" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} leadingIcon={<Search />} />
              </div>
              <div className="w-full sm:w-[160px]">
                <Select options={view.statusOptions} value={view.status} onValueChange={view.changeStatus} ariaLabel={view.labels.status} />
              </div>
            </div>
            <FadeIn swapKey={String(view.page)}><OptionsTable view={view} /></FadeIn>
          </div>
        )}
      </Section>
      <OptionFormDialog view={view} />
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
    </div>
  );
}
