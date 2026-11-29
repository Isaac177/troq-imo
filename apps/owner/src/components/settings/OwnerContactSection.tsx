import { Button, Input, PhoneField, Section, Select, Skeleton } from '@mungini/ui-web';
import { useOwnerContact } from '@/hooks/settings/useOwnerContact';

export const OwnerContactSection = () => {
  const view = useOwnerContact();
  return view.available ? (
    <Section title={view.labels.title} description={view.labels.hint}>
      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.owner}
          <Select options={view.owners} value={view.ownerId} onValueChange={view.setOwnerId} ariaLabel={view.labels.owner} disabled={view.saving} />
        </label>
        {view.loading ? <Skeleton shape="line" /> : null}
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
        <label className="flex flex-col gap-1 text-label text-muted-foreground" htmlFor="owner-contact-email">
          {view.labels.email}
          <Input id="owner-contact-email" type="email" value={view.email} onChange={(event) => view.setEmail(event.target.value)} disabled={view.disabled} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground" htmlFor="owner-contact-phone">
          {view.labels.phone}
          <PhoneField id="owner-contact-phone" value={view.phone} onChange={view.setPhone} disabled={view.disabled} />
        </label>
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          <label htmlFor="owner-contact-whatsapp">{view.labels.whatsapp}</label>
          <PhoneField id="owner-contact-whatsapp" value={view.whatsapp} onChange={view.setWhatsapp} disabled={view.disabled} />
          <p>{view.labels.whatsappHint}</p>
        </div>
        <div className="flex justify-end"><Button variant="primary" disabled={view.disabled} loading={view.saving} onClick={() => void view.save()}>{view.labels.save}</Button></div>
      </div>
    </Section>
  ) : null;
};
