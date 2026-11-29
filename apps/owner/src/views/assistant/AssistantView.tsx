import AssistantComposer from '@/components/assistant/composer/AssistantComposer';
import AssistantHero from '@/components/assistant/home/AssistantHero';
import HistoryGrid from '@/components/assistant/home/HistoryGrid';
import SuggestionChips from '@/components/assistant/home/SuggestionChips';
import UsageMeter from '@/components/assistant/home/UsageMeter';
import { useAssistantHome } from '@/hooks/assistant/useAssistantHome';

export default function AssistantView() {
  const view = useAssistantHome();
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 pt-2 md:gap-10 md:pt-8">
      <div className="mx-auto flex w-full max-w-[672px] flex-col gap-5 md:gap-6">
        <AssistantHero greeting={view.greeting} subtitle={view.subtitle} />
        <AssistantComposer view={view.composer} hero />
        <SuggestionChips items={view.suggestions} onPick={view.applySuggestion} />
        <UsageMeter view={view.usage} />
      </div>
      <HistoryGrid view={view.history} />
    </div>
  );
}
