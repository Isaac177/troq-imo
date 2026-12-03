import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { Button, Pencil, Plus, RefreshHost, Text, useNativeTheme } from '@mungini/ui-native';
import HomeMessage from '@/components/home/HomeMessage';
import HostStatsSection from '@/components/host/stats/HostStatsSection';
import StatRing from '@/components/host/module/StatRing';
import LargeTitle from '@/components/navigation/LargeTitle';
import { useHostOverview } from '@/hooks/host/module/useHostOverview';

type Props = { ownerId: string; onNewPost: () => void; onDrafts: () => void; onFilterPosts: () => void };

export default function HostOverviewScreen({ ownerId, onNewPost, onDrafts, onFilterPosts }: Props) {
  const view = useHostOverview(ownerId);
  const colors = useNativeTheme();
  const { labels } = view;

  if (view.state === 'loading') {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  if (view.state === 'error') return <HomeMessage icon="CircleDot" text={labels.error} actionLabel={labels.retry} onAction={view.reload} />;

  return (
    <RefreshHost onRefresh={async () => view.reload()}>
      {(pull) => (
        <ScrollView {...pull} showsVerticalScrollIndicator={false} contentContainerClassName="gap-5 pb-6">
          <LargeTitle title={labels.title} />
          {view.quota ? (
            <View className="mx-4 flex-row items-center gap-3 rounded-2xl bg-card p-3">
              <StatRing ratio={view.quota.ratio} size={44} stroke={5} />
              <View className="flex-1">
                <Text variant="bodySemibold">{view.quota.plan}</Text>
                <Text variant="label" color="muted">
                  {labels.quota}: {view.quota.used} / {view.quota.limit}
                </Text>
              </View>
            </View>
          ) : null}
          <HostStatsSection ownerId={ownerId} />
          <View className="gap-2 px-4">
            <Text variant="bodySemibold">{labels.byStatus}</Text>
            <View className="rounded-2xl bg-card">
              {view.statuses.map((item, index) => (
                <Pressable key={item.status} accessibilityRole="button" onPress={onFilterPosts} className={`h-12 flex-row items-center justify-between px-4 duration-200 active:opacity-70 ${index > 0 ? 'border-t border-border' : ''}`}>
                  <Text variant="body">{item.label}</Text>
                  <Text variant="bodySemibold">{item.text}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <View className="flex-row gap-2 px-4">
            <View className="flex-1">
              <Button label={labels.newPost} icon={Plus} onPress={onNewPost} fullWidth />
            </View>
            <View className="flex-1">
              <Button label={labels.drafts} icon={Pencil} variant="outline" onPress={onDrafts} fullWidth />
            </View>
          </View>
        </ScrollView>
      )}
    </RefreshHost>
  );
}
