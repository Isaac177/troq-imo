import AssistantComposer from '@/components/assistant/composer/AssistantComposer';
import AssistantHero from '@/components/assistant/home/AssistantHero';
import FeatureShowcase from '@/components/assistant/home/FeatureShowcase';
import RecentChats from '@/components/assistant/home/RecentChats';
import { useAssistantHome } from '@/hooks/assistant/useAssistantHome';

export default function AssistantView() {
  const view = useAssistantHome();
  return (
    <div className="relative flex min-h-full w-full flex-col">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-16 h-[45%] mg-fire-glow opacity-30" />
      <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 pb-6 pt-2 md:gap-10 md:pt-8">
        <AssistantHero greeting={view.greeting} subtitle={view.subtitle} />
        <FeatureShowcase items={view.suggestions} onPick={view.applySuggestion} />
        <RecentChats view={view.history} />
      </div>
      <div className="sticky bottom-0 z-10 mx-auto w-full max-w-3xl pb-[max(env(safe-area-inset-bottom),0.75rem)]" style={{ bottom: view.keyboardInset }}>
        <AssistantComposer view={view.composer} hero usage={view.usage} />
      </div>
    </div>
  );
}
