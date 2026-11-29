import { ImagePlus, Send, Trash2, X } from 'lucide-react';
import { Button, Checkbox, Select, Textarea } from '@mungini/ui-web';
import type { useAssistantTasks } from '@/hooks/assistant/useAssistantTasks';

type Props = { view: ReturnType<typeof useAssistantTasks> };

export default function AssistantRequestForm({ view }: Props) {
  const t = view.labels.translate;
  return (
    <div className="flex flex-col gap-3">
      {!view.configured ? <p role="status" className="text-label text-muted-foreground">{t('notConfigured')}</p> : null}
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      {view.owners.length > 1 ? (
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('owner')}
          <Select options={view.ownerOptions} value={view.ownerId} onValueChange={view.setOwnerId} ariaLabel={t('owner')} />
        </div>
      ) : null}
      {view.hasContext ? (
        <div className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2">
          <p className="text-label text-foreground">{view.contextLabel}</p>
          <Button variant="ghostDanger" size="icon" icon={<X />} aria-label={t('clearContext')} title={t('clearContext')} onClick={view.clearContext} />
        </div>
      ) : null}
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {t('requestLabel')}
        <Textarea rows={4} value={view.request} onChange={(event) => view.setRequest(event.target.value)} placeholder={t('requestPlaceholder')} aria-label={t('requestLabel')} />
      </label>
      <div className="flex flex-col gap-2">
        <Button asChild variant="outline" size="sm" className="self-start">
          <label>
            <ImagePlus aria-hidden="true" />
            {t('attachPhotos')}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png"
              className="sr-only"
              disabled={view.files.length >= view.maxAttachments}
              onChange={(event) => {
                view.addFiles(Array.from(event.target.files ?? []));
                event.target.value = '';
              }}
            />
          </label>
        </Button>
        <p className="text-label text-muted-foreground">{t('attachPhotosHelp')}</p>
        <ul className="flex flex-col divide-y divide-border">
          {view.files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center gap-2 py-1">
              <span className="min-w-0 flex-1 truncate text-body text-foreground">{file.name}</span>
              <Button variant="ghostDanger" size="icon" icon={<Trash2 />} aria-label={t('removeFile')} title={t('removeFile')} onClick={() => view.removeFile(index)} />
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-1">
        <Checkbox checked={view.allowSubmit} onCheckedChange={() => view.setAllowSubmit(!view.allowSubmit)} label={t('allowSubmit')} />
        <p className="text-label text-muted-foreground">{t('allowSubmitHelp')}</p>
      </div>
      <div className="flex justify-end">
        <Button variant="primary" size="sm" icon={<Send />} loading={view.busy} disabled={!view.configured || !view.request.trim() || !view.ownerId} onClick={() => void view.submit()}>{t('send')}</Button>
      </div>
    </div>
  );
}
