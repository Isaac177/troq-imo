import { View } from 'react-native';
import { KeyboardScroll, Text } from '@mungini/ui-native';
import ContactForm from '@/components/account/sections/ContactForm';
import PasswordForm from '@/components/account/sections/PasswordForm';
import LargeTitle from '@/components/navigation/LargeTitle';
import SectionFrame from '@/components/account/sections/SectionFrame';
import SettingsGroup from '@/components/account/SettingsGroup';
import { useSecurityScreen } from '@/hooks/account/useSecurityScreen';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';

export default function SecurityScreen({ onClose }: { onClose: () => void }) {
  const view = useSecurityScreen();
  const scroll = useScrollHeader();

  return (
    <SectionFrame title={view.labels.title} backLabel={view.labels.back} scrollY={scroll.scrollY} onClose={onClose}>
      <KeyboardScroll bottomOffset={24} onScroll={scroll.onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerClassName="gap-5 pb-8">
        <View>
          <LargeTitle title={view.labels.title} />
          <Text variant="body" color="muted" className="px-4">
            {view.labels.hint}
          </Text>
        </View>
        <SettingsGroup title={view.labels.emailTitle}>
          <ContactForm view={view.email} />
        </SettingsGroup>
        <SettingsGroup title={view.labels.phoneTitle}>
          <ContactForm view={view.phone} />
        </SettingsGroup>
        <SettingsGroup title={view.labels.passwordTitle}>
          <PasswordForm view={view.password} showLabel={view.labels.show} hideLabel={view.labels.hide} />
        </SettingsGroup>
      </KeyboardScroll>
    </SectionFrame>
  );
}
