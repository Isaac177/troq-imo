import { Switch } from '@mungini/ui-web';
import type { ListingFormView } from '@/hooks/posts/useListingForm';
import { useListingPrivacyFields } from '@/hooks/posts/useListingPrivacyFields';

type Props = { view: ListingFormView; disabled?: boolean };

export default function ListingPrivacyFields({ view, disabled }: Props) {
  const copy = useListingPrivacyFields();
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-body font-semibold">{copy.title}</h3>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-body text-foreground">{copy.hideAddress}</p>
          <p className="text-label text-muted-foreground">{copy.hideAddressHint}</p>
        </div>
        <Switch checked={view.hideAddress} onCheckedChange={view.setHideAddress} ariaLabel={copy.hideAddress} disabled={disabled} />
      </div>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-body text-foreground">{copy.hidePhone}</p>
          <p className="text-label text-muted-foreground">{copy.hidePhoneHint}</p>
        </div>
        <Switch checked={view.hidePhone} onCheckedChange={view.setHidePhone} ariaLabel={copy.hidePhone} disabled={disabled} />
      </div>
    </section>
  );
}
