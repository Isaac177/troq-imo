import { Pause, Play, RefreshCw, Send, Trash2 } from 'lucide-react';
import { Button, ConfirmDialog } from '@mungini/ui-web';
import PostQuotaLine from '@/components/posts/PostQuotaLine';
import type { PostEditorView } from '@/hooks/posts/usePostEditor';
import type { PostAction } from '@/types/posts/posts';

type Props = { view: PostEditorView; ownerId: string };

const ICONS = { submit: <Send />, pause: <Pause />, resume: <Play />, renew: <RefreshCw />, remove: <Trash2 /> };

export default function PostActions({ view, ownerId }: Props) {
  const t = view.labels.translate;
  return (
    <>
      {view.actions.includes('submit') ? <PostQuotaLine ownerId={ownerId} /> : null}
      <div className="flex flex-wrap gap-2">
        {view.actions.map((action: PostAction) => (
          <Button
            key={action}
            size="sm"
            variant={action === 'submit' || action === 'renew' || action === 'resume' ? 'primary' : 'outline'}
            icon={ICONS[action]}
            collapseLabel
            aria-label={t(action)}
            title={t(action)}
            disabled={view.busy}
            onClick={() => view.requestAction(action)}
          >
            {t(action)}
          </Button>
        ))}
      </div>
      <ConfirmDialog
        open={view.confirmRemove}
        onOpenChange={view.setConfirmRemove}
        title={t('confirmRemoveTitle')}
        description={t('confirmRemoveBody')}
        confirmLabel={t('remove')}
        cancelLabel={t('close')}
        destructive
        loading={view.busy}
        onConfirm={() => void view.run('remove')}
      />
    </>
  );
}
