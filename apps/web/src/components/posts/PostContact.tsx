'use client';

import Link from 'next/link';
import { Button, Select, Textarea } from '@mungini/ui-web';
import { usePostContact } from '@/hooks/posts/usePostContact';

export default function PostContact({ offerId }: { offerId: string }) {
  const view = usePostContact(offerId);
  return (
    <section className="flex flex-col gap-3 rounded-card border border-border bg-card p-4">
      <h2 className="text-title font-semibold">{view.labels.title}</h2>
      {!view.signedIn ? (
        <div className="flex flex-col items-start gap-2">
          <p className="text-body text-muted-foreground">{view.labels.signInPrompt}</p>
          <Button asChild variant="primary" size="sm"><Link href="/login">{view.labels.signIn}</Link></Button>
        </div>
      ) : (
        <>
          {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
          {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
          {view.whatsapp ? (
            <p className="text-body"><span className="text-muted-foreground">{view.labels.whatsapp}: </span><span className="font-medium tabular-nums">{view.whatsapp}</span></p>
          ) : (
            <Button variant="outline" size="sm" className="self-start" loading={view.busy} onClick={() => void view.reveal()}>{view.labels.showWhatsapp}</Button>
          )}
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {view.labels.message}
            <Textarea rows={3} value={view.message} onChange={(event) => view.setMessage(event.target.value)} placeholder={view.labels.placeholder} aria-label={view.labels.message} />
          </label>
          <Button variant="primary" size="sm" className="self-start" loading={view.busy} disabled={!view.message.trim()} onClick={() => void view.send()}>{view.labels.send}</Button>
          <div className="flex flex-col gap-2 border-t border-border pt-3">
            <p className="text-body font-medium">{view.labels.reportTitle}</p>
            <Select options={view.reasonOptions} value={view.reason} onValueChange={view.setReason} ariaLabel={view.labels.reason} />
            <Textarea rows={2} value={view.note} onChange={(event) => view.setNote(event.target.value)} placeholder={view.labels.note} aria-label={view.labels.note} />
            <Button variant="outline" size="sm" className="self-start" loading={view.busy} onClick={() => void view.report()}>{view.labels.reportSend}</Button>
          </div>
        </>
      )}
    </section>
  );
}
