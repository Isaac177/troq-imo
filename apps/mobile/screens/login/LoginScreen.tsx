import { Column, Row, ScrollView, Spacer, Text } from '@expo/ui';
import AppButton from '@/components/common/AppButton';
import ChipRow from '@/components/common/ChipRow';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Panel from '@/components/common/Panel';
import TextInputField from '@/components/common/TextInputField';
import KeyboardAwareScreen from '@/components/layout/KeyboardAwareScreen';
import { useLoginScreen } from '@/hooks/login/useLoginScreen';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { plusJakartaSans } from '@/theme/typography';

export default function LoginScreen() {
  const view = useLoginScreen();
  const colors = useThemeColors();

  return (
    <KeyboardAwareScreen>
      <ScrollView>
        <Column spacing={16} style={{ padding: 16 }}>
          <Column spacing={4}>
            <Text textStyle={{ color: colors.foreground, fontSize: 15, fontFamily: plusJakartaSans['600'] }}>{view.labels.title}</Text>
            <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 12 }}>{view.labels.subtitle}</Text>
          </Column>
          <Panel>
            <Column spacing={12} style={{ padding: 12 }}>
              <Column spacing={6}>
                <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{view.labels.city}</Text>
                {view.citiesLoading ? (
                  <LoadingSpinner color={colors.primary} />
                ) : (
                  <ChipRow options={view.cityOptions} value={view.city} onChange={view.selectCity} />
                )}
                {view.citiesFailed ? (
                  <Row spacing={8} alignment="center">
                    <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.destructive, fontSize: 11 }}>{view.labels.citiesError}</Text>
                    <Spacer flexible />
                    <AppButton label={view.labels.retry} variant="ghost" onPress={view.retryCities} />
                  </Row>
                ) : null}
              </Column>
              <TextInputField
                label={view.labels.identifier}
                value={view.identifier}
                onChangeText={view.setIdentifier}
                placeholder={view.labels.identifierPlaceholder}
                autoCapitalize="none"
                autoComplete="username"
                keyboardType="email-address"
              />
              <TextInputField
                label={view.labels.password}
                value={view.password}
                onChangeText={view.setPassword}
                placeholder={view.labels.passwordPlaceholder}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="current-password"
              />
              {view.errorText ? (
                <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.destructive, fontSize: 11 }}>{view.errorText}</Text>
              ) : null}
              <AppButton
                label={view.busy ? view.labels.signingIn : view.labels.submit}
                onPress={view.submit}
                disabled={!view.canSubmit}
                busy={view.busy}
              />
            </Column>
          </Panel>
        </Column>
      </ScrollView>
    </KeyboardAwareScreen>
  );
}
