import { useFieldEvidence } from '@/hooks/assistant/useFieldEvidence';
import { usePostEditor } from '@/hooks/posts/usePostEditor';
import type { Post } from '@/types/posts/posts';

type Props = { post: Post; onChanged: () => Promise<void> };

export const usePostEditForm = ({ post, onChanged }: Props) => {
  const editor = usePostEditor({ post, onChanged });
  const badges = useFieldEvidence('offer', post.id);
  return { ...editor, badges };
};
