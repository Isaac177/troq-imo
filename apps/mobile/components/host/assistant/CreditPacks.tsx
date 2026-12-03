import { Pressable, View } from 'react-native';
import { Text } from '@mungini/ui-native';
import type { CreditPurchaseView } from '@/hooks/host/assistant/useCreditPurchase';

export default function CreditPacks({ view }: { view: CreditPurchaseView }) {
  const { labels } = view;

  return (
    <View className="gap-2 px-4">
      <Text variant="bodySemibold">{labels.packs}</Text>
      {view.packs.length === 0 ? (
        <Text variant="body" color="muted">
          {labels.noPacks}
        </Text>
      ) : (
        <View className="flex-row flex-wrap gap-2">
          {view.packs.map((pack) => (
            <Pressable key={pack.credits} accessibilityRole="button" accessibilityState={{ selected: pack.active }} onPress={() => view.pick(pack.credits)} className={`w-[48%] gap-0.5 rounded-2xl border p-3 duration-200 active:opacity-70 ${pack.active ? 'border-primary bg-card' : 'border-border bg-card'}`}>
              <Text variant="bodySemibold">
                {pack.credits_text} {labels.unit}
              </Text>
              <Text variant="body" color="primary">
                {pack.price}
              </Text>
              <Text variant="label" color="muted">
                {pack.tokens} {labels.tokens}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
