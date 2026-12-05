import { Button, Dialog, Input, Textarea } from '@mungini/ui-web';
import type { TextPageEditor } from '@/hooks/textPages/useTextPageEditor';

export default function TextPageEditDialog({ editor }: { editor: TextPageEditor }) {
  return (
    <Dialog
      open={editor.open}
      onOpenChange={(open) => {
        if (!open) editor.closeEditor();
      }}
      title={editor.title}
      description={editor.labels.description}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={editor.busy} onClick={editor.closeEditor}>{editor.labels.cancel}</Button>
          <Button loading={editor.busy} disabled={!editor.valid} onClick={() => void editor.submit()}>{editor.labels.save}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {editor.error ? <p role="alert" className="text-label text-destructive">{editor.error}</p> : null}
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {editor.labels.titleEn}
          <Input value={editor.values.titleEn} onChange={(event) => editor.setField('titleEn')(event.target.value)} aria-label={editor.labels.titleEn} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {editor.labels.bodyEn}
          <Textarea rows={10} value={editor.values.bodyEn} onChange={(event) => editor.setField('bodyEn')(event.target.value)} aria-label={editor.labels.bodyEn} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {editor.labels.titleFr}
          <Input value={editor.values.titleFr} onChange={(event) => editor.setField('titleFr')(event.target.value)} aria-label={editor.labels.titleFr} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {editor.labels.bodyFr}
          <Textarea rows={10} value={editor.values.bodyFr} onChange={(event) => editor.setField('bodyFr')(event.target.value)} aria-label={editor.labels.bodyFr} />
        </label>
        <p className="text-label text-muted-foreground">{editor.labels.bodyHint}</p>
      </div>
    </Dialog>
  );
}
