import { Drawer } from '@mungini/ui-web';
import PostReviewBody from '@/components/posts/PostReviewBody';
import { usePostReview } from '@/hooks/posts/usePostReview';

type Props = { offerId: string | null; onClose: () => void; onChanged: () => void };

export default function PostReviewDrawer({ offerId, onClose, onChanged }: Props) {
  const view = usePostReview({ offerId, onChanged, onClose });
  return (
    <Drawer open={offerId !== null} onOpenChange={(open) => { if (!open) onClose(); }} title={view.heading} className="sm:w-[480px]">
      <PostReviewBody view={view} />
    </Drawer>
  );
}
