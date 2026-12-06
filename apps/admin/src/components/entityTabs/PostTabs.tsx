import { usePostTabs } from '@/hooks/entityTabs/usePostTabs';
import EntityTabsPanel from './EntityTabsPanel';

export default function PostTabs({ postId }: { postId: string }) {
  return <EntityTabsPanel view={usePostTabs(postId)} />;
}
