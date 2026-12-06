import { View } from 'react-native';
import { Button, PhoneField, Text, TextField } from '@mungini/ui-native';
import AuthFormError from '@/components/auth/AuthFormError';
import { useAuthForgot } from '@/hooks/auth/useAuthForgot';

export default function AuthForgotPanel({ onClose }: { onClose: () => void }) {
  const forgot = useAuthForgot(onClose);
  const { flow, t } = forgot;

  return (
    <View className="gap-3">
      <Text variant="title">{t('title')}</Text>
      {flow.step === 'channel' ? (
        <View className="gap-3">
          <Text variant="label" color="muted">{t('channel.description')}</Text>
          {forgot.channels.map((item) => (
            <Button key={item.value} label={item.label} variant="outline" onPress={() => flow.chooseChannel(item.value)} fullWidth />
          ))}
          <Button label={t('backToSignIn')} variant="ghost" onPress={onClose} />
        </View>
      ) : null}
      {flow.step === 'contact' ? (
        <View className="gap-3">
          <Text variant="label" color="muted">{forgot.contactHint}</Text>
          {flow.channel === 'email' ? (
            <TextField
              label={forgot.contactLabel}
              value={flow.contactInput}
              onChangeText={flow.setContactInput}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              maxLength={254}
              autoFocus
            />
          ) : (
            <PhoneField label={forgot.contactLabel} value={flow.contactInput} onChange={flow.setContactInput} />
          )}
          <AuthFormError message={forgot.error} />
          <Button label={t('contact.send')} onPress={() => void flow.submitContact()} loading={flow.busy} fullWidth />
          <Button label={t('back')} variant="ghost" onPress={flow.back} />
        </View>
      ) : null}
      {flow.step === 'code' ? (
        <View className="gap-3">
          <Text variant="label" color="muted">{forgot.codeHint}</Text>
          <TextField
            label={t('code.label')}
            value={flow.code}
            onChangeText={flow.setCode}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={6}
            centered
            autoFocus
            editable={!flow.expired}
            returnKeyType="done"
            onSubmitEditing={() => void flow.submitCode()}
          />
          <Text variant="label" color="muted" accessibilityRole="timer">{forgot.countdown}</Text>
          <AuthFormError message={forgot.error} />
          <Button label={t('code.verify')} onPress={() => void flow.submitCode()} loading={flow.busy} disabled={flow.expired} fullWidth />
          <View className="flex-row items-center justify-between">
            <Button label={t('code.change')} variant="ghost" onPress={flow.back} />
            <Button label={forgot.resendLabel} variant="ghost" disabled={flow.resendIn > 0 || flow.busy} onPress={() => void flow.resend()} />
          </View>
        </View>
      ) : null}
      {flow.step === 'password' ? (
        <View className="gap-3">
          <Text variant="label" color="muted">{t('password.description')}</Text>
          <TextField
            label={t('password.new')}
            value={flow.password}
            onChangeText={flow.setPassword}
            secure
            showLabel={forgot.show}
            hideLabel={forgot.hide}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            returnKeyType="next"
          />
          <TextField
            label={t('password.confirm')}
            value={flow.confirm}
            onChangeText={flow.setConfirm}
            secure
            showLabel={forgot.show}
            hideLabel={forgot.hide}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            returnKeyType="go"
            onSubmitEditing={() => void flow.submitPassword()}
          />
          <Text variant="label" color="muted">{t('password.hint')}</Text>
          <AuthFormError message={forgot.error} />
          <Button label={t('password.submit')} onPress={() => void flow.submitPassword()} loading={flow.busy} fullWidth />
        </View>
      ) : null}
      {flow.step === 'done' ? (
        <View className="gap-3">
          <Text variant="body">{t('done.title')}</Text>
          <Text variant="label" color="muted">{t('done.description')}</Text>
          <Button label={t('done.signIn')} onPress={() => { flow.restart(); onClose(); }} fullWidth />
        </View>
      ) : null}
    </View>
  );
}
