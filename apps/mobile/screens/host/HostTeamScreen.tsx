import { ActivityIndicator, ScrollView, View } from 'react-native';
import { Text, useNativeTheme } from '@mungini/ui-native';
import HomeMessage from '@/components/home/HomeMessage';
import LargeTitle from '@/components/navigation/LargeTitle';
import SectionFrame from '@/components/account/sections/SectionFrame';
import { useHostTeam } from '@/hooks/host/module/useHostTeam';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';

type Props = { ownerId: string; onClose: () => void };

export default function HostTeamScreen({ ownerId, onClose }: Props) {
  const view = useHostTeam(ownerId);
  const scroll = useScrollHeader();
  const colors = useNativeTheme();
  const { labels } = view;

  return (
    <SectionFrame title={labels.title} backLabel={labels.back} scrollY={scroll.scrollY} onClose={onClose}>
      {view.state === 'loading' ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : view.state === 'error' ? (
        <HomeMessage icon="CircleDot" text={labels.error} actionLabel={labels.retry} onAction={view.reload} />
      ) : (
        <ScrollView onScroll={scroll.onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerClassName="gap-5 pb-6">
          <LargeTitle title={labels.title} />
          <View className="gap-2 px-4">
            <Text variant="bodySemibold">{labels.members}</Text>
            {view.members.length === 0 ? (
              <Text variant="body" color="muted">
                {labels.noMembers}
              </Text>
            ) : (
              <View className="rounded-2xl bg-card">
                {view.members.map((member, index) => (
                  <View key={member.id} className={`min-h-14 flex-row items-center gap-3 px-4 py-3 ${index > 0 ? 'border-t border-border' : ''}`}>
                    <View className="size-10 items-center justify-center rounded-full bg-muted">
                      <Text variant="bodySemibold">{member.initial}</Text>
                    </View>
                    <View className="flex-1">
                      <Text variant="bodyMedium" numberOfLines={1}>
                        {member.name}
                      </Text>
                      <Text variant="label" color="muted" numberOfLines={1}>
                        {member.contact}
                      </Text>
                    </View>
                    {member.primary ? (
                      <Text variant="label" color="primary">
                        {labels.primary}
                      </Text>
                    ) : null}
                  </View>
                ))}
              </View>
            )}
          </View>
          <View className="gap-2 px-4">
            <Text variant="bodySemibold">{labels.invitations}</Text>
            {view.invitations.length === 0 ? (
              <Text variant="body" color="muted">
                {labels.noInvitations}
              </Text>
            ) : (
              <View className="rounded-2xl bg-card">
                {view.invitations.map((item, index) => (
                  <View key={item.id} className={`min-h-14 justify-center px-4 py-3 ${index > 0 ? 'border-t border-border' : ''}`}>
                    <Text variant="bodyMedium" numberOfLines={1}>
                      {item.email}
                    </Text>
                    <Text variant="label" color="muted">
                      {item.expires}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </SectionFrame>
  );
}
