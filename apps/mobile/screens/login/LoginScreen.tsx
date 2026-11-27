import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '@/components/common/AppButton';
import ChipRow from '@/components/common/ChipRow';
import TextInputField from '@/components/common/TextInputField';
import { useLoginScreen } from '@/hooks/login/useLoginScreen';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { styles } from './LoginScreen.styles';

export default function LoginScreen() {
  const view = useLoginScreen();
  const colors = useThemeColors();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.intro}>
            <Text style={[styles.title, { color: colors.foreground }]}>{view.labels.title}</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{view.labels.subtitle}</Text>
          </View>
          <View style={[styles.panel, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <View>
              <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{view.labels.city}</Text>
              {view.citiesLoading ? (
                <ActivityIndicator color={colors.primary} style={styles.loading} />
              ) : (
                <ChipRow
                  options={view.cityOptions}
                  value={view.city}
                  onChange={view.selectCity}
                  accessibilityLabel={view.labels.city}
                />
              )}
              {view.citiesFailed ? (
                <View style={styles.inlineError}>
                  <Text style={[styles.error, { color: colors.destructive }]}>{view.labels.citiesError}</Text>
                  <AppButton label={view.labels.retry} variant="ghost" onPress={view.retryCities} />
                </View>
              ) : null}
            </View>
            <TextInputField
              label={view.labels.identifier}
              value={view.identifier}
              onChangeText={view.setIdentifier}
              placeholder={view.labels.identifierPlaceholder}
              autoCapitalize="none"
              autoComplete="username"
              keyboardType="email-address"
              textContentType="username"
            />
            <TextInputField
              label={view.labels.password}
              value={view.password}
              onChangeText={view.setPassword}
              placeholder={view.labels.passwordPlaceholder}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="current-password"
              textContentType="password"
            />
            {view.errorText ? (
              <Text style={[styles.error, { color: colors.destructive }]}>{view.errorText}</Text>
            ) : null}
            <View style={styles.submit}>
              <AppButton
                label={view.busy ? view.labels.signingIn : view.labels.submit}
                onPress={view.submit}
                disabled={!view.canSubmit}
                busy={view.busy}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
