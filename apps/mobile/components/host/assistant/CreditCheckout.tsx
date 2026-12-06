import { Pressable, View } from 'react-native';
import { Button, PhoneField, Text } from '@mungini/ui-native';
import type { CreditPurchaseView } from '@/hooks/host/assistant/useCreditPurchase';

export default function CreditCheckout({ view }: { view: CreditPurchaseView }) {
  const { labels } = view;

  return (
    <View className="mx-4 gap-3 rounded-2xl bg-card p-3">
      <Text variant="bodySemibold">{labels.checkout}</Text>
      {view.currencyItems.length > 0 ? (
        <View className="gap-1">
          <Text variant="label" color="muted">
            {labels.payIn}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {view.currencyItems.map((item) => (
              <Pressable key={item.value} accessibilityRole="button" accessibilityState={{ selected: item.active }} onPress={() => view.setCurrency(item.value)} className={`h-8 justify-center rounded-full border px-3 duration-200 active:opacity-70 ${item.active ? 'border-primary bg-primary' : 'border-border bg-background'}`}>
                <Text variant="label" color={item.active ? 'onPrimary' : 'default'}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
      <View className="gap-1">
        <Text variant="label" color="muted">
          {labels.provider}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {view.providerItems.map((item) => (
            <Pressable key={item.value} accessibilityRole="button" accessibilityState={{ selected: item.active }} onPress={() => view.setProvider(item.value)} className={`h-8 justify-center rounded-full border px-3 duration-200 active:opacity-70 ${item.active ? 'border-primary bg-primary' : 'border-border bg-background'}`}>
              <Text variant="label" color={item.active ? 'onPrimary' : 'default'}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <PhoneField label={labels.phone} value={view.phone} onChange={view.setPhone} />
      <Text variant="label" color="muted">
        {labels.help}
      </Text>
      {view.total ? (
        <View className="flex-row items-center justify-between">
          <Text variant="body" color="muted">
            {labels.total}
          </Text>
          <Text variant="bodySemibold">{view.total}</Text>
        </View>
      ) : null}
      {view.error ? (
        <Text variant="label" color="destructive" accessibilityRole="alert">
          {view.error}
        </Text>
      ) : null}
      {view.notice ? (
        <Text variant="label" color="primary">
          {view.notice}
        </Text>
      ) : null}
      <Button label={labels.submit} loading={view.busy} disabled={!view.canSubmit} onPress={view.submit} fullWidth />
    </View>
  );
}
