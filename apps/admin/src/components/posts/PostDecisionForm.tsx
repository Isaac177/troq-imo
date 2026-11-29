import { Button, Select, Textarea } from '@mungini/ui-web';
import type { PostReviewView } from '@/hooks/posts/usePostReview';

type Props = { view: PostReviewView };

export default function PostDecisionForm({ view }: Props) {
  const t = view.labels.t;
  if (!view.canDecide) return <p className="text-label text-muted-foreground">{t('alreadyDecided')}</p>;
  return (
    <div className="flex flex-col gap-3 border-t border-border pt-3">
      <p className="text-body font-semibold text-foreground">{t('decisionTitle')}</p>
      <div className="flex flex-col gap-1 text-label text-muted-foreground">
        {t('decision')}
        <Select options={view.decisionOptions} value={view.decision} onValueChange={view.setDecision} placeholder={t('decisionPlaceholder')} ariaLabel={t('decision')} />
      </div>
      {view.needsReason ? (
        <>
          <div className="flex flex-col gap-1 text-label text-muted-foreground">
            {t('reason')}
            <Select options={view.reasonOptions} value={view.reason} onValueChange={view.setReason} placeholder={t('reasonPlaceholder')} ariaLabel={t('reason')} />
          </div>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {t('guidance')}
            <Textarea rows={3} value={view.guidance} onChange={(event) => view.setGuidance(event.target.value)} aria-label={t('guidance')} maxLength={1000} />
          </label>
        </>
      ) : null}
      <div className="flex justify-end">
        <Button variant="primary" size="sm" loading={view.busy} disabled={!view.ready} onClick={() => void view.submit()}>{t('submitDecision')}</Button>
      </div>
    </div>
  );
}
