import { ActivityIndicator, ScrollView, View } from 'react-native';
import { Button, RemoteImage, Text, useNativeTheme } from '@mungini/ui-native';
import HomeMessage from '@/components/home/HomeMessage';
import LargeTitle from '@/components/navigation/LargeTitle';
import SectionFrame from '@/components/account/sections/SectionFrame';
import PostActionSheet from '@/components/host/PostActionSheet';
import { useHostPostDetail } from '@/hooks/host/useHostPostDetail';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';

type Props = { ownerId: string; listingId: string; onClose: () => void; onEdit: (id: string) => void; onViewPublic: (id: string) => void };

export default function HostPostScreen({ ownerId, listingId, onClose, onEdit, onViewPublic }: Props) {
  const view = useHostPostDetail({ ownerId, listingId, onEdit, onViewPublic });
  const scroll = useScrollHeader();
  const colors = useNativeTheme();
  const { labels, actions } = view;

  return (
    <SectionFrame title={labels.title} backLabel={labels.back} scrollY={scroll.scrollY} onClose={onClose}>
      {view.state === 'loading' ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : view.state === 'error' || !view.post ? (
        <HomeMessage icon="CircleDot" text={labels.error} actionLabel={labels.retry} onAction={view.reload} />
      ) : (
        <ScrollView onScroll={scroll.onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerClassName="gap-4 pb-10">
          <LargeTitle title={view.title} />
          <Text variant="bodySemibold" color="primary" className="px-4">
            {view.status}
          </Text>
          {view.reason ? (
            <View className="gap-1 px-4">
              <Text variant="label" color="muted">
                {labels.reason}
              </Text>
              <Text variant="body">{view.reason}</Text>
              {view.guidance ? (
                <Text variant="body" color="muted">
                  {view.guidance}
                </Text>
              ) : null}
            </View>
          ) : null}
          {view.hasPendingRevision ? (
            <Text variant="body" color="muted" className="px-4">
              {labels.pendingRevision}
            </Text>
          ) : null}
          {view.photos.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 px-4">
              {view.photos.map((photo) => (
                <RemoteImage key={photo.id} uri={photo.uri} label={photo.name} fallback="" className="h-28 w-36 rounded-lg" />
              ))}
            </ScrollView>
          ) : null}
          <View className="px-4">
            {view.facts.map((fact) => (
              <View key={fact.key} className="flex-row justify-between gap-3 border-b border-border py-2">
                <Text variant="label" color="muted">
                  {fact.label}
                </Text>
                <Text variant="body" className="flex-1 text-right">
                  {fact.value}
                </Text>
              </View>
            ))}
          </View>
          <View className="gap-3 px-4">
            {actions.error ? (
              <Text variant="body" color="destructive" accessibilityRole="alert">
                {actions.error}
              </Text>
            ) : null}
            {view.canEdit ? <Button label={labels.edit} onPress={view.edit} fullWidth /> : null}
            {view.post.status === 'LIVE' ? <Button label={labels.view} variant="outline" onPress={view.viewPublic} fullWidth /> : null}
            {actions.actionsFor(view.post).map((action) => (
              <Button key={action} label={actions.actionLabel(action)} variant={action === 'remove' ? 'destructive' : 'outline'} onPress={() => actions.request(view.post!, action)} fullWidth />
            ))}
          </View>
        </ScrollView>
      )}
      <PostActionSheet view={actions} closeLabel={labels.close} editLabel={labels.edit} canEdit={false} onEdit={() => undefined} />
    </SectionFrame>
  );
}
