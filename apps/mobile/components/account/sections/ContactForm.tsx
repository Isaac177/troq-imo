import { View } from 'react-native';
import { Button, PhoneField, Text, TextField } from '@mungini/ui-native';
import type { ContactFormView } from '@/hooks/account/useContactForm';

export default function ContactForm({ view }: { view: ContactFormView }) {
  const { labels } = view;

  return (
    <View className="gap-3 px-4 py-3">
      <View className="gap-0.5">
        <Text variant="label" color="muted">
          {labels.current}
        </Text>
        <Text variant="body" color={view.shown ? 'default' : 'muted'}>
          {view.shown || labels.notSet}
        </Text>
      </View>
      {view.editing && view.stage === 'contact' ? (
        <>
          {view.email ? (
            <TextField label={labels.field} value={view.contact} onChangeText={view.setContact} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
          ) : (
            <PhoneField label={labels.field} value={view.contact} onChange={view.setContact} />
          )}
          <Button label={labels.send} onPress={view.send} loading={view.busy} disabled={!view.canSend} fullWidth />
        </>
      ) : null}
      {view.editing && view.stage === 'code' ? (
        <>
          <TextField label={labels.code} value={view.code} onChangeText={view.setCode} keyboardType="number-pad" maxLength={6} autoComplete="one-time-code" />
          <Button label={labels.verify} onPress={view.verify} loading={view.busy} disabled={view.code.length !== 6} fullWidth />
        </>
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
      {view.editing ? <Button label={labels.cancel} variant="ghost" onPress={view.cancel} fullWidth /> : <Button label={labels.action} variant="outline" onPress={view.start} fullWidth />}
    </View>
  );
}
