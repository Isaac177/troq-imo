import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AccountFactRow from '@/components/account/AccountFactRow';
import AppButton from '@/components/common/AppButton';
import ChipRow from '@/components/common/ChipRow';
import TextInputField from '@/components/common/TextInputField';
import AppHeader from '@/components/navigation/AppHeader';
import { useAccountScreen } from '@/hooks/account/useAccountScreen';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { styles } from './AccountScreen.styles';

export default function AccountScreen() {
  const view = useAccountScreen();
  const colors = useThemeColors();

  if (!view.user) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
        <AppHeader />
        <View style={styles.centered}>
          <Text style={[styles.message, { color: colors.mutedForeground }]}>{view.labels.signedOut}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <AppHeader />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={[styles.title, { color: colors.foreground }]}>{view.labels.title}</Text>
          <View style={[styles.panel, { borderColor: colors.border, backgroundColor: colors.card }]}>
            {view.facts.map((fact) => (
              <AccountFactRow key={fact.key} fact={fact} />
            ))}
          </View>
          <View style={[styles.panel, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <View style={styles.form}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{view.labels.personalInfo}</Text>
              <TextInputField
                label={view.labels.firstName}
                value={view.firstName}
                onChangeText={view.changeFirstName}
                autoCapitalize="words"
                autoComplete="given-name"
                textContentType="givenName"
              />
              <TextInputField
                label={view.labels.lastName}
                value={view.lastName}
                onChangeText={view.changeLastName}
                autoCapitalize="words"
                autoComplete="family-name"
                textContentType="familyName"
              />
              <View>
                <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{view.labels.language}</Text>
                <ChipRow
                  options={view.languageOptions}
                  value={view.language}
                  onChange={view.changeLanguage}
                  accessibilityLabel={view.labels.language}
                />
              </View>
              {view.languagesError ? (
                <Text style={[styles.inlineError, { color: colors.destructive }]}>{view.labels.languagesError}</Text>
              ) : null}
              {view.error ? (
                <Text style={[styles.inlineError, { color: colors.destructive }]}>{view.error}</Text>
              ) : null}
              {view.saved ? (
                <Text style={[styles.saved, { color: colors.mutedForeground }]}>{view.savedLabel}</Text>
              ) : null}
              <AppButton
                label={view.busy ? view.labels.saving : view.labels.save}
                busy={view.busy}
                onPress={view.save}
              />
            </View>
          </View>
          <AppButton label={view.labels.signOut} variant="outline" onPress={view.signOut} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
