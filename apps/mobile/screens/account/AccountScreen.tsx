import { Column, ScrollView, Text } from '@expo/ui';
import AccountFactRow from '@/components/account/AccountFactRow';
import AppButton from '@/components/common/AppButton';
import ChipRow from '@/components/common/ChipRow';
import Panel from '@/components/common/Panel';
import StateBlock from '@/components/common/StateBlock';
import TextInputField from '@/components/common/TextInputField';
import KeyboardAwareScreen from '@/components/layout/KeyboardAwareScreen';
import AppScreen from '@/components/layout/AppScreen';
import AppHeader from '@/components/navigation/AppHeader';
import { useAccountScreen } from '@/hooks/account/useAccountScreen';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { plusJakartaSans } from '@/theme/typography';

export default function AccountScreen() {
  const view = useAccountScreen();
  const colors = useThemeColors();

  if (!view.user) {
    return (
      <AppScreen>
        <AppHeader />
        <StateBlock>
          <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 12, textAlign: 'center' }}>{view.labels.signedOut}</Text>
        </StateBlock>
      </AppScreen>
    );
  }

  return (
    <KeyboardAwareScreen>
      <AppHeader />
      <ScrollView>
        <Column spacing={12} style={{ padding: 16, paddingBottom: 32 }}>
          <Text textStyle={{ color: colors.foreground, fontSize: 15, fontFamily: plusJakartaSans['600'] }}>{view.labels.title}</Text>
          <Panel>
            {view.facts.map((fact) => (
              <AccountFactRow key={fact.key} fact={fact} />
            ))}
          </Panel>
          <Panel>
            <Column spacing={12} style={{ padding: 12 }}>
              <Text textStyle={{ color: colors.foreground, fontSize: 12, fontFamily: plusJakartaSans['600'] }}>{view.labels.personalInfo}</Text>
              <TextInputField
                label={view.labels.firstName}
                value={view.firstName}
                onChangeText={view.changeFirstName}
                autoCapitalize="words"
                autoComplete="given-name"
              />
              <TextInputField
                label={view.labels.lastName}
                value={view.lastName}
                onChangeText={view.changeLastName}
                autoCapitalize="words"
                autoComplete="family-name"
              />
              <Column spacing={6}>
                <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{view.labels.language}</Text>
                <ChipRow options={view.languageOptions} value={view.language} onChange={view.changeLanguage} />
              </Column>
              {view.languagesError ? (
                <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.destructive, fontSize: 11 }}>{view.labels.languagesError}</Text>
              ) : null}
              {view.error ? <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.destructive, fontSize: 11 }}>{view.error}</Text> : null}
              {view.saved ? <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{view.savedLabel}</Text> : null}
              <AppButton label={view.busy ? view.labels.saving : view.labels.save} busy={view.busy} onPress={view.save} />
            </Column>
          </Panel>
          <AppButton label={view.labels.signOut} variant="outline" onPress={view.signOut} />
        </Column>
      </ScrollView>
    </KeyboardAwareScreen>
  );
}
