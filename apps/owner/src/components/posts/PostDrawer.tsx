import { Drawer } from '@mungini/ui-web';
import PostDrawerBody from '@/components/posts/PostDrawerBody';
import type { Post } from '@/types/posts/posts';

type Props = { post: Post | null; onClose: () => void; onChanged: () => Promise<void> };

export default function PostDrawer({ post, onClose, onChanged }: Props) {
  return (
    <Drawer open={post !== null} onOpenChange={(open) => { if (!open) onClose(); }} title={post ? (post.titleEn || post.titleFr || post.propertyNameEn) : ''}>
      {post ? <PostDrawerBody post={post} onChanged={onChanged} /> : null}
    </Drawer>
  );
}
