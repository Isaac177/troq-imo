import { ScrollView, View } from 'react-native';
import { RefreshHost } from '@mungini/ui-native';
import AssistantComposer from '@/components/host/assistant/AssistantComposer';
import AssistantHistory from '@/components/host/assistant/AssistantHistory';
import CreditsPrompt from '@/components/host/assistant/CreditsPrompt';
import AssistantUsageCard from '@/components/host/assistant/AssistantUsageCard';
import SectionFrame from '@/components/account/sections/SectionFrame';
import LargeTitle from '@/components/navigation/LargeTitle';
import { useAssistantHome } from '@/hooks/host/assistant/useAssistantHome';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';

type Props = { ownerId: string; onOpenTask: (id: string) => void; onBuyCredits: () => void; onClose: () => void };

export default function AssistantScreen({ ownerId, onOpenTask, onBuyCredits, onClose }: Props) {
  const view = useAssistantHome(ownerId, onOpenTask, onBuyCredits);
  const scroll = useScrollHeader();

  return (
    <SectionFrame title={view.labels.title} backLabel={view.labels.back} scrollY={scroll.scrollY} onClose={onClose}>
      <View className="flex-1">
        <RefreshHost onRefresh={view.reload}>
          {(pull) => (
            <ScrollView {...pull} onScroll={scroll.onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" showsVerticalScrollIndicator={false} contentContainerClassName="gap-4 pb-4">
              <LargeTitle title={view.labels.title} />
              <AssistantUsageCard view={view.usage} />
              <AssistantHistory view={view.history} onOpen={onOpenTask} />
            </ScrollView>
          )}
        </RefreshHost>
        <View className="pb-2 pt-1">
          <AssistantComposer view={view.composer} />
        </View>
      </View>
      <CreditsPrompt visible={view.prompt.visible} title={view.prompt.title} body={view.prompt.body} buy={view.prompt.buy} close={view.prompt.close} onBuy={view.prompt.buyNow} onClose={view.prompt.dismiss} />
    </SectionFrame>
  );
}
