import { Archive, Send } from 'lucide-react';
import { Button, Drawer, StatusDot } from '@mungini/ui-web';
import type { AgreementsView } from '@/hooks/agreements/useAgreements';

type Props = { preview: AgreementsView['preview']; open: boolean; onClose: () => void };

export default function AgreementPreviewDrawer({ preview, open, onClose }: Props) {
  return (
    <Drawer
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      title={preview?.title ?? ''}
      description={preview?.versionLabel}
      footer={
        preview ? (
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>{preview.labels.close}</Button>
            {preview.canPublish ? <Button icon={<Send />} collapseLabel onClick={preview.onPublish}>{preview.labels.publish}</Button> : null}
            {preview.canRetire ? (
              <Button variant="destructive" icon={<Archive />} collapseLabel onClick={preview.onRetire}>{preview.labels.retire}</Button>
            ) : null}
          </div>
        ) : undefined
      }
    >
      {preview ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <StatusDot tone={preview.statusTone} label={preview.statusLabel} />
            <p className="text-label text-muted-foreground">{preview.publishedLabel}</p>
            <p className="text-label text-muted-foreground">{preview.updatedLabel}</p>
          </div>
          {preview.blocks.map((block) => (
            <div key={block.key} className="border-t border-border pt-3">
              <p className="text-label text-muted-foreground">{block.label}</p>
              <p className="mt-1 whitespace-pre-wrap break-words text-body text-foreground">{block.text}</p>
            </div>
          ))}
        </div>
      ) : null}
    </Drawer>
  );
}
