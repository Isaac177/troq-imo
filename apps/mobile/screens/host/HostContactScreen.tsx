import { ActivityIndicator, View } from 'react-native';
import { Button, KeyboardScroll, PhoneField, Text, TextField, useNativeTheme } from '@mungini/ui-native';
import LargeTitle from '@/components/navigation/LargeTitle';
import SectionFrame from '@/components/account/sections/SectionFrame';
import { useHostContact } from '@/hooks/host/useHostContact';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';

type Props = { ownerId: string; onClose: () => void };

export default function HostContactScreen({ ownerId, onClose }: Props) {
  const view = useHostContact(ownerId);
  const scroll = useScrollHeader();
  const colors = useNativeTheme();
  const { labels } = view;

  return (
    <SectionFrame title={labels.title} backLabel={labels.back} scrollY={scroll.scrollY} onClose={onClose}>
      {view.loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <KeyboardScroll bottomOffset={24} onScroll={scroll.onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerClassName="gap-4 pb-10">
          <LargeTitle title={labels.title} />
          <Text variant="body" color="muted" className="px-4">
            {labels.hint}
          </Text>
          <View className="gap-4 px-4">
            <TextField label={labels.email} value={view.email} onChangeText={view.setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
            <PhoneField label={labels.phone} value={view.phone} onChange={view.setPhone} />
            <PhoneField label={labels.whatsapp} value={view.whatsapp} onChange={view.setWhatsapp} />
            <Text variant="label" color="muted">
              {labels.whatsappHint}
            </Text>
            {view.error ? (
              <Text variant="body" color="destructive" accessibilityRole="alert">
                {view.error}
              </Text>
            ) : null}
            {view.notice ? (
              <Text variant="body" color="primary">
                {view.notice}
              </Text>
            ) : null}
            <Button label={labels.save} loading={view.saving} onPress={view.save} fullWidth />
          </View>
        </KeyboardScroll>
      )}
    </SectionFrame>
  );
}
