import { Pressable, View } from 'react-native';
import { RefreshCw, Text, useNativeTheme } from '@mungini/ui-native';
import type { CreditPurchaseView } from '@/hooks/host/assistant/useCreditPurchase';

export default function CreditHistory({ view }: { view: CreditPurchaseView }) {
  const colors = useNativeTheme();
  const { labels } = view;

  return (
    <View className="gap-2 px-4">
      <Text variant="bodySemibold">{labels.history}</Text>
      {view.history.length === 0 ? (
        <Text variant="body" color="muted">
          {labels.empty}
        </Text>
      ) : (
        <View className="rounded-2xl bg-card">
          {view.history.map((row, index) => (
            <View key={row.id} className={`min-h-14 flex-row items-center gap-3 px-4 py-3 ${index > 0 ? 'border-t border-border' : ''}`}>
              <View className="flex-1">
                <Text variant="bodyMedium" numberOfLines={1}>
                  {row.credits} {labels.unit} · {row.amount}
                </Text>
                <Text variant="label" color="muted" numberOfLines={1}>
                  {row.status} · {row.provider} · {row.date}{row.reason ? ` · ${row.reason}` : ''}
                </Text>
              </View>
              {row.pending ? (
                <Pressable accessibilityRole="button" accessibilityLabel={labels.check} hitSlop={8} onPress={() => void view.check(row.id)} className="size-8 items-center justify-center rounded-full bg-muted duration-200 active:opacity-70">
                  <RefreshCw size={16} color={colors.foreground} />
                </Pressable>
              ) : null}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
