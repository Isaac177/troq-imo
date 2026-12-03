import { FlashList } from '@shopify/flash-list';
import { ActivityIndicator, View } from 'react-native';
import { Button, Text, useNativeTheme } from '@mungini/ui-native';
import HomeMessage from '@/components/home/HomeMessage';
import LargeTitle from '@/components/navigation/LargeTitle';
import SectionFrame from '@/components/account/sections/SectionFrame';
import { useInvitationsScreen, type InvitationsScreenView } from '@/hooks/account/useInvitationsScreen';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';

export default function InvitationsScreen({ onClose }: { onClose: () => void }) {
  const view = useInvitationsScreen();
  const scroll = useScrollHeader();
  const colors = useNativeTheme();

  return (
    <SectionFrame title={view.labels.title} backLabel={view.labels.back} scrollY={scroll.scrollY} onClose={onClose}>
      {view.state === 'loading' ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : view.state === 'error' ? (
        <HomeMessage icon="CircleDot" text={view.labels.error} actionLabel={view.labels.retry} onAction={view.retry} />
      ) : (
        <FlashList<InvitationsScreenView['rows'][number]>
          data={view.rows}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="gap-3 border-b border-border px-4 py-4">
              <View className="gap-1">
                <Text variant="bodySemibold">{item.owner}</Text>
                <Text variant="label" color="muted">
                  {view.labels.expires}: {item.expires}
                </Text>
                <Text variant="label" color="muted">
                  {view.labels.permissions}: {item.permissions}
                </Text>
              </View>
              <Button label={view.labels.accept} loading={view.accepting === item.id} disabled={view.accepting !== null} onPress={() => view.accept(item.id)} />
            </View>
          )}
          onScroll={scroll.onScroll}
          scrollEventThrottle={16}
          onEndReached={view.loadMore}
          onEndReachedThreshold={0.6}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View>
              <LargeTitle title={view.labels.title} />
              {view.message ? (
                <Text variant="body" color={view.message.tone === 'error' ? 'destructive' : 'primary'} accessibilityRole="alert" className="px-4 pb-3">
                  {view.message.text}
                </Text>
              ) : null}
            </View>
          }
          ListEmptyComponent={<HomeMessage icon="MessageCircle" text={view.labels.empty} />}
          ListFooterComponent={view.loadingMore ? <ActivityIndicator color={colors.primary} className="py-4" /> : null}
        />
      )}
    </SectionFrame>
  );
}
