import { RecordNumber } from '@mungini/ui-web';
import type { PostReviewView } from '@/hooks/posts/usePostReview';

type Props = { view: PostReviewView };

export default function PostRevisionDiff({ view }: Props) {
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-body font-semibold text-foreground">{view.labels.t('revisionTitle')}</p>
        {view.revision ? <RecordNumber value={view.revision.recordNumber} /> : null}
      </div>
      <div className="hidden grid-cols-[minmax(0,140px)_1fr_1fr] gap-3 sm:grid">
        <span />
        <span className="text-label text-muted-foreground">{view.labels.t('compareLive')}</span>
        <span className="text-label text-muted-foreground">{view.labels.t('compareProposed')}</span>
      </div>
      {view.revisionRows.map((row) => (
        <div key={row.key} className="grid grid-cols-1 gap-1 border-b border-border py-2 last:border-0 sm:grid-cols-[minmax(0,140px)_1fr_1fr] sm:gap-3">
          <p className="text-label text-muted-foreground">{row.label}</p>
          <div>
            <p className="text-micro text-muted-foreground sm:hidden">{view.labels.t('compareLive')}</p>
            <p className="whitespace-pre-line break-words text-body text-foreground">{row.live || '-'}</p>
          </div>
          <div>
            <p className="text-micro text-muted-foreground sm:hidden">{view.labels.t('compareProposed')}</p>
            <p className={`whitespace-pre-line break-words text-body ${row.tone}`}>{row.proposed || '-'}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
