import { ActivityIndicator, Pressable, View } from 'react-native';
import { Button, ChevronRight, Text, useNativeTheme } from '@mungini/ui-native';
import type { AssistantHistoryView } from '@/hooks/host/assistant/useAssistantHistory';

type Props = { view: AssistantHistoryView; onOpen: (id: string) => void };

export default function AssistantHistory({ view, onOpen }: Props) {
  const colors = useNativeTheme();
  const { labels } = view;

  return (
    <View className="gap-2 px-4">
      <Text variant="bodySemibold">{labels.title}</Text>
      {view.error ? (
        <Text variant="body" color="muted">
          {labels.error}
        </Text>
      ) : view.items.length === 0 && !view.loading ? (
        <Text variant="body" color="muted">
          {labels.empty}
        </Text>
      ) : (
        <View className="rounded-2xl bg-card">
          {view.items.map((item, index) => (
            <Pressable key={item.id} accessibilityRole="button" onPress={() => onOpen(item.id)} className={`min-h-14 flex-row items-center gap-3 px-4 py-3 duration-200 active:opacity-70 ${index > 0 ? 'border-t border-border' : ''}`}>
              <View className="flex-1">
                <Text variant="bodyMedium" numberOfLines={2}>
                  {item.title}
                </Text>
                <Text variant="label" color={item.failed ? 'destructive' : item.busy ? 'primary' : 'muted'} numberOfLines={1}>
                  {item.status} · {item.updated}
                </Text>
              </View>
              <ChevronRight size={16} color={colors.mutedForeground} />
            </Pressable>
          ))}
        </View>
      )}
      {view.loading ? <ActivityIndicator color={colors.primary} /> : null}
      {view.canMore ? <Button label={labels.more} variant="outline" onPress={view.more} fullWidth /> : null}
    </View>
  );
}
