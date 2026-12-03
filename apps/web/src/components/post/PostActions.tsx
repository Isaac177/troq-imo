import { PhoneOff } from 'lucide-react';
import FavoriteAction from '@/components/post/FavoriteAction';
import MessageOwner from '@/components/post/MessageOwner';
import ReportListing from '@/components/post/ReportListing';
import RevealNumber from '@/components/post/RevealNumber';
import ShareMenu from '@/components/post/ShareMenu';

type Props = { offerId: string; city: string; path: string; title: string; contactMask: string | null | undefined; phoneHidden?: boolean; phoneHiddenNote?: string };

export default function PostActions({ offerId, city, path, title, contactMask, phoneHidden, phoneHiddenNote }: Props) {
  return (
    <div className="flex flex-col gap-2">
      {phoneHidden ? (
        <p className="flex items-start gap-1.5 text-label text-muted-foreground">
          <PhoneOff className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {phoneHiddenNote}
        </p>
      ) : (
        <RevealNumber offerId={offerId} mask={contactMask} title={title} />
      )}
      <MessageOwner offerId={offerId} />
      <div className="flex gap-2">
        <FavoriteAction offerId={offerId} />
        <ShareMenu offerId={offerId} city={city} path={path} title={title} />
      </div>
      <ReportListing offerId={offerId} />
    </div>
  );
}
