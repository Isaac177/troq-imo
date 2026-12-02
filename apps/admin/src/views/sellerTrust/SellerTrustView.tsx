import { Search, ShieldAlert } from 'lucide-react';
import { ConfirmDialog, EmptyState, FadeIn, Input, Section, Select } from '@mungini/ui-web';
import SellerTrustTable from '@/components/sellerTrust/SellerTrustTable';
import TrustActionDialog from '@/components/sellerTrust/TrustActionDialog';
import TrustDetailDialog from '@/components/sellerTrust/TrustDetailDialog';
import { useAdminSellerTrust } from '@/hooks/sellerTrust/useAdminSellerTrust';

export default function SellerTrustView() {
  const view = useAdminSellerTrust();
  return (
    <>
      <Section title={view.labels.title} description={view.labels.subtitle}>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="w-full sm:w-[260px]">
              <Input type="search" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} leadingIcon={<Search />} />
            </div>
            <div className="w-full sm:w-[170px]">
              <Select options={view.levelOptions} value={view.level} onValueChange={view.changeLevel} ariaLabel={view.labels.level} />
            </div>
            <div className="w-full sm:w-[170px]">
              <Select options={view.flagOptions} value={view.flag} onValueChange={view.changeFlag} ariaLabel={view.labels.flag} />
            </div>
          </div>
          <FadeIn swapKey={String(view.page)}>
            {view.forbidden ? <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} /> : <SellerTrustTable view={view} />}
          </FadeIn>
        </div>
      </Section>
      <TrustDetailDialog view={view} />
      <TrustActionDialog view={view} />
      <ConfirmDialog
        open={view.actions.revoking !== null}
        onOpenChange={(open) => (open ? undefined : view.actions.cancelRevoke())}
        title={view.labels.revokeTitle}
        description={view.labels.revokeBody}
        confirmLabel={view.labels.revokeConfirm}
        destructive
        loading={view.actions.busy}
        onConfirm={() => void view.actions.confirmRevoke()}
      />
    </>
  );
}
