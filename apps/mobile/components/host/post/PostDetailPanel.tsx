import { View } from 'react-native';
import { SegmentedControl } from '@mungini/ui-native';
import HostStatsSection from '@/components/host/stats/HostStatsSection';
import PostDetailTab from '@/components/host/post/PostDetailTab';
import PostHeader from '@/components/host/post/PostHeader';
import { usePostDetailTab } from '@/hooks/host/post/usePostDetailTab';
import type { HostPostDetailView } from '@/hooks/host/useHostPostDetail';
import type { HostPost } from '@/types/host/posts';

type Props = { ownerId: string; post: HostPost; detail: HostPostDetailView; onAskAi?: () => void };

export default function PostDetailPanel({ ownerId, post, detail, onAskAi }: Props) {
  const tab = usePostDetailTab({ ownerId, post, onChanged: detail.refresh });

  return (
    <View className="gap-4">
      <PostHeader view={tab.header} property={tab.details.propertyName} canEdit={detail.canEdit} canPreview={post.status === 'LIVE'} onAskAi={onAskAi} onEdit={detail.edit} onPreview={detail.viewPublic} />
      <View className="px-4">
        <SegmentedControl items={detail.tabItems} value={detail.tab} onChange={(value) => detail.setTab(value === 'stats' ? 'stats' : 'details')} label={detail.labels.tabs} />
      </View>
      {detail.tab === 'stats' ? <HostStatsSection ownerId={ownerId} offerId={post.id} /> : <PostDetailTab view={tab} closeLabel={detail.labels.close} />}
    </View>
  );
}
