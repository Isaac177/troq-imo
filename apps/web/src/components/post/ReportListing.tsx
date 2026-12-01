'use client';

import { Flag } from 'lucide-react';
import { Button, Dialog, Select, Textarea } from '@mungini/ui-web';
import { usePostReport } from '@/hooks/posts/usePostReport';

type Props = { offerId: string };

export default function ReportListing({ offerId }: Props) {
  const view = usePostReport(offerId);

  return (
    <>
      <Button variant="ghost" size="sm" className="self-start text-muted-foreground" icon={<Flag />} onClick={() => view.setOpen(true)}>
        {view.labels.open}
      </Button>
      <Dialog
        open={view.open}
        onOpenChange={view.setOpen}
        title={view.labels.title}
        footer={
          <Button variant="primary" loading={view.busy} onClick={() => void view.send()}>
            {view.labels.send}
          </Button>
        }
      >
        <div className="flex flex-col gap-3">
          <Select options={view.options} value={view.reason} onValueChange={view.setReason} ariaLabel={view.labels.reason} />
          <Textarea rows={3} value={view.note} onChange={(event) => view.setNote(event.target.value)} placeholder={view.labels.note} aria-label={view.labels.note} />
        </div>
      </Dialog>
    </>
  );
}
