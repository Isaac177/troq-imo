import { ScrollView, Switch, View } from 'react-native';
import { Button, Languages, LogOut, MapPin, MessageCircle, Moon, Pencil, Screen, Smartphone, Star, SegmentedControl } from '@mungini/ui-native';
import { Sheet, SheetOption } from '@mungini/ui-native';
import AccountEditSheet from '@/components/account/AccountEditSheet';
import AccountProfileCard from '@/components/account/AccountProfileCard';
import SettingsGroup from '@/components/account/SettingsGroup';
import SettingsRow from '@/components/account/SettingsRow';
import LargeTitle from '@/components/navigation/LargeTitle';
import ScreenHeader from '@/components/navigation/ScreenHeader';
import { useAccountPage } from '@/hooks/account/useAccountPage';
import type { AccountSection } from '@/types/account/sections';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';

type Props = {
  onOpenNotifications: () => void;
  onOpenSection: (kind: AccountSection) => void;
  onOpenHost: () => void;
};

export default function AccountScreen({ onOpenNotifications, onOpenSection, onOpenHost }: Props) {
  const view = useAccountPage();
  const scroll = useScrollHeader();
  const { preferences, profile } = view;

  return (
    <Screen scroll={false}>
      <ScreenHeader title={view.labels.title} onOpenNotifications={onOpenNotifications} scrollY={scroll.scrollY} />
      <ScrollView onScroll={scroll.onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerClassName="gap-5 pb-8">
        <LargeTitle title={view.labels.title} />
        <AccountProfileCard view={view} />
        {view.signedIn ? (
          <SettingsGroup title={view.labels.details}>
            {profile.facts.map((fact) => (
              <SettingsRow key={fact.key} label={fact.label} value={fact.value} muted={fact.missing} />
            ))}
            <SettingsRow label={view.labels.editProfile} icon={Pencil} onPress={view.openEdit} />
          </SettingsGroup>
        ) : null}
        {view.hostSpace ? (
          <SettingsGroup title={view.hostSpace.title}>
            <SettingsRow label={view.hostSpace.label} value={view.hostSpace.value} icon={view.hostSpace.icon} onPress={onOpenHost} />
          </SettingsGroup>
        ) : null}
        {view.signedIn ? (
          <SettingsGroup title={view.labels.manage}>
            {view.sections.map((section) => (
              <SettingsRow key={section.kind} label={section.label} icon={section.icon} onPress={() => onOpenSection(section.kind)} />
            ))}
          </SettingsGroup>
        ) : null}
        <SettingsGroup title={preferences.labels.preferences}>
          <SettingsRow
            label={preferences.labels.language}
            icon={Languages}
            trailing={<SegmentedControl items={preferences.languageItems} value={preferences.language} onChange={preferences.changeLanguage} label={preferences.labels.language} />}
          />
          {preferences.signedIn ? (
            <SettingsRow
              label={preferences.labels.whatsappNotifications}
              icon={MessageCircle}
              trailing={<Switch accessibilityLabel={preferences.labels.whatsappNotifications} value={preferences.whatsappNotifications} onValueChange={preferences.changeWhatsapp} trackColor={preferences.whatsappTrack} />}
            />
          ) : null}
          <SettingsRow label={preferences.labels.appearance} icon={Moon} value={preferences.themeValue} onPress={preferences.toggleTheme} />
          <SettingsRow label={preferences.labels.city} icon={MapPin} value={preferences.cityName} onPress={preferences.openCity} />
        </SettingsGroup>
        <SettingsGroup title={view.about.title}>
          <SettingsRow label={view.about.versionLabel} icon={Smartphone} value={view.about.versionValue} onPress={view.about.canUpdate ? view.about.openStore : undefined} />
          {view.about.canRate ? <SettingsRow label={view.about.rateLabel} icon={Star} onPress={view.about.openStore} /> : null}
        </SettingsGroup>
        {view.signedIn ? (
          <View className="mx-4">
            <Button label={profile.labels.signOut} variant="outline" icon={LogOut} onPress={profile.signOut} fullWidth />
          </View>
        ) : null}
      </ScrollView>
      <AccountEditSheet view={view} />
      <Sheet visible={preferences.cityOpen} title={preferences.labels.chooseCity} closeLabel={preferences.labels.close} onClose={preferences.closeCity}>
        {preferences.cityOptions.map((option) => (
          <SheetOption key={option.value} label={option.label} selected={option.value === preferences.city} onPress={() => preferences.pickCity(option.value)} />
        ))}
      </Sheet>
    </Screen>
  );
}
