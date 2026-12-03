import { ScrollView, View } from 'react-native';
import { Button, Text, TriangleAlert } from '@mungini/ui-native';
import DeleteAccountSheet from '@/components/account/sections/DeleteAccountSheet';
import LargeTitle from '@/components/navigation/LargeTitle';
import SectionFrame from '@/components/account/sections/SectionFrame';
import SettingsGroup from '@/components/account/SettingsGroup';
import { usePrivacyScreen } from '@/hooks/account/usePrivacyScreen';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';
import { useTranslation } from '@mungini/i18n';

export default function PrivacyScreen({ onClose }: { onClose: () => void }) {
  const view = usePrivacyScreen();
  const scroll = useScrollHeader();
  const { t: tAuth } = useTranslation('guestAuth');
  const { labels } = view;

  return (
    <SectionFrame title={labels.title} backLabel={labels.back} scrollY={scroll.scrollY} onClose={onClose}>
      <ScrollView onScroll={scroll.onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerClassName="gap-5 pb-8">
        <LargeTitle title={labels.title} />
        <SettingsGroup title={labels.dangerTitle}>
          <View className="gap-3 px-4 py-3">
            <Text variant="label" color="muted">
              {labels.dangerHint}
            </Text>
            <View className="flex-row items-center gap-2">
              <TriangleAlert size={16} color={view.dangerColor} />
              <Text variant="bodySemibold" color="destructive" className="flex-1">
                {view.blocked ? labels.blockedTitle : labels.deleteTitle}
              </Text>
            </View>
            <Text variant="body" color="muted">
              {view.blocked ? labels.blockedHint : labels.deleteHint}
            </Text>
            <Button label={labels.deleteAction} variant="destructive" disabled={view.blocked || !view.ready} onPress={view.openDialog} fullWidth />
          </View>
        </SettingsGroup>
      </ScrollView>
      <DeleteAccountSheet view={view} show={tAuth('actions.showPassword')} hide={tAuth('actions.hidePassword')} />
    </SectionFrame>
  );
}
