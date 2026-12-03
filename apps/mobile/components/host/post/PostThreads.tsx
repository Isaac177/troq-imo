import { Pressable, TextInput, View } from 'react-native';
import { ChevronRight, MessageCircle, Send, Sheet, Text, useNativeTheme } from '@mungini/ui-native';
import type { PostThreadsView } from '@/hooks/host/post/usePostThreads';

type Props = { view: PostThreadsView; closeLabel: string };

export default function PostThreads({ view, closeLabel }: Props) {
  const colors = useNativeTheme();
  const { labels } = view;

  return (
    <View className="gap-2 px-4">
      <Text variant="bodySemibold">
        {labels.title} ({view.items.length})
      </Text>
      {view.error ? (
        <Text variant="label" color="destructive" accessibilityRole="alert">
          {view.error}
        </Text>
      ) : null}
      {!view.loading && view.items.length === 0 ? (
        <Text variant="body" color="muted">
          {labels.empty}
        </Text>
      ) : (
        <View className="rounded-2xl bg-card">
          {view.items.map((item, index) => (
            <Pressable key={item.id} accessibilityRole="button" onPress={() => view.open(item.id)} className={`min-h-14 flex-row items-center gap-3 px-4 py-3 duration-200 active:opacity-70 ${index > 0 ? 'border-t border-border' : ''}`}>
              <MessageCircle size={16} color={colors.mutedForeground} />
              <View className="flex-1">
                <Text variant="bodyMedium" numberOfLines={1}>
                  {item.name}
                </Text>
                <Text variant="label" color="muted">
                  {item.last}
                </Text>
              </View>
              {item.unread > 0 ? (
                <View className="min-w-5 items-center rounded-full bg-primary px-1.5">
                  <Text variant="label" color="onPrimary">
                    {item.unread}
                  </Text>
                </View>
              ) : null}
              <ChevronRight size={16} color={colors.mutedForeground} />
            </Pressable>
          ))}
        </View>
      )}
      <Sheet visible={view.opened !== null} title={view.opened ?? ''} closeLabel={closeLabel} onClose={view.close}>
        <View className="gap-2 px-4 pb-3">
          {view.messages.map((message) => (
            <View key={message.id} className={message.mine ? 'items-end' : 'items-start'}>
              <View className={`max-w-[85%] rounded-2xl px-3 py-2 ${message.mine ? 'bg-primary' : 'bg-muted'}`}>
                <Text variant="body" color={message.mine ? 'onPrimary' : 'default'}>
                  {message.body}
                </Text>
              </View>
              <Text variant="label" color="muted">
                {message.time}
              </Text>
            </View>
          ))}
          <View className="flex-row items-end gap-2 pt-2">
            <TextInput
              accessibilityLabel={labels.reply}
              value={view.draft}
              onChangeText={view.setDraft}
              placeholder={labels.reply}
              placeholderTextColor={colors.mutedForeground}
              selectionColor={colors.primary}
              multiline
              maxLength={2000}
              className="max-h-24 min-h-10 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-body text-foreground"
            />
            <Pressable accessibilityRole="button" accessibilityLabel={labels.send} disabled={!view.draft.trim() || view.sending} onPress={view.send} className={`size-10 items-center justify-center rounded-full bg-primary duration-200 active:opacity-70 ${view.draft.trim() ? '' : 'opacity-40'}`}>
              <Send size={18} color={colors.primaryForeground} />
            </Pressable>
          </View>
        </View>
      </Sheet>
    </View>
  );
}
