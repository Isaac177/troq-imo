import { Link } from 'react-router-dom';
import { Select } from '@mungini/ui-web';
import type { usePostCreate } from '@/hooks/posts/usePostCreate';

type Props = { view: ReturnType<typeof usePostCreate> };

export default function PostKindSection({ view }: Props) {
  const t = view.labels.translate;
  return (
    <div className="flex flex-col gap-1 text-label text-muted-foreground sm:max-w-sm">
      {t('offerKind')}
      <Select options={view.kindOptions} value={view.offerKind} onValueChange={view.setOfferKind} placeholder={t('offerKindPlaceholder')} ariaLabel={t('offerKind')} />
      {view.blockedKinds.map((blocked) => (
        <p key={blocked.offerKind} className="text-label text-tone-problem">
          {t('kindBlocked').replace('{{kind}}', view.labels.kind(blocked.blockingOfferKind ?? '')).replace('{{status}}', view.labels.status(blocked.blockingOfferStatus ?? '')).replace('{{requested}}', view.labels.kind(blocked.offerKind))}{' '}
          {blocked.blockingOfferId ? <Link className="underline" to={`/posts/${encodeURIComponent(blocked.blockingOfferId)}`}>{t('openBlockingPost')}</Link> : null}
        </p>
      ))}
    </div>
  );
}
