import { ActivityIndicator, View } from 'react-native';
import { useTranslation } from '@mungini/i18n';
import { KeyboardScroll, useNativeTheme } from '@mungini/ui-native';
import CreditCheckout from '@/components/host/assistant/CreditCheckout';
import CreditHistory from '@/components/host/assistant/CreditHistory';
import CreditPacks from '@/components/host/assistant/CreditPacks';
import HomeMessage from '@/components/home/HomeMessage';
import SectionFrame from '@/components/account/sections/SectionFrame';
import LargeTitle from '@/components/navigation/LargeTitle';
import { useCreditPurchase } from '@/hooks/host/assistant/useCreditPurchase';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';

type Props = { ownerId: string; onClose: () => void };

export default function AssistantCreditsScreen({ ownerId, onClose }: Props) {
  const view = useCreditPurchase(ownerId);
  const scroll = useScrollHeader();
  const colors = useNativeTheme();
  const { t } = useTranslation('mobileHost');

  return (
    <SectionFrame title={view.labels.title} backLabel={t('module.back')} scrollY={scroll.scrollY} onClose={onClose}>
      {view.state === 'loading' ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : view.state === 'error' ? (
        <HomeMessage icon="CircleDot" text={view.labels.error} actionLabel={t('module.retry')} onAction={view.reload} />
      ) : (
        <KeyboardScroll bottomOffset={24} onScroll={scroll.onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerClassName="gap-4 pb-6">
          <LargeTitle title={view.labels.title} />
          <CreditPacks view={view} />
          <CreditCheckout view={view} />
          <CreditHistory view={view} />
        </KeyboardScroll>
      )}
    </SectionFrame>
  );
}
