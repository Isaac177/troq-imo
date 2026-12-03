import { FlashList } from '@shopify/flash-list';
import { ActivityIndicator, View } from 'react-native';
import { Bell, IconButton, Plus, Text, useNativeTheme } from '@mungini/ui-native';
import HomeMessage from '@/components/home/HomeMessage';
import LargeTitle from '@/components/navigation/LargeTitle';
import SectionFrame from '@/components/account/sections/SectionFrame';
import EmbeddedFrame from '@/components/host/module/EmbeddedFrame';
import HostPostRow from '@/components/host/HostPostRow';
import PostActionSheet from '@/components/host/PostActionSheet';
import StatusFilters from '@/components/host/StatusFilters';
import { usePostActions } from '@/hooks/host/usePostActions';
import { useMyPosts } from '@/hooks/host/useMyPosts';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';
import { canEdit } from '@/utils/host/postActions';

type Props = { ownerId: string; embedded?: boolean; onClose: () => void; onOpen: (id: string) => void; onEdit: (id: string) => void; onCreate: () => void; onOpenNotifications: () => void };

export default function MyPostsScreen({ ownerId, embedded = false, onClose, onOpen, onEdit, onCreate, onOpenNotifications }: Props) {
  const view = useMyPosts(ownerId);
  const actions = usePostActions({ ownerId, onDone: () => view.reload() });
  const scroll = useScrollHeader();
  const colors = useNativeTheme();
  const { labels } = view;
  const Frame = embedded ? EmbeddedFrame : SectionFrame;

  return (
    <Frame title={labels.title} backLabel={labels.back} scrollY={scroll.scrollY} onClose={onClose}>
      {view.state === 'loading' ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlashList
          data={view.state === 'ready' ? view.items : []}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <HostPostRow post={item} number={index + 1} actionsLabel={labels.title} onOpen={() => onOpen(item.id)} onActions={() => actions.open(item)} />
          )}
          onScroll={scroll.onScroll}
          scrollEventThrottle={16}
          onRefresh={view.refresh}
          refreshing={view.refreshing}
          onEndReached={view.loadMore}
          onEndReachedThreshold={0.6}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <View className="gap-2">
              <View className="flex-row items-center justify-between pr-4">
                <LargeTitle title={labels.title} />
                <View className="flex-row items-center">
                  <IconButton icon={Bell} label={labels.notifications} onPress={onOpenNotifications} />
                  <IconButton icon={Plus} label={labels.create} onPress={onCreate} />
                </View>
              </View>
              {view.quotaLine ? (
                <Text variant="label" color="muted" className="px-4">
                  {view.quotaLine}
                </Text>
              ) : null}
              <StatusFilters items={view.filters} value={view.status} onChange={view.setStatus} />
            </View>
          }
          ListEmptyComponent={
            view.state === 'error' ? <HomeMessage icon="CircleDot" text={labels.error} actionLabel={labels.retry} onAction={view.reload} /> : <HomeMessage icon="MessageCircle" text={labels.empty} />
          }
          ListFooterComponent={view.loadingMore ? <ActivityIndicator color={colors.primary} className="py-4" /> : null}
        />
      )}
      <PostActionSheet
        view={actions}
        closeLabel={labels.back}
        editLabel={labels.edit}
        canEdit={actions.target ? canEdit(actions.target.status) : false}
        onEdit={() => {
          const id = actions.target?.id;
          actions.dismiss();
          if (id) onEdit(id);
        }}
      />
    </Frame>
  );
}
