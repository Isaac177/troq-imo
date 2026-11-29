import { Sparkles } from 'lucide-react';
import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import AssistantProcess from '@/components/assistant/process/AssistantProcess';
import EvidenceList from '@/components/assistant/EvidenceList';
import ObservationList from '@/components/assistant/chat/ObservationList';
import QuestionCard from '@/components/assistant/chat/QuestionCard';
import ReplyCard from '@/components/assistant/chat/ReplyCard';
import ResultLinks from '@/components/assistant/chat/ResultLinks';
import type { AssistantProcessView } from '@/hooks/assistant/useAssistantProcess';
import type { useAssistantTask } from '@/hooks/assistant/useAssistantTask';

type Props = { view: ReturnType<typeof useAssistantTask>; process: AssistantProcessView };

export default function AssistantMessage({ view, process }: Props) {
  const detail = view.detail;
  const t = view.labels.translate;
  if (!detail) return null;
  const summary = detail.task.summary;
  return (
    <div className="flex gap-2.5 pr-2 md:pr-10">
      <span className={cn('mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted', textTones.identity)} aria-hidden="true">
        <Sparkles className={cn('size-4', view.running && 'animate-dot')} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <AssistantProcess view={process} />
        {view.errorLabel ? <p role="alert" className={cn('animate-rise text-body', textTones.problem)}>{view.errorLabel}</p> : null}
        {summary ? <ReplyCard text={summary} copyLabel={t('copy')} copiedLabel={t('copied')} /> : null}
        {view.openQuestions.map((question) => <QuestionCard key={question.id} prompt={question.prompt} />)}
        <ResultLinks links={detail.links.map((link) => ({ key: `${link.recordType}-${link.recordId}`, route: link.route, label: view.linkLabel(link.recordType) }))} />
        <ObservationList items={view.observations} title={t('observations')} note={t('observationsNote')} featuresLabel={t('features')} issuesLabel={t('issues')} confidenceLabel={t('confidence')} />
        {detail.evidence.length > 0 ? <EvidenceList recordType="offer" recordId={detail.task.id} preloaded={detail.evidence} onChanged={view.refresh} /> : null}
        <div ref={view.endRef} />
      </div>
    </div>
  );
}
